package com.hz.echo;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import org.json.*;

@CapacitorPlugin(name = "LocalBackup")
public class BackupPlugin extends Plugin {
    private static final String PREFIX = "Echo", MIME = "application/zip", EXT = ".zip";
    private File directory() { return new File(getContext().getFilesDir(), "recordings"); }
    private RecordingArchive archive;
    private synchronized RecordingArchive archive() {
        if (archive == null) archive = new RecordingArchive(directory(), getContext().getCacheDir());
        return archive;
    }
    private boolean busy;

    private synchronized void pick(PluginCall call, boolean save) {
        if (busy) { call.reject("已有文件操作，请稍候"); return; }
        busy = true;
        Intent intent = new Intent(save ? Intent.ACTION_CREATE_DOCUMENT : Intent.ACTION_OPEN_DOCUMENT);
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        intent.setType(save ? MIME : "*/*");
        if (save) intent.putExtra(Intent.EXTRA_TITLE, PREFIX + "-" + System.currentTimeMillis() + EXT);
        try { startActivityForResult(call, intent, save ? "created" : "opened"); }
        catch (Exception ex) { busy = false; call.reject("无法打开系统文件选择器"); }
    }
    @PluginMethod public void save(PluginCall call) { pick(call, true); }
    @PluginMethod public void open(PluginCall call) { pick(call, false); }
    @ActivityCallback private void created(PluginCall c, ActivityResult r) { result(c, r, true); }
    @ActivityCallback private void opened(PluginCall c, ActivityResult r) { result(c, r, false); }

    private void result(PluginCall call, ActivityResult result, boolean save) {
        if (call == null) { synchronized (this) { busy = false; } return; }
        Intent data = result.getData();
        Uri uri = data == null ? null : data.getData();
        if (result.getResultCode() != Activity.RESULT_OK || uri == null || !"content".equals(uri.getScheme())) {
            synchronized (this) { busy = false; }
            call.reject("已取消文件操作"); return;
        }
        new Thread(() -> {
            try {
                JSObject response = new JSObject();
                if (save) {
                    String raw = call.getString("text");
                    if (raw == null || raw.getBytes(StandardCharsets.UTF_8).length > RecordingArchive.LIMIT)
                        throw new IOException("备份内容为空或过大");
                    try (OutputStream out = getContext().getContentResolver().openOutputStream(uri, "wt")) {
                        if (out == null) throw new IOException();
                        archive().write(out, raw);
                    }
                } else {
                    try (InputStream in = getContext().getContentResolver().openInputStream(uri)) {
                        if (in == null) throw new IOException();
                        response.put("text", archive().read(in));
                    }
                }
                call.resolve(response);
            } catch (Exception e) {
                call.reject(save ? "未成功导出，请检查空间及原始文件" : "备份不完整、过大或无法读取，未恢复");
            } finally { synchronized (this) { busy = false; } }
        }, "local-backup").start();
    }

    @PluginMethod public void cancelRestore(PluginCall call) { archive().discard(); call.resolve(); }
    @Override protected synchronized void handleOnDestroy() { if (archive != null) archive.discard(); }

    @PluginMethod public void applyAudio(PluginCall call) {
        try {
            JSObject ids = new JSObject();
            for (Map.Entry<String, String> entry : archive().applyAudio().entrySet()) {
                ids.put(entry.getKey(), entry.getValue());
            }
            call.resolve(ids);
        } catch (IOException ex) { call.reject("录音恢复失败，已保留原记录"); }
    }
    @PluginMethod public synchronized void clearAudio(PluginCall call) {
        File[] files = directory().listFiles();
        if (files != null) for (File f : files) {
            if (f.getName().matches("r[a-z0-9]{1,64}[.]wav") && !f.delete()) {
                call.reject("部分录音未能删除"); return;
            }
        }
        archive().discard();
        call.resolve();
    }
}
