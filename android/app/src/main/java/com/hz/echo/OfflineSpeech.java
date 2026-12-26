package com.hz.echo;

import android.annotation.SuppressLint;
import android.content.Context;
import android.content.res.AssetManager;
import android.media.AudioAttributes;
import android.media.AudioFormat;
import android.media.AudioRecord;
import android.media.AudioTrack;
import android.media.AudioDeviceInfo;
import android.media.AudioManager;
import android.media.MediaRecorder;
import com.k2fsa.sherpa.onnx.FeatureConfig;
import com.k2fsa.sherpa.onnx.GeneratedAudio;
import com.k2fsa.sherpa.onnx.OfflineModelConfig;
import com.k2fsa.sherpa.onnx.OfflineTransducerModelConfig;
import com.k2fsa.sherpa.onnx.OfflineRecognizer;
import com.k2fsa.sherpa.onnx.OfflineRecognizerConfig;
import com.k2fsa.sherpa.onnx.OfflineStream;
import com.k2fsa.sherpa.onnx.OfflineTts;
import com.k2fsa.sherpa.onnx.OfflineTtsConfig;
import com.k2fsa.sherpa.onnx.OfflineTtsModelConfig;
import com.k2fsa.sherpa.onnx.OfflineTtsVitsModelConfig;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * Speech engines bundled inside the APK (sherpa-onnx), so practice works on any phone,
 * fully offline: Parakeet TDT 0.6B for recognition, Piper voices (US and UK) for read-aloud.
 *
 * Models live in assets/models (fetched at build time by scripts/fetch_models.sh).
 * espeak-ng-data is copied to app storage on first use because espeak needs real files.
 */
public class OfflineSpeech {

    public interface Listener {
        void onState(String state);

        void onLevel(double level01);
    }

    public interface Result<T> {
        void ok(T value);

        void fail(String message);
    }

    private static final int MIC_RATE = 16000;
    private static final String MODELS = "models";
    private static final String ESPEAK_VERSION = "espeak-1";

    private final Context ctx;
    private final AssetManager assets;
    private final ExecutorService worker = Executors.newSingleThreadExecutor();
    private final ExecutorService player = Executors.newSingleThreadExecutor();

    private OfflineRecognizer recognizer;
    private final Map<String, OfflineTts> voices = new LinkedHashMap<>();
    private final Map<String, GeneratedAudio> cache = new LinkedHashMap<String, GeneratedAudio>(64, 0.75f, true) {
        @Override
        protected boolean removeEldestEntry(Map.Entry<String, GeneratedAudio> e) {
            return size() > 40;
        }
    };

    private final java.util.concurrent.atomic.AtomicLong playback = new java.util.concurrent.atomic.AtomicLong();
    private volatile AudioTrack track;
    private volatile boolean recording;
    private volatile boolean stopRequested;
    private volatile boolean cancelRequested;
    private final java.util.concurrent.atomic.AtomicLong session = new java.util.concurrent.atomic.AtomicLong();
    private volatile float[] lastRecording;
    public void forgetRecording() { lastRecording = null; }

    public OfflineSpeech(Context ctx) {
        this.ctx = ctx.getApplicationContext();
        this.assets = this.ctx.getAssets();
    }

    /** True when the models were bundled into this APK. */
    public boolean available() {
        try {
            String[] asr = assets.list(MODELS + "/asr");
            String[] us = assets.list(MODELS + "/tts-us");
            return asr != null && asr.length > 0 && us != null && us.length > 0;
        } catch (Exception e) {
            return false;
        }
    }

    /** Load the recogniser and the voice in the background so the first use is quick. */
    public void warmUp(String lang) {
        worker.execute(() -> {
            // The voice is small and needed first ("listen" comes before "repeat"); the recogniser
            // is large, so it loads second.
            try {
                ensureVoice(lang);
            } catch (Throwable ignored) {}
            try {
                ensureRecognizer();
            } catch (Throwable ignored) {}
        });
    }

    // ------------------------------------------------------------------ setup

    private String espeakDir() throws Exception {
        File dir = new File(ctx.getFilesDir(), "espeak-ng-data");
        File marker = new File(ctx.getFilesDir(), ESPEAK_VERSION);
        if (!marker.exists()) {
            copyAssetDir(MODELS + "/espeak-ng-data", dir);
            if (!marker.createNewFile() && !marker.exists()) throw new IllegalStateException("cannot write marker");
        }
        return dir.getAbsolutePath();
    }

