package example.rotationprobe;

import android.app.Activity;
import android.content.pm.*;
import android.os.Bundle;
import android.util.Log;
import android.webkit.*;
import java.io.File;
import java.nio.file.Files;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.util.Arrays;
import java.security.MessageDigest;

// Standalone CI app. Uses only synthetic data, never compiled into the shipping app.
public final class Probe extends Activity {
    private static final String TAG = "RotationProbe";
    private WebView web;
    private static byte[] sample() {
        return ByteBuffer.allocate(48).order(ByteOrder.LITTLE_ENDIAN)
            .putInt(0x46464952).putInt(40).putInt(0x45564157).putInt(0x20746d66)
            .putInt(16).putShort((short)1).putShort((short)1).putInt(16000).putInt(32000)
            .putShort((short)2).putShort((short)16).putInt(0x61746164).putInt(4)
            .putShort((short)72).putShort((short)-88).array();
    }
    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        try {
            PackageInfo info = getPackageManager().getPackageInfo(getPackageName(), PackageManager.GET_SIGNING_CERTIFICATES);
            long version = info.getLongVersionCode();
            byte[] signer = MessageDigest.getInstance("SHA-256").digest(info.signingInfo.getApkContentsSigners()[0].toByteArray());
            File certificate = new File(getFilesDir(),"original.sha256");
            File audio = new File(getFilesDir(),"recordings/ra1.wav");
            if (version == 1) {
                Files.write(certificate.toPath(),signer);
                Files.createDirectories(audio.getParentFile().toPath());
                Files.write(audio.toPath(),sample());
            } else {
                if (Arrays.equals(signer, Files.readAllBytes(certificate.toPath())))
                    throw new IllegalStateException("Signer did not change");
                if (!Arrays.equals(sample(), Files.readAllBytes(audio.toPath())))
                    throw new IllegalStateException("WAV changed");
            }
            web = new WebView(this);
            setContentView(web);
            web.getSettings().setJavaScriptEnabled(true);
            web.getSettings().setDomStorageEnabled(true);
            web.setWebViewClient(new WebViewClient() {
                @Override public void onPageFinished(WebView view, String url) {
                    String js = "(()=>{const k='echo-data-v1',v=JSON.stringify({version:1,days:{demo:{attempts:7}},readings:[{id:'ra1',saved:true}]});"
                        + (version == 1 ? "localStorage.setItem(k,v);" : "")
                        + "return localStorage.getItem(k)===v;})()";
                    view.evaluateJavascript(js, result -> {
                        if ("true".equals(result)) Log.i(TAG, "PASS v" + version + " web-storage wav signer");
                        else Log.e(TAG, "Storage mismatch");
                    });
                }
            });
            web.loadDataWithBaseURL("https://localhost/", "<html><body>CI</body></html>", "text/html", "UTF-8", null);
        } catch (Exception error) { throw new IllegalStateException(error); }
    }
}
