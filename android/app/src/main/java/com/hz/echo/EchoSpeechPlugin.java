package com.hz.echo;

import android.Manifest;
import android.content.ActivityNotFoundException;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.os.Build;
import android.os.Bundle;
import android.provider.Settings;
import android.speech.RecognitionListener;
import android.speech.RecognitionService;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

/**
 * Speech in and out with the phone's own engines, built to survive phones whose default
 * engines do not handle English well.
 *
 * Recognition tries, in order: the route that worked last time, the default recogniser,
 * every other installed recognition service (Google first) and the on-device recogniser
 * (Android 12+), each with the chosen accent and then American English; and finally the
 * system voice-input dialog. The first route that works is remembered.
 *
 * Text-to-speech uses the default engine, falls back to Google's engine, and tries the chosen
 * accent, then American, British and plain English. Failures are reported, not swallowed.
 */
@CapacitorPlugin(
    name = "EchoSpeech",
    permissions = { @Permission(strings = { Manifest.permission.RECORD_AUDIO }, alias = "microphone") }
)
public class EchoSpeechPlugin extends Plugin {

    private static final String GOOGLE_APP = "com.google.android.googlequicksearchbox";
    private static final String GOOGLE_TTS = "com.google.android.tts";
    private static final String PREFS = "echo-speech";

    // ---------- recognition state ----------
    private SpeechRecognizer recognizer;
    private PluginCall pending;
    private final List<String[]> attempts = new ArrayList<>(); // {route, lang}
    private int attemptIndex;
    private boolean preferOffline;
    private String requestedLang = "en-US";
    private String prompt;
    /** Once per app run, look for an in-app route again even if the dialog was remembered. */
    private static boolean retriedInline;
    private final List<String> attemptLog = new ArrayList<>();

    // ---------- text-to-speech state ----------
    private TextToSpeech tts;
    private String ttsEngine; // null = system default
    private boolean ttsReady;
    private boolean ttsTriedGoogle;
    private final List<PluginCall> speakQueue = new ArrayList<>();
    private final Map<String, PluginCall> speaking = new HashMap<>();
    private final Map<String, String> speakingLang = new HashMap<>();
    private int utterance;

    // ---------- built-in (bundled) engines ----------
    private OfflineSpeech offline;

    @Override
    public void load() {
        initTts(null);
        offline = new OfflineSpeech(getContext());
        if (offline.available()) offline.warmUp("en-US");
    }

    private boolean builtin(PluginCall call) {
        return "builtin".equals(call.getString("engine", "system")) && offline != null && offline.available();
    }