    private void copyAssetDir(String from, File to) throws Exception {
        String[] children = assets.list(from);
        if (children == null || children.length == 0) {
            File parent = to.getParentFile();
            if (parent != null && !parent.exists() && !parent.mkdirs()) throw new IllegalStateException("mkdir " + parent);
            try (InputStream in = assets.open(from); OutputStream out = new FileOutputStream(to)) {
                byte[] buf = new byte[64 * 1024];
                int n;
                while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
            }
            return;
        }
        if (!to.exists() && !to.mkdirs()) throw new IllegalStateException("mkdir " + to);
        for (String c : children) copyAssetDir(from + "/" + c, new File(to, c));
    }

    /** NVIDIA Parakeet TDT 0.6B v2 (int8): far more robust to accents and noise than small models. */
    private synchronized void ensureRecognizer() {
        if (recognizer != null) return;
        OfflineTransducerModelConfig t = new OfflineTransducerModelConfig();
        t.setEncoder(MODELS + "/asr/encoder.int8.onnx");
        t.setDecoder(MODELS + "/asr/decoder.int8.onnx");
        t.setJoiner(MODELS + "/asr/joiner.int8.onnx");
        OfflineModelConfig model = new OfflineModelConfig();
        model.setTransducer(t);
        model.setModelType("nemo_transducer");
        model.setTokens(MODELS + "/asr/tokens.txt");
        model.setNumThreads(4);
        model.setDebug(false);
        OfflineRecognizerConfig config = new OfflineRecognizerConfig();
        FeatureConfig feat = new FeatureConfig();
        feat.setSampleRate(MIC_RATE);
        feat.setFeatureDim(80);
        config.setFeatConfig(feat);
        config.setModelConfig(model);
        config.setDecodingMethod("greedy_search");
        recognizer = new OfflineRecognizer(assets, config);
    }

    private synchronized OfflineTts ensureVoice(String lang) throws Exception {
        String key = "en-GB".equals(lang) ? "tts-gb" : "tts-us";
        OfflineTts tts = voices.get(key);
        if (tts != null) return tts;
        String dir = MODELS + "/" + key;
        String onnx = null;
        String[] files = assets.list(dir);
        if (files != null) for (String f : files) if (f.endsWith(".onnx")) onnx = dir + "/" + f;
        if (onnx == null) throw new IllegalStateException("没有找到内置朗读模型 " + key);
        OfflineTtsVitsModelConfig vits = new OfflineTtsVitsModelConfig();
        vits.setModel(onnx);
        vits.setTokens(dir + "/tokens.txt");
        vits.setDataDir(espeakDir());
        OfflineTtsModelConfig model = new OfflineTtsModelConfig();
        model.setVits(vits);
        model.setNumThreads(4);
        model.setDebug(false);
        OfflineTtsConfig config = new OfflineTtsConfig();
        config.setModel(model);
        config.setMaxNumSentences(2);
        tts = new OfflineTts(assets, config);
        voices.put(key, tts);
        return tts;
    }

    // ------------------------------------------------------------------ text to speech

    private GeneratedAudio synth(String text, String lang, float rate) throws Exception {
        String key = lang + "|" + rate + "|" + text;
        synchronized (cache) {
            GeneratedAudio hit = cache.get(key);
            if (hit != null) return hit;
        }
        OfflineTts tts = ensureVoice(lang);
        GeneratedAudio audio = tts.generate(text, 0, Math.max(0.5f, Math.min(1.6f, rate)));
        synchronized (cache) {
            cache.put(key, audio);
        }
        return audio;
    }

    /** Generate ahead of time (e.g. the next sentence) so playback starts instantly. */
    public void prefetch(String text, String lang, float rate) {
        worker.execute(() -> {
            try {
                synth(text, lang, rate);
            } catch (Throwable ignored) {}
        });
    }

    public void speak(String text, String lang, float rate, int volume, Result<Void> done) {
        stopPlayback();
        long request = playback.get();
        worker.execute(() -> {
            try {
                GeneratedAudio a = synth(text, lang, rate);
                play(a.getSamples(), a.getSampleRate(), volume, request, done);
            } catch (Throwable t) {
                done.fail("内置朗读出错：" + t.getMessage());
            }
        });
    }

    // Bind assessment and word playback to the exact completed built-in take.
    private volatile long takeId = -1;
    public String takeId() { return Long.toString(takeId); }

