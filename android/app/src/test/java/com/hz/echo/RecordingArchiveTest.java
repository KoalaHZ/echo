package com.hz.echo;

import org.junit.*;
import org.junit.rules.TemporaryFolder;
import java.io.*;
import java.nio.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.util.*;
import java.util.zip.*;
import static org.junit.Assert.*;

public class RecordingArchiveTest {
    @Rule public TemporaryFolder folder = new TemporaryFolder();
    private File dir, cache;
    private RecordingArchive archive;
    private String progress = "{\"app\":\"echo\",\"version\":1,\"data\":{\"days\":{\"2026-12-15\":{\"attempts\":7}},"
            + "\"readings\":[{\"id\":\"ra1\",\"title\":\"跟读练习\",\"saved\":true},{\"id\":\"rb2\",\"saved\":false}]}}";

    @Before public void setup() throws Exception {
        dir = folder.newFolder("recordings");
        cache = folder.newFolder("cache");
        archive = new RecordingArchive(dir, cache);
        Files.write(new File(dir,"ra1.wav").toPath(), wave(123));
    }

    private byte[] wave(int value) {
        return ByteBuffer.allocate(46).order(ByteOrder.LITTLE_ENDIAN)
            .putInt(0x46464952).putInt(38).putInt(0x45564157).putInt(0x20746d66).putInt(16)
            .putShort((short)1).putShort((short)1).putInt(16000).putInt(32000).putShort((short)2)
            .putShort((short)16).putInt(0x61746164).putInt(2).putShort((short)value).array();
    }

    private ByteArrayInputStream export(String raw) throws Exception {
        ByteArrayOutputStream bytes = new ByteArrayOutputStream();
        archive.write(bytes, raw);
        return new ByteArrayInputStream(bytes.toByteArray());
    }

    @Test public void restorePreservesProgressAndAudioWithoutOverwritingExistingRecording() throws Exception {
        InputStream backup = export(progress);
        File original = new File(dir, "ra1.wav");
        Files.write(original.toPath(), wave(456));
        assertEquals(progress, archive.read(backup));
        assertEquals(1, dir.list().length);
        Map<String,String> remap = archive.applyAudio();
        assertEquals(Collections.singleton("ra1"), remap.keySet());
        assertTrue(remap.get("ra1").matches("r[a-z0-9]{32}"));
        assertArrayEquals(wave(123), Files.readAllBytes(new File(dir, remap.get("ra1")+".wav").toPath()));
        assertArrayEquals(wave(456), Files.readAllBytes(original.toPath()));
        assertEquals(0,cache.list().length);
    }

    @Test public void progressOnlyNeedsNoAudio() throws Exception {
        String raw = progress.replace("true","false");
        assertEquals(raw,archive.read(export(raw)));
        assertTrue(archive.applyAudio().isEmpty());
        assertEquals(1,dir.list().length);
    }

    @Test public void cancellationDiscardsStagedAudio() throws Exception {
        archive.read(export(progress));
        assertEquals(1,cache.list().length);
        archive.discard();
        assertEquals(0,cache.list().length);
        assertTrue(archive.applyAudio().isEmpty());
        assertEquals(1,dir.list().length);
    }

    @Test public void missingAudioDoesNotProduceAValidBackup() {
        assertThrows(IOException.class, () -> export(progress.replace("false","true")));
    }

    @Test public void incompleteArchiveCannotBeApplied() throws Exception {
        ByteArrayOutputStream bytes = new ByteArrayOutputStream();
        try (ZipOutputStream zip = new ZipOutputStream(bytes)) {
            zip.putNextEntry(new ZipEntry("progress.json"));
            zip.write(progress.getBytes(StandardCharsets.UTF_8));
            zip.putNextEntry(new ZipEntry("ra1.wav"));
            zip.write(wave(123));
        }
        assertThrows(IOException.class, () -> archive.read(new ByteArrayInputStream(bytes.toByteArray())));
        assertEquals(0,cache.list().length);
        assertTrue(archive.applyAudio().isEmpty());
        assertEquals(1,dir.list().length);
    }

    @Test public void corruptWaveIsRejected() throws Exception {
        byte[] wrongRate = wave(123);
        wrongRate[28] = 1;
        Files.write(new File(dir,"ra1.wav").toPath(), wrongRate);
        assertThrows(IOException.class, () -> export(progress));
    }

    @Test public void missingStagingFileCannotReplaceRecordings() throws Exception {
        archive.read(export(progress));
        Files.delete(cache.listFiles()[0].toPath());
        assertThrows(IOException.class, () -> archive.applyAudio());
        assertEquals(1,dir.list().length);
        assertArrayEquals(wave(123), Files.readAllBytes(new File(dir,"ra1.wav").toPath()));
    }
}