    private SharedPreferences prefs() {
        return getContext().getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    private boolean installed(String pkg) {
        try {
            getContext().getPackageManager().getPackageInfo(pkg, 0);
            return true;
        } catch (PackageManager.NameNotFoundException e) {
            return false;
        }
    }

    // =====================================================================
    // Text-to-speech
    // =====================================================================

    private void initTts(String engine) {
        ttsReady = false;
        ttsEngine = engine;
        if (tts != null) {
            tts.shutdown();
            tts = null;
        }
        TextToSpeech.OnInitListener onInit = status -> {
            if (status == TextToSpeech.SUCCESS) {
                ttsReady = true;
                tts.setOnUtteranceProgressListener(new Progress());
                List<PluginCall> queued = new ArrayList<>(speakQueue);
                speakQueue.clear();
                for (PluginCall c : queued) speakNow(c);
            } else if (engine == null && !ttsTriedGoogle && installed(GOOGLE_TTS)) {
                ttsTriedGoogle = true;
                initTts(GOOGLE_TTS);
            } else {
                List<PluginCall> queued = new ArrayList<>(speakQueue);
                speakQueue.clear();
                for (PluginCall c : queued) c.reject("手机的朗读引擎启动失败。请安装或更新\"Google 语音服务\"（Speech Services by Google）。", "TTS_INIT");
            }
        };
        tts = engine == null ? new TextToSpeech(getContext(), onInit) : new TextToSpeech(getContext(), onInit, engine);
    }

    @PluginMethod
    public void speak(PluginCall call) {
        if (builtin(call)) {
            String lang = call.getString("lang", "en-US");
            Double rate = call.getDouble("rate", 1.0);
            offline.speak(
                call.getString("text", ""),
                lang,
                rate == null ? 1f : rate.floatValue(), call.getInt("volume",100),
                new OfflineSpeech.Result<Void>() {
                    @Override
                    public void ok(Void v) {
                        JSObject r = new JSObject();
                        r.put("engine", "builtin");
                        r.put("lang", lang);
                        call.resolve(r);
                    }

                    @Override
                    public void fail(String message) {
                        call.reject(message, "BUILTIN_TTS");
                    }
                }
            );
            return;
        }
        if (!ttsReady) {
            speakQueue.add(call);
            return;
        }
        speakNow(call);
    }

    private void speakNow(PluginCall call) {
        String text = call.getString("text", "");
        String lang = call.getString("lang", "en-US");
        Double rate = call.getDouble("rate", 1.0);
        Locale chosen = null;
        for (Locale l : new Locale[] { Locale.forLanguageTag(lang), Locale.US, Locale.UK, Locale.ENGLISH }) {
            if (tts.isLanguageAvailable(l) >= TextToSpeech.LANG_AVAILABLE) {
                chosen = l;
                break;
            }
        }
        if (chosen == null) {
            if (!GOOGLE_TTS.equals(ttsEngine) && installed(GOOGLE_TTS)) {
                ttsTriedGoogle = true;
                speakQueue.add(call);
                initTts(GOOGLE_TTS);
                return;
            }
            call.reject("手机的朗读引擎没有这种英语语音。请在 Play 商店安装 Google 的\"Speech Recognition & Synthesis\"（Google 语音服务）。", "NO_ENGLISH_VOICE");
            return;
        }
        tts.setLanguage(chosen);
        tts.setSpeechRate(rate == null ? 1.0f : rate.floatValue());
        String id = "u" + (++utterance);
        speaking.put(id, call);
        speakingLang.put(id, chosen.toLanguageTag());
        Bundle params = new Bundle();
        params.putFloat(TextToSpeech.Engine.KEY_PARAM_VOLUME, Math.max(0, Math.min(100,call.getInt("volume",100))) / 100f);
        if (tts.speak(text, TextToSpeech.QUEUE_FLUSH, params, id) != TextToSpeech.SUCCESS) {
            speaking.remove(id);
            call.reject("朗读失败，请再试一次。", "TTS_SPEAK");
        }
    }

    private void finishUtterance(String id, String error) {
        PluginCall c = speaking.remove(id);
        String lang = speakingLang.remove(id);
        if (c == null) return;
        if (error != null) {
            c.reject(error, "TTS_SPEAK");
            return;
        }
        JSObject r = new JSObject();
        r.put("engine", ttsEngine != null ? ttsEngine : (tts != null ? tts.getDefaultEngine() : ""));
        r.put("lang", lang);
        c.resolve(r);
    }

    private class Progress extends UtteranceProgressListener {

        @Override
        public void onStart(String utteranceId) {}

        @Override
        public void onDone(String utteranceId) {
            finishUtterance(utteranceId, null);
        }

        @Override
        public void onStop(String utteranceId, boolean interrupted) {
            finishUtterance(utteranceId, null);
        }

        @Override
        @SuppressWarnings("deprecation")
        public void onError(String utteranceId) {
            finishUtterance(utteranceId, "朗读出错，请检查英语语音是否已安装。");
        }

        @Override
        public void onError(String utteranceId, int errorCode) {
            finishUtterance(utteranceId, "朗读出错（代码 " + errorCode + "），请检查英语语音是否已安装。");
        }
    }

    @PluginMethod
    public void prefetch(PluginCall call) {
        if (builtin(call)) {
            Double rate = call.getDouble("rate", 1.0);
            offline.prefetch(call.getString("text", ""), call.getString("lang", "en-US"), rate == null ? 1f : rate.floatValue());
        }
        call.resolve();
    }

    @PluginMethod
    public void assessmentPcm(PluginCall call) {
        String pcm = offline == null ? null : offline.assessmentPcm(call.getString("takeId", ""));
        if (pcm == null) { call.reject("录音已失效", "NO_RECORDING"); return; }
        JSObject r = new JSObject();
        r.put("pcm", pcm);
        call.resolve(r);
    }

    @PluginMethod
    public void playWord(PluginCall call) {
        if (offline == null) { call.reject("没有录音", "NO_RECORDING"); return; }
        offline.playWord(call.getString("takeId", ""), call.getInt("startMs", -1), call.getInt("endMs", -1), call.getInt("volume",100),
            new OfflineSpeech.Result<Void>() {
                @Override public void ok(Void v) { call.resolve(); }
                @Override public void fail(String message) { call.reject(message, "NO_RECORDING"); }
            });
    }

    @PluginMethod
    public void playRecording(PluginCall call) {
        if (offline == null) {
            call.reject("没有录音", "NO_RECORDING");
            return;
        }
        offline.playRecording(call.getInt("volume",100),
            new OfflineSpeech.Result<Void>() {
                @Override
                public void ok(Void v) {
                    call.resolve();
                }

                @Override
                public void fail(String message) {
                    call.reject(message, "NO_RECORDING");
                }
            }
        );
    }

    @PluginMethod
    public void saveRecording(PluginCall call) {
        try {
            if (offline == null) throw new IllegalStateException("没有录音");
            offline.saveRecording(call.getString("name", "recording"));
            call.resolve();
        } catch (Exception e) {
            call.reject(e.getMessage() != null ? e.getMessage() : "保存失败", "SAVE");
        }
    }

    @PluginMethod
    public void playSaved(PluginCall call) {
        if (offline == null) {
            call.reject("没有录音", "NO_RECORDING");
            return;
        }
        offline.playSaved(
            call.getString("name", ""), call.getInt("volume",100),
            new OfflineSpeech.Result<Void>() {
                @Override
                public void ok(Void v) {
                    call.resolve();
                }

                @Override
                public void fail(String message) {
                    call.reject(message, "NO_RECORDING");
                }
            }
        );
    }

    @PluginMethod
    public void forgetRecording(PluginCall call) {
        if (offline != null) offline.forgetRecording();
        call.resolve();
    }

    @PluginMethod
    public void deleteSaved(PluginCall call) {
        if (offline == null || !offline.deleteSaved(call.getString("name", ""))) { call.reject("无法删除录音"); return; }
        call.resolve();
    }

    @PluginMethod
    public void stopSpeaking(PluginCall call) {
        if (offline != null) offline.stopPlayback();
        if (tts != null) tts.stop();
        for (PluginCall c : new ArrayList<>(speakQueue)) c.resolve();
        speakQueue.clear();
        for (PluginCall c : new ArrayList<>(speaking.values())) c.resolve();
        speaking.clear();
        speakingLang.clear();
        call.resolve();
    }

    @PluginMethod
    public void openTtsSettings(PluginCall call) {
        for (Intent i : new Intent[] {
            new Intent("com.android.settings.TTS_SETTINGS"),
            new Intent(TextToSpeech.Engine.ACTION_INSTALL_TTS_DATA),
        }) {
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            try {
                getContext().startActivity(i);
                call.resolve();
                return;
            } catch (ActivityNotFoundException ignored) {}
        }
        call.reject("打不开朗读设置，请在手机 设置 里搜索\"文字转语音\"。", "NO_SETTINGS");
    }

    // =====================================================================
    // Recognition
    // =====================================================================

    @PluginMethod
    public void available(PluginCall call) {
        JSObject r = new JSObject();
        r.put("available", SpeechRecognizer.isRecognitionAvailable(getContext()) || dialogAvailable());
        call.resolve(r);
    }

    private boolean dialogAvailable() {
        Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
        return !getContext().getPackageManager().queryIntentActivities(i, 0).isEmpty();
    }

    /** Installed recognition services, Google's first. */
    private List<ComponentName> recognitionServices() {
        List<ComponentName> out = new ArrayList<>();
        List<ResolveInfo> list = getContext().getPackageManager().queryIntentServices(new Intent(RecognitionService.SERVICE_INTERFACE), 0);
        for (ResolveInfo ri : list) {
            if (ri.serviceInfo == null) continue;
            ComponentName cn = new ComponentName(ri.serviceInfo.packageName, ri.serviceInfo.name);
            if (ri.serviceInfo.packageName.startsWith("com.google")) out.add(0, cn);
            else out.add(cn);
        }
        return out;
    }

    private ComponentName defaultService() {
        String s = Settings.Secure.getString(getContext().getContentResolver(), "voice_recognition_service");
        return s == null || s.isEmpty() ? null : ComponentName.unflattenFromString(s);
    }

    private boolean onDeviceAvailable() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.S) return false;
        try {
            return SpeechRecognizer.isOnDeviceRecognitionAvailable(getContext());
        } catch (Throwable t) {
            return false;
        }
    }

    @PluginMethod
    public void listen(PluginCall call) {
        if (call.getBoolean("shadow",false) && !builtin(call)) {
            call.reject("影子录音需要内置识别引擎。");
            return;
        }
        if (getPermissionState("microphone") != PermissionState.GRANTED) {
            requestPermissionForAlias("microphone", call, "microphonePermission");
            return;
        }
        if (builtin(call)) listenBuiltin(call);
        else begin(call);
    }

    private void listenBuiltin(PluginCall call) {
        String lang = call.getString("lang", "en-US");
        int maxSeconds = call.getInt("maxSeconds", 20);
        offline.listen(
            new OfflineSpeech.Listener() {
                @Override
                public void onState(String state) {
                    emitState(state);
                }

                @Override
                public void onLevel(double level01) {
                    JSObject o = new JSObject();
                    o.put("rms", level01 * 12 - 2); // the JS side maps rms (dB-like) back to 0..1
                    notifyListeners("level", o);
                }
            },
            maxSeconds,
            call.getInt("sentenceWords", 0),
            call.getBoolean("shadow", false),
            new OfflineSpeech.Result<String>() {
                @Override
                public void ok(String text) {
                    JSArray m = new JSArray();
                    if (!text.isEmpty()) m.put(text);
                    JSObject r = new JSObject();
                    r.put("matches", m);
                    r.put("confidence", new JSArray());
                    r.put("route", "builtin");
                    r.put("lang", lang);
                    r.put("recording", true);
                    r.put("duration", offline.lastDuration());
                    r.put("takeId", offline.takeId());
                    call.resolve(r);
                }

                @Override
                public void fail(String message) {
                    if ("cancelled".equals(message)) call.reject("cancelled", "CANCELLED");
                    else call.reject(message, "BUILTIN_ASR");
                }
            }
        );
    }

    @PermissionCallback
    private void microphonePermission(PluginCall call) {
        if (getPermissionState("microphone") == PermissionState.GRANTED) {
            if (builtin(call)) listenBuiltin(call);
            else begin(call);
        }
        else call.reject("需要麦克风权限才能跟读。请在手机设置里允许 Echo 使用麦克风。", "PERMISSION");
    }

    /** Build the list of routes to try, the remembered working one first. */
    private void begin(PluginCall call) {
        requestedLang = call.getString("lang", "en-US");
        preferOffline = Boolean.TRUE.equals(call.getBoolean("preferOffline", true));
        prompt = call.getString("prompt", null);
        List<String> routes = new ArrayList<>();
        routes.add("default");
        ComponentName def = defaultService();
        for (ComponentName cn : recognitionServices()) if (!cn.equals(def)) routes.add("svc:" + cn.flattenToString());
        if (onDeviceAvailable()) routes.add("ondevice");
        String[] langs = "en-US".equals(requestedLang) ? new String[] { requestedLang } : new String[] { requestedLang, "en-US" };

        attempts.clear();
        String remembered = prefs().getString("route:" + requestedLang, null);
        String rememberedLang = prefs().getString("lang:" + requestedLang, requestedLang);
        boolean skipRemembered = "dialog".equals(remembered) && !retriedInline;
        retriedInline = true;
        if (remembered != null && !skipRemembered && (routes.contains(remembered) || "dialog".equals(remembered))) {
            attempts.add(new String[] { remembered, rememberedLang });
        }
        for (String r : routes) for (String l : langs) attempts.add(new String[] { r, l });
        if (dialogAvailable()) for (String l : langs) attempts.add(new String[] { "dialog", l });
        attemptIndex = 0;
        attemptLog.clear();
        getActivity()
            .runOnUiThread(() -> {
                abortPending();
                destroyRecognizer();
                pending = call;
                tryAttempt();
            });
    }

    private Intent recognizerIntent(String lang) {
        Intent intent = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
        intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
        intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE, lang);
        intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_PREFERENCE, lang);
        intent.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 5);
        intent.putExtra(RecognizerIntent.EXTRA_CALLING_PACKAGE, getContext().getPackageName());
        return intent;
    }

    private void tryAttempt() {
        if (pending == null) return;
        if (attemptIndex >= attempts.size()) {
            PluginCall c = pending;
            pending = null;
            c.reject(
                "这台手机没有可用的英语语音识别。请在 Play 商店安装 Google 的\"Speech Recognition & Synthesis\"（Google 语音服务），装好后到 Echo 设置里点\"重置识别方式\"。[" + String.join("; ", attemptLog) + "]",
                "NO_RECOGNIZER"
            );
            return;
        }
        String route = attempts.get(attemptIndex)[0];
        String lang = attempts.get(attemptIndex)[1];
        if ("dialog".equals(route)) {
            PluginCall c = pending;
            pending = null;
            Intent intent = recognizerIntent(lang);
            intent.putExtra(RecognizerIntent.EXTRA_PROMPT, prompt != null && !prompt.isEmpty() ? prompt : "请跟读这句英文");
            c.getData().put("_lang", lang);
            emitState("ready");
            try {
                startActivityForResult(c, intent, "dialogResult");
            } catch (Throwable e) {
                attemptLog.add("dialog/" + lang + ":open");
                pending = c;
                attemptIndex++;
                tryAttempt();
            }
            return;
        }
        try {
            Context ctx = getContext();
            if ("default".equals(route)) recognizer = SpeechRecognizer.createSpeechRecognizer(ctx);
            else if ("ondevice".equals(route)) {
                if (Build.VERSION.SDK_INT < Build.VERSION_CODES.S) throw new IllegalStateException("on-device needs Android 12");
                recognizer = SpeechRecognizer.createOnDeviceSpeechRecognizer(ctx);
            } else recognizer = SpeechRecognizer.createSpeechRecognizer(ctx, ComponentName.unflattenFromString(route.substring(4)));
            recognizer.setRecognitionListener(new Listener(route, lang));
            Intent intent = recognizerIntent(lang);
            intent.putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true);
            if (!"ondevice".equals(route)) intent.putExtra(RecognizerIntent.EXTRA_PREFER_OFFLINE, preferOffline);
            intent.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_COMPLETE_SILENCE_LENGTH_MILLIS, 1500L);
            intent.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_POSSIBLY_COMPLETE_SILENCE_LENGTH_MILLIS, 1500L);
            recognizer.startListening(intent);
        } catch (Throwable t) {
            destroyRecognizer();
            attemptLog.add(shortRoute(route) + "/" + lang + ":start");
            attemptIndex++;
            tryAttempt();
        }
    }

    private static String shortRoute(String route) {
        if (!route.startsWith("svc:")) return route;
        String s = route.substring(4);
        int slash = s.indexOf('/');
        return slash > 0 ? s.substring(0, slash) : s;
    }

    private void remember(String route, String lang) {
        prefs()
            .edit()
            .putString("route:" + requestedLang, route)
            .putString("lang:" + requestedLang, lang)
            .putString("lastTried", String.join("; ", attemptLog))
            .apply();
    }

    @ActivityCallback
    private void dialogResult(PluginCall call, ActivityResult result) {
        if (call == null) return;
        if (result.getResultCode() != android.app.Activity.RESULT_OK || result.getData() == null) {
            call.reject("cancelled", "CANCELLED");
            return;
        }
        ArrayList<String> matches = result.getData().getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS);
        String lang = call.getString("_lang", "en-US");
        remember("dialog", lang);
        resolveMatches(call, matches, null, "dialog", lang);
    }

    private void resolveMatches(PluginCall call, ArrayList<String> matches, float[] scores, String route, String lang) {
        JSArray m = new JSArray();
        JSArray c = new JSArray();
        if (matches != null) {
            for (int i = 0; i < matches.size(); i++) {
                m.put(matches.get(i));
                c.put((Object) Double.valueOf(scores != null && i < scores.length ? scores[i] : -1.0));
            }
        }
        JSObject r = new JSObject();
        r.put("matches", m);
        r.put("confidence", c);
        r.put("route", shortRoute(route));
        r.put("lang", lang);
        call.resolve(r);
    }

    /** Errors that mean "this route cannot do it", so the next route is worth trying. */
    private static boolean setupError(int error) {
        return (
            error == SpeechRecognizer.ERROR_CLIENT ||
            error == SpeechRecognizer.ERROR_SERVER ||
            error == SpeechRecognizer.ERROR_NETWORK ||
            error == SpeechRecognizer.ERROR_NETWORK_TIMEOUT ||
            error == SpeechRecognizer.ERROR_RECOGNIZER_BUSY ||
            error == 10 || // ERROR_TOO_MANY_REQUESTS
            error == 11 || // ERROR_SERVER_DISCONNECTED
            error == 12 || // ERROR_LANGUAGE_NOT_SUPPORTED
            error == 13 || // ERROR_LANGUAGE_UNAVAILABLE
            error == 14 // ERROR_CANNOT_CHECK_SUPPORT
        );
    }

    @PluginMethod
    public void stop(PluginCall call) {
        if (offline != null) offline.stop();
        getActivity()
            .runOnUiThread(() -> {
                if (recognizer != null) recognizer.stopListening();
                call.resolve();
            });
    }

    @PluginMethod
    public void cancel(PluginCall call) {
        if (offline != null) offline.cancel();
        getActivity()
            .runOnUiThread(() -> {
                abortPending();
                destroyRecognizer();
                call.resolve();
            });
    }

    @Override
    protected void handleOnDestroy() {
        if (offline != null) offline.cancel();
        abortPending();
        destroyRecognizer();
        if (tts != null) tts.shutdown();
    }

    private void abortPending() {
        if (pending != null) {
            pending.reject("cancelled", "CANCELLED");
            pending = null;
        }
    }

    private void destroyRecognizer() {
        if (recognizer != null) {
            try {
                recognizer.cancel();
                recognizer.destroy();
            } catch (Throwable ignored) {}
            recognizer = null;
        }
    }

    private void emitState(String state) {
        JSObject o = new JSObject();
        o.put("state", state);
        notifyListeners("state", o);
    }

    private static String message(int error) {
        switch (error) {
            case SpeechRecognizer.ERROR_NO_MATCH:
            case SpeechRecognizer.ERROR_SPEECH_TIMEOUT:
                return "没听清，再说一次。";
            case SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS:
                return "需要麦克风权限才能跟读。";
            case SpeechRecognizer.ERROR_AUDIO:
                return "麦克风录音出错，请检查是否被其他应用占用。";
            default:
                return "识别出错（代码 " + error + "），请再试一次。";
        }
    }

    private class Listener implements RecognitionListener {

        private final String route;
        private final String lang;
        private boolean heardSpeech;

        Listener(String route, String lang) {
            this.route = route;
            this.lang = lang;
        }

        @Override
        public void onReadyForSpeech(Bundle params) {
            emitState("ready");
        }

        @Override
        public void onBeginningOfSpeech() {
            heardSpeech = true;
            emitState("speaking");
        }

        @Override
        public void onRmsChanged(float rmsdB) {
            JSObject o = new JSObject();
            o.put("rms", (double) rmsdB);
            notifyListeners("level", o);
        }

        @Override
        public void onBufferReceived(byte[] buffer) {}

        @Override
        public void onEndOfSpeech() {
            emitState("processing");
        }

        @Override
        public void onError(int error) {
            destroyRecognizer();
            if (pending == null) return;
            attemptLog.add(shortRoute(route) + "/" + lang + ":" + error);
            // A third-party app's recogniser (e.g. a chat app) refusing us reports "insufficient
            // permissions" even though Echo has the microphone: treat it as "try the next one".
            boolean refused = error == SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS && getPermissionState("microphone") == PermissionState.GRANTED;
            if ((setupError(error) || refused) && !heardSpeech) {
                attemptIndex++;
                tryAttempt();
                return;
            }
            pending.reject(message(error), "E" + error);
            pending = null;
        }

        @Override
        public void onResults(Bundle results) {
            ArrayList<String> matches = results.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
            float[] scores = results.getFloatArray(SpeechRecognizer.CONFIDENCE_SCORES);
            remember(route, lang);
            if (pending != null) {
                resolveMatches(pending, matches, scores, route, lang);
                pending = null;
            }
            destroyRecognizer();
        }

        @Override
        public void onPartialResults(Bundle partialResults) {
            ArrayList<String> matches = partialResults.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
            if (matches != null && !matches.isEmpty()) {
                JSObject o = new JSObject();
                o.put("text", matches.get(0));
                notifyListeners("partial", o);
            }
        }

        @Override
        public void onEvent(int eventType, Bundle params) {}
    }

    // =====================================================================
    // Diagnostics
    // =====================================================================

    @PluginMethod
    public void diagnose(PluginCall call) {
        JSObject r = new JSObject();
        r.put("android", Build.VERSION.RELEASE + " (API " + Build.VERSION.SDK_INT + ")");
        r.put("builtin", offline != null && offline.available());
        r.put("device", Build.MANUFACTURER + " " + Build.MODEL);
        r.put("googleApp", installed(GOOGLE_APP));
        r.put("googleTts", installed(GOOGLE_TTS));
        ComponentName def = defaultService();
        r.put("defaultRecognizer", def == null ? "" : def.getPackageName());
        JSArray svcs = new JSArray();
        for (ComponentName cn : recognitionServices()) svcs.put(cn.getPackageName());
        r.put("recognizers", svcs);
        r.put("onDevice", onDeviceAvailable());
        r.put("dialog", dialogAvailable());
        r.put("remembered", prefs().getAll().toString());
        r.put("ttsReady", ttsReady);
        if (tts != null) {
            r.put("ttsEngine", ttsEngine != null ? ttsEngine : tts.getDefaultEngine());
            JSArray engines = new JSArray();
            for (TextToSpeech.EngineInfo e : tts.getEngines()) engines.put(e.name);
            r.put("ttsEngines", engines);
            if (ttsReady) {
                r.put("ttsUS", tts.isLanguageAvailable(Locale.US));
                r.put("ttsUK", tts.isLanguageAvailable(Locale.UK));
            }
        }
        call.resolve(r);
    }

    @PluginMethod
    public void resetRoute(PluginCall call) {
        prefs().edit().clear().apply();
        call.resolve();
    }
}