    private float[] take(String id) {
        float[] rec = lastRecording;
        if (!takeId().equals(id) || takeId != session.get() || rec == null || rec.length == 0) return null;
        return rec;
    }

    // Short, in-memory mono 16 kHz PCM only. No path or saved-recording access.
    public String assessmentPcm(String id) {
        float[] rec = take(id);
        if (rec == null || rec.length > 21 * MIC_RATE) return null;
        java.nio.ByteBuffer buf = java.nio.ByteBuffer.allocate(rec.length * 2)
            .order(java.nio.ByteOrder.LITTLE_ENDIAN);
        for (float sample : rec) buf.putShort((short)Math.round(Math.max(-1f, Math.min(1f, sample)) * 32767f));
        return android.util.Base64.encodeToString(buf.array(), android.util.Base64.NO_WRAP);
    }

    public void playWord(String id, int startMs, int endMs, int volume, Result<Void> done) {
        float[] rec = take(id);
        if (rec == null || startMs < 0 || endMs <= startMs || endMs > 21000 || startMs * 16 >= rec.length) {
            done.fail("请重新跟读后回听");
            return;
        }
        int from = Math.max(0, startMs - 65) * 16;
        int to = Math.min(rec.length, (endMs + 85) * 16);
        stopPlayback();
        play(Arrays.copyOfRange(rec, from, to), MIC_RATE, volume, playback.get(), done);
    }

    /** Play back what the user said last time. */
    public void playRecording(int volume, Result<Void> done) {
        float[] rec = lastRecording;
        if (rec == null || rec.length == 0) {
            done.fail("还没有录音");
            return;
        }
        stopPlayback();
        play(rec, MIC_RATE, volume, playback.get(), done);
    }

    private File savedDir() {
        File d = new File(ctx.getFilesDir(), "recordings");
        if (!d.exists()) d.mkdirs();
        return d;
    }

    private static String safeName(String name) {
        return name.replaceAll("[^A-Za-z0-9._-]", "_");
    }

    /** Keep the last recording as a 16 kHz mono WAV file under the given name. */
    public void saveRecording(String name) throws Exception {
        float[] rec = lastRecording;
        if (rec == null || rec.length == 0) throw new IllegalStateException("还没有录音");
        File f = new File(savedDir(), safeName(name) + ".wav");
        int bytes = rec.length * 2;
        java.nio.ByteBuffer b = java.nio.ByteBuffer.allocate(44 + bytes).order(java.nio.ByteOrder.LITTLE_ENDIAN);
        b.put("RIFF".getBytes()).putInt(36 + bytes).put("WAVE".getBytes());
        b.put("fmt ".getBytes()).putInt(16).putShort((short) 1).putShort((short) 1).putInt(MIC_RATE).putInt(MIC_RATE * 2).putShort((short) 2).putShort((short) 16);
        b.put("data".getBytes()).putInt(bytes);
        for (float v : rec) b.putShort((short) Math.max(-32768, Math.min(32767, Math.round(v * 32767))));
        try (OutputStream out = new FileOutputStream(f)) {
            out.write(b.array());
        }
    }

    public void playSaved(String name, int volume, Result<Void> done) {
        File f = new File(savedDir(), safeName(name) + ".wav");
        if (!f.exists()) {
            done.fail("找不到这段录音");
            return;
        }
        try {
            byte[] all = java.nio.file.Files.readAllBytes(f.toPath());
            java.nio.ByteBuffer b = java.nio.ByteBuffer.wrap(all, 44, all.length - 44).order(java.nio.ByteOrder.LITTLE_ENDIAN);
            float[] samples = new float[(all.length - 44) / 2];
            for (int i = 0; i < samples.length; i++) samples[i] = b.getShort() / 32768f;
            stopPlayback();
            play(samples, MIC_RATE, volume, playback.get(), done);
        } catch (Exception e) {
            done.fail("录音读取失败：" + e.getMessage());
        }
    }

    public boolean deleteSaved(String name) {
        File f = new File(savedDir(), safeName(name) + ".wav");
        return !f.exists() || f.delete();
    }

    public boolean hasRecording() {
        return lastRecording != null && lastRecording.length > 0;
    }

