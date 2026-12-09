package com.hz.echo;

import android.Manifest;
import android.content.Intent;
import android.os.Bundle;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import java.util.ArrayList;

/**
 * Listens once with the phone's own speech recogniser and returns the transcripts.
 * Prefers the offline (on-device) English model when one is installed.
 * Events: "state" (ready / speaking / processing), "partial" (live text), "level" (mic loudness).
 */
@CapacitorPlugin(
    name = "EchoSpeech",
    permissions = { @Permission(strings = { Manifest.permission.RECORD_AUDIO }, alias = "microphone") }
)
public class EchoSpeechPlugin extends Plugin {

    private SpeechRecognizer recognizer;
    private PluginCall pending;

    @PluginMethod
    public void available(PluginCall call) {
        JSObject r = new JSObject();
        r.put("available", SpeechRecognizer.isRecognitionAvailable(getContext()));
        call.resolve(r);
    }

    @PluginMethod
    public void listen(PluginCall call) {
        if (getPermissionState("microphone") != PermissionState.GRANTED) {
            requestPermissionForAlias("microphone", call, "microphonePermission");
            return;
        }
        start(call);
    }

    @PermissionCallback
    private void microphonePermission(PluginCall call) {
        if (getPermissionState("microphone") == PermissionState.GRANTED) {
            start(call);
        } else {
            call.reject("需要麦克风权限才能跟读。请在手机设置里允许 Echo 使用麦克风。", "PERMISSION");
        }
    }

    private void start(PluginCall call) {
        final String lang = call.getString("lang", "en-US");
        final boolean preferOffline = Boolean.TRUE.equals(call.getBoolean("preferOffline", true));
        getActivity()
            .runOnUiThread(() -> {
                abortPending();
                destroyRecognizer();
                if (!SpeechRecognizer.isRecognitionAvailable(getContext())) {
                    call.reject("这台手机没有可用的语音识别服务。请安装或更新 Google 应用。", "UNAVAILABLE");
                    return;
                }
                pending = call;
                recognizer = SpeechRecognizer.createSpeechRecognizer(getContext());
                recognizer.setRecognitionListener(new Listener());
                Intent intent = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
                intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
                intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE, lang);
                intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_PREFERENCE, lang);
                intent.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 5);
                intent.putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true);
                intent.putExtra(RecognizerIntent.EXTRA_PREFER_OFFLINE, preferOffline);
                intent.putExtra(RecognizerIntent.EXTRA_CALLING_PACKAGE, getContext().getPackageName());
                intent.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_COMPLETE_SILENCE_LENGTH_MILLIS, 1500L);
                intent.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_POSSIBLY_COMPLETE_SILENCE_LENGTH_MILLIS, 1500L);
                recognizer.startListening(intent);
            });
    }

    /** Stop listening now; the recogniser still delivers a result for what it heard. */
    @PluginMethod
    public void stop(PluginCall call) {
        getActivity()
            .runOnUiThread(() -> {
                if (recognizer != null) recognizer.stopListening();
                call.resolve();
            });
    }

    /** Stop and throw away the current attempt. */
    @PluginMethod
    public void cancel(PluginCall call) {
        getActivity()
            .runOnUiThread(() -> {
                abortPending();
                destroyRecognizer();
                call.resolve();
            });
    }

    @Override
    protected void handleOnDestroy() {
        abortPending();
        destroyRecognizer();
    }

    private void abortPending() {
        if (pending != null) {
            pending.reject("cancelled", "CANCELLED");
            pending = null;
        }
    }

    private void destroyRecognizer() {
        if (recognizer != null) {
            recognizer.cancel();
            recognizer.destroy();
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
            case SpeechRecognizer.ERROR_NETWORK:
            case SpeechRecognizer.ERROR_NETWORK_TIMEOUT:
            case SpeechRecognizer.ERROR_SERVER:
                return "识别需要联网，或者先下载离线英语语音包（设置页有说明）。";
            case SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS:
                return "需要麦克风权限才能跟读。";
            case SpeechRecognizer.ERROR_RECOGNIZER_BUSY:
                return "语音识别正忙，请稍后再试。";
            case SpeechRecognizer.ERROR_AUDIO:
                return "麦克风录音出错，请检查是否被其他应用占用。";
            case 12: // ERROR_LANGUAGE_NOT_SUPPORTED (Android 12+)
            case 13: // ERROR_LANGUAGE_UNAVAILABLE (Android 12+)
                return "手机里没有这个口音的语音识别包。请下载 English 离线语音包，或在设置里关闭\"优先离线识别\"。";
            default:
                return "识别出错（代码 " + error + "），请再试一次。";
        }
    }

    private class Listener implements RecognitionListener {

        @Override
        public void onReadyForSpeech(Bundle params) {
            emitState("ready");
        }

        @Override
        public void onBeginningOfSpeech() {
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
            if (pending != null) {
                pending.reject(message(error), "E" + error);
                pending = null;
            }
            destroyRecognizer();
        }

        @Override
        public void onResults(Bundle results) {
            ArrayList<String> matches = results.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
            float[] scores = results.getFloatArray(SpeechRecognizer.CONFIDENCE_SCORES);
            JSArray m = new JSArray();
            JSArray c = new JSArray();
            if (matches != null) {
                for (int i = 0; i < matches.size(); i++) {
                    m.put(matches.get(i));
                    c.put((Object) Double.valueOf(scores != null && i < scores.length ? scores[i] : -1.0));
                }
            }
            if (pending != null) {
                JSObject r = new JSObject();
                r.put("matches", m);
                r.put("confidence", c);
                pending.resolve(r);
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
}
