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
import java.util.zip.*;
import org.json.*;

@CapacitorPlugin(name = "LocalBackup")
public class BackupPlugin extends Plugin {
    private static final int LIMIT = 12 * 1024 * 1024;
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
                    if (raw == null || raw.getBytes(StandardCharsets.UTF_8).length > LIMIT)
                        throw new IOException("备份内容为空或过大");
                    try (OutputStream out = getContext().getContentResolver().openOutputStream(uri, "wt")) {
                        if (out == null) throw new IOException();
                        write(out, raw);
                    }
                } else {
                    try (InputStream in = getContext().getContentResolver().openInputStream(uri)) {
                        if (in == null) throw new IOException();
                        response.put("text", read(in));
                    }
                }
                call.resolve(response);
            } catch (Exception e) {
                call.reject(save ? "未成功导出，请检查空间及原始文件" : "备份不完整、过大或无法读取，未恢复");
            } finally { synchronized (this) { busy = false; } }
        }, "local-backup").start();
    }

    private static byte[] bounded(InputStream in, int max) throws IOException {
        ByteArrayOutputStream dst = new ByteArrayOutputStream();
        byte[] block = new byte[16384];
        int n;
        while ((n = in.read(block)) != -1) {
            if (n > max - dst.size()) throw new IOException("too large");
            dst.write(block, 0, n);
        }
        return dst.toByteArray();
    }
    private static final String PREFIX = "Echo", MIME = "application/zip", EXT = ".zip";
    private File directory() { return new File(getContext().getFilesDir(), "recordings"); }
    private final Map<String, File> incoming = new LinkedHashMap<>();

    private static Set<String> expected(String raw) throws Exception {
        JSONObject doc = new JSONObject(raw);
        if (!"echo".equals(doc.getString("app")) || doc.getInt("version") != 1) throw new IOException();
        JSONArray list = doc.getJSONObject("data").getJSONArray("readings");
        Set<String> names = new LinkedHashSet<>();
        for (int i = 0; i < list.length(); i++) {
            JSONObject item = list.getJSONObject(i);
            if (!item.getBoolean("saved")) continue;
            String id = item.getString("id");
            if (!id.matches("r[a-z0-9]{1,64}") || !names.add(id + ".wav")) throw new IOException();
        }
        return names;
    }

    private static final int MAX_AUDIO = 512 * 1024 * 1024;
    private static byte[] wav(InputStream in) throws IOException {
        byte[] b = bounded(in, 4 * 1024 * 1024);
        if (b.length < 46 || b.length % 2 != 0) throw new IOException();
        java.nio.ByteBuffer v = java.nio.ByteBuffer.wrap(b).order(java.nio.ByteOrder.LITTLE_ENDIAN);
        if (v.getInt(0) != 0x46464952 || v.getInt(4) != b.length - 8 ||
            v.getInt(8) != 0x45564157 || v.getInt(12) != 0x20746d66 ||
            v.getInt(16) != 16 || v.getShort(20) != 1 || v.getShort(22) != 1 ||
            v.getInt(24) != 16000 || v.getShort(34) != 16 ||
            v.getInt(36) != 0x61746164 || v.getInt(40) != b.length - 44) throw new IOException();
        return b;
    }

    private void write(OutputStream out, String raw) throws Exception {
        int left = MAX_AUDIO;
        try (ZipOutputStream zip = new ZipOutputStream(new BufferedOutputStream(out))) {
            zip.putNextEntry(new ZipEntry("progress.json"));
            zip.write(raw.getBytes(StandardCharsets.UTF_8));
            zip.closeEntry();
            for (String name : expected(raw)) {
                try (InputStream in = new FileInputStream(new File(directory(), name))) {
                    byte[] audio = wav(in);
                    if ((left -= audio.length) < 0) throw new IOException();
                    zip.putNextEntry(new ZipEntry(name));
                    zip.write(audio);
                    zip.closeEntry();
                }
            }
            zip.putNextEntry(new ZipEntry("complete"));
            zip.closeEntry();
        }
    }

    private synchronized void discard() {
        for (File f : incoming.values()) f.delete();
        incoming.clear();
    }
    @PluginMethod public void cancelRestore(PluginCall call) { discard(); call.resolve(); }
    @Override protected void handleOnDestroy() { discard(); }

    // Never pass entry paths to the filesystem. Targets are validated names from the manifest.
    private synchronized String read(InputStream in) throws Exception {
        discard();
        int left = MAX_AUDIO;
        try (ZipInputStream zip = new ZipInputStream(new BufferedInputStream(in))) {
            ZipEntry first = zip.getNextEntry();
            if (first == null || !"progress.json".equals(first.getName())) throw new IOException();
            String raw = new String(bounded(zip, LIMIT), StandardCharsets.UTF_8);
            Set<String> missing = expected(raw);
            for (ZipEntry e; (e = zip.getNextEntry()) != null;) {
                String name = e.getName();
                if ("complete".equals(name) && missing.isEmpty() && zip.read() == -1 && zip.getNextEntry() == null) return raw;
                if (!missing.remove(name)) throw new IOException();
                byte[] bytes = wav(zip);
                if ((left -= bytes.length) < 0) throw new IOException();
                File tmp = File.createTempFile("echo-restore-", ".tmp", getContext().getCacheDir());
                incoming.put(name, tmp);
                try (FileOutputStream stream = new FileOutputStream(tmp)) { stream.write(bytes); }
            }
            throw new IOException();
        } catch (Exception e) { discard(); throw e; }
    }

    @PluginMethod public synchronized void applyAudio(PluginCall call) {
        // New IDs prevent overwriting any file referenced by the previous snapshot.
        JSObject ids = new JSObject();
        List<File> added = new ArrayList<>();
        try {
            File dir = directory();
            if (!dir.isDirectory() && !dir.mkdirs()) throw new IOException();
            for (Map.Entry<String, File> item : incoming.entrySet()) {
                String id = "r" + UUID.randomUUID().toString().replace("-", "");
                File dest = new File(dir, id + ".wav");
                if (dest.exists() || !item.getValue().renameTo(dest)) throw new IOException();
                added.add(dest);
                ids.put(item.getKey().replace(".wav", ""), id);
            }
            call.resolve(ids);
        } catch (Exception e) {
            for (File f : added) f.delete();
            call.reject("录音恢复失败，已保留原记录");
        } finally { discard(); }
    }
    @PluginMethod public synchronized void clearAudio(PluginCall call) {
        File[] files = directory().listFiles();
        if (files != null) for (File f : files) {
            if (f.getName().matches("r[a-z0-9]{1,64}[.]wav") && !f.delete()) {
                call.reject("部分录音未能删除"); return;
            }
        }
        discard();
        call.resolve();
    }
}