    private void play(float[] samples, int rate, int volume, long request, Result<Void> done) {
        player.execute(() -> {
            AudioTrack t = null;
            try {
                if (request != playback.get()) { done.ok(null); return; }
                t = new AudioTrack.Builder()
                    .setAudioAttributes(
                        new AudioAttributes.Builder()
                            .setUsage(AudioAttributes.USAGE_MEDIA)
                            .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
                            .build()
                    )
                    .setAudioFormat(
                        new AudioFormat.Builder()
                            .setEncoding(AudioFormat.ENCODING_PCM_FLOAT)
                            .setSampleRate(rate)
                            .setChannelMask(AudioFormat.CHANNEL_OUT_MONO)
                            .build()
                    )
                    .setTransferMode(AudioTrack.MODE_STATIC)
                    .setBufferSizeInBytes(Math.max(4, samples.length * 4))
                    .build();
                float[] output = PlaybackVolume.apply(samples, volume);
                if (t.write(output, 0, output.length, AudioTrack.WRITE_BLOCKING) != output.length)
                    throw new IllegalStateException("音频写入未完成");
                synchronized (playback) {
                    if (request != playback.get()) { done.ok(null); return; }
                    track = t;
                    t.play();
                }
                long deadline = System.currentTimeMillis() + (long) (samples.length * 1000.0 / rate) + 1500;
                while (track == t && t.getPlaybackHeadPosition() < samples.length && System.currentTimeMillis() < deadline) {
                    Thread.sleep(30);
                }
                done.ok(null);
            } catch (Throwable e) {
                done.fail("播放出错：" + e.getMessage());
            } finally {
                if (t != null) {
                    try {
                        t.stop();
                    } catch (Throwable ignored) {}
                    t.release();
                }
                if (track == t) track = null;
            }
        });
    }

    public void stopPlayback() {
        AudioTrack t;
        synchronized (playback) {
            playback.incrementAndGet();
            t = track;
            track = null;
        }
        if (t != null) {
            try {
                t.pause();
                t.flush();
            } catch (Throwable ignored) {}
        }
    }

    // ------------------------------------------------------------------ recognition

    /**
     * Record until the speaker stops (about 1.8 s of silence after speech), the user taps
     * stop, or maxSeconds pass (20 s by default); then recognise. Resolves with "" when no
     * speech was heard.
     */
    public void listen(Listener events, Result<String> done) {
        listen(events, 20, done);
    }

    /** Seconds of speech in the last recording (from first sound to the end). */
    public double lastDuration() {
        float[] r = lastRecording;
        return r == null ? 0 : r.length / (double) MIC_RATE;
    }

    public void listen(Listener events, int maxSeconds, Result<String> done) {
        listen(events, maxSeconds, 0, false, done);
    }

