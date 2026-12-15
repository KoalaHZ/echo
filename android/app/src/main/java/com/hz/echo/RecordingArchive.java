package com.hz.echo;

import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.zip.*;
import org.json.*;

/** Stages imported WAVs separately until the user confirms the progress replacement. */
final class RecordingArchive {
    static final int LIMIT = 12 * 1024 * 1024;
    private final File recordings, cache;

    RecordingArchive(File recordings, File cache) {
        this.recordings = recordings;
        this.cache = cache;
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
            v.getInt(24) != 16000 || v.getInt(28) != 32000 || v.getShort(32) != 2 || v.getShort(34) != 16 ||
            v.getInt(36) != 0x61746164 || v.getInt(40) != b.length - 44) throw new IOException();
        return b;
    }

    void write(OutputStream out, String raw) throws Exception {
        int left = MAX_AUDIO;
        try (ZipOutputStream zip = new ZipOutputStream(new BufferedOutputStream(out))) {
            zip.putNextEntry(new ZipEntry("progress.json"));
            zip.write(raw.getBytes(StandardCharsets.UTF_8));
            zip.closeEntry();
            for (String name : expected(raw)) {
                try (InputStream in = new FileInputStream(new File(recordings, name))) {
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

    synchronized void discard() {
        for (File f : incoming.values()) f.delete();
        incoming.clear();
    }

    // Never pass entry paths to the filesystem. Targets are validated names from the manifest.
    synchronized String read(InputStream in) throws Exception {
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
                File tmp = File.createTempFile("echo-restore-", ".tmp", cache);
                incoming.put(name, tmp);
                try (FileOutputStream stream = new FileOutputStream(tmp)) { stream.write(bytes); }
            }
            throw new IOException();
        } catch (Exception e) { discard(); throw e; }
    }

    synchronized Map<String, String> applyAudio() throws IOException {
        // New IDs prevent overwriting any file referenced by the previous snapshot.
        Map<String, String> ids = new LinkedHashMap<>();
        List<File> added = new ArrayList<>();
        try {
            File dir = recordings;
            if (!dir.isDirectory() && !dir.mkdirs()) throw new IOException();
            for (Map.Entry<String, File> item : incoming.entrySet()) {
                String id = "r" + UUID.randomUUID().toString().replace("-", "");
                File dest = new File(dir, id + ".wav");
                if (dest.exists() || !item.getValue().renameTo(dest)) throw new IOException();
                added.add(dest);
                ids.put(item.getKey().replace(".wav", ""), id);
            }
            return ids;
        } catch (Exception e) {
            for (File f : added) f.delete();
            throw new IOException("录音恢复失败，已保留原记录", e);
        } finally { discard(); }
    }
}