    // Fail closed if media is also routed to the phone's speaker.
    private boolean headphoneRoute() {
        AudioManager am = (AudioManager) ctx.getSystemService(Context.AUDIO_SERVICE);
        if (am == null) return false;
        boolean routed = android.os.Build.VERSION.SDK_INT >= 33;
        AudioDeviceInfo[] devices = routed
            ? am.getAudioDevicesForAttributes(new AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_MEDIA).setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build())
                .toArray(new AudioDeviceInfo[0])
            : am.getDevices(AudioManager.GET_DEVICES_OUTPUTS);
        boolean found = false;
        for (AudioDeviceInfo device : devices) {
            switch (device.getType()) {
                case AudioDeviceInfo.TYPE_WIRED_HEADSET:
                case AudioDeviceInfo.TYPE_WIRED_HEADPHONES:
                case AudioDeviceInfo.TYPE_USB_HEADSET:
                case AudioDeviceInfo.TYPE_BLUETOOTH_A2DP:
                case AudioDeviceInfo.TYPE_BLE_HEADSET:
                    found = true;
                    break;
                default:
                    if (routed) return false;
            }
        }
        return found;
    }

    @SuppressLint("MissingPermission")
    public void listen(Listener events, int maxSeconds, int sentenceWords, boolean shadow, Result<String> done) {
        if (recording) {
            done.fail("正在录音");
            return;
        }
        stopPlayback();
        final long id = session.incrementAndGet();
        stopRequested = false;
        cancelRequested = false;
        recording = true;
        new Thread(() -> {
            AudioRecord rec = null;
            try {
                if (shadow && !headphoneRoute()) throw new IllegalStateException("请连接耳机，并将媒体声音切换到耳机后再跟录。");
                int frame = MIC_RATE * 30 / 1000; // 30 ms
                int minBuf = AudioRecord.getMinBufferSize(MIC_RATE, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_FLOAT);
                rec = new AudioRecord(
                    MediaRecorder.AudioSource.VOICE_RECOGNITION,
                    MIC_RATE,
                    AudioFormat.CHANNEL_IN_MONO,
                    AudioFormat.ENCODING_PCM_FLOAT,
                    Math.max(minBuf, frame * 4 * 8)
                );
                if (rec.getState() != AudioRecord.STATE_INITIALIZED) throw new IllegalStateException("麦克风无法打开，请检查是否被其他应用占用。");
                worker.execute(() -> {
                    try {
                        ensureRecognizer();
                    } catch (Throwable ignored) {}
                });
                rec.startRecording();
                events.onState("ready");

                float[] all = new float[MIC_RATE * (Math.max(5, Math.min(120, maxSeconds)) + 2)];
                int n = 0;
                float[] buf = new float[frame];
                double floor = 0;
                int calib = 0;
                int loud = 0;
                int quiet = 0;
                int speechStart = -1;
                int firstLoudFrame = 0;
                int frames = 0;
                while (!stopRequested && !cancelRequested && n + frame < all.length) {
                    if (shadow && frames % 15 == 0 && !headphoneRoute())
                        throw new IllegalStateException("耳机已断开，影子录音已取消。");
                    int got = rec.read(buf, 0, frame, AudioRecord.READ_BLOCKING);
                    if (got <= 0) break;
                    System.arraycopy(buf, 0, all, n, got);
                    n += got;
                    frames++;
                    double sum = 0;
                    for (int i = 0; i < got; i++) sum += buf[i] * buf[i];
                    double rms = Math.sqrt(sum / got);
                    // A fast first syllable must not set the noise floor for the entire take.
                    if (calib < 8 && rms < 0.012) {
                        floor = (floor * calib + rms) / (calib + 1);
                        calib++;
                    }
                    double start = Math.max(floor * 3, 0.012);
                    double keep = Math.max(floor * 2, 0.007);
                    if (frames % 2 == 0) events.onLevel(Math.min(1, rms * 12));
                    if (speechStart < 0) {
                        loud = rms > start ? loud + 1 : 0;
                        if (loud >= 3) {
                            speechStart = Math.max(0, n - got * 6);
                            firstLoudFrame = frames - 2;
                            events.onState("speaking");
                        } else if (frames > 7000 / 30) break; // nothing said in 7 s
                    } else {
                        quiet = rms < keep ? quiet + 1 : 0;
                        int spoken = frames - firstLoudFrame + 1 - quiet;
                        if (quiet >= SentenceEndpoint.silenceFrames(maxSeconds, sentenceWords, spoken)) break;
                    }
                }
                rec.stop();
                if (cancelRequested || session.get()!=id) {
                    done.fail("cancelled");
                    return;
                }
                if (shadow && !headphoneRoute()) throw new IllegalStateException("耳机已断开，影子录音已取消。");
                events.onState("processing");
                if (speechStart < 0) {
                    lastRecording = Arrays.copyOf(all, n);
                    done.ok("");
                    return;
                }
                // Preserve pauses inside the reading. Exclude the trailing wait from playback and WPM.
                int end = Math.max(speechStart + 1, n - Math.max(0, quiet - 4) * frame);
                float[] speech = Arrays.copyOfRange(all, speechStart, end);
                lastRecording = speech;
                takeId = id;
                // Retain quiet initial consonants for ASR only. Do not pad the saved
                // take, pronunciation alignment, WPM or daily totals with this lead-in.
                int onset = Math.max(0, speechStart - frame * 8);
                final float[] padded = new float[end - onset + MIC_RATE * 6 / 10];
                System.arraycopy(all, onset, padded, MIC_RATE / 10, end - onset);
                worker.execute(() -> {
                    OfflineStream s = null;
                    try {
                        ensureRecognizer();
                        s = recognizer.createStream();
                        s.acceptWaveform(padded, MIC_RATE);
                        recognizer.decode(s);
                        if (session.get()!=id) done.fail("cancelled");
                        else done.ok(recognizer.getResult(s).getText().trim());
                    } catch (Throwable t) {
                        done.fail("内置识别出错：" + t.getMessage());
                    } finally {
                        if (s != null) s.release();
                    }
                });
            } catch (Throwable t) {
                done.fail(t.getMessage() != null ? t.getMessage() : "录音出错");
            } finally {
                if (rec != null) rec.release();
                recording = false;
            }
        }, "echo-mic").start();
    }

    /** Finish recording now and recognise what was said so far. */
    public void stop() {
        stopRequested = true;
    }

    public void cancel() {
        session.incrementAndGet();
        cancelRequested = true;
        stopPlayback();
    }
}
