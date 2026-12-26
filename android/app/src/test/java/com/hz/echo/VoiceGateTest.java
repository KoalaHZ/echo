package com.hz.echo;

import org.junit.Test;
import static org.junit.Assert.*;

public class VoiceGateTest {
    private static void run(SentenceEndpoint gate, int frames, double level) {
        for (int i=0; i<frames; i++) {
            assertFalse("stopped at frame "+i,gate.accept(level*(1+0.08*Math.sin(i))));
        }
    }
    private static int tail(SentenceEndpoint gate, double noise) {
        for (int i=1;i<=150;i++) {
            if (gate.accept(noise*(1+0.08*Math.sin(i)))) return i*30;
        }
        return -1;
    }

    @Test public void roomNoiseDoesNotKeepTheMicOpen() {
        for (double noise:new double[]{.002,.009,.012,.013,.018,.023,.031}) {
            SentenceEndpoint gate=new SentenceEndpoint(20,4);
            run(gate,16,noise);
            assertFalse(gate.speaking());
            run(gate,40,.105);
            assertTrue(gate.speaking());
            assertEquals(660,tail(gate,noise));
            assertEquals(22,gate.quietFrames());
        }
    }

    @Test public void quickOnsetDoesNotSetTheNoiseFloor() {
        SentenceEndpoint gate=new SentenceEndpoint(20,6);
        run(gate,40,.09);
        assertTrue(gate.speaking());
        assertEquals(660,tail(gate,.019));
    }

    @Test public void automaticGainAfterQuietStartAndOneClick() {
        SentenceEndpoint gate=new SentenceEndpoint(20,4);
        run(gate,12,0);
        run(gate,40,.086);
        run(gate,15,.016);
        run(gate,1,.11);
        assertEquals(180,tail(gate,.016));
    }

    @Test public void preservePausesAndResumeSoftSpeech() {
        SentenceEndpoint gate=new SentenceEndpoint(20,9);
        run(gate,10,.002);
        run(gate,15,.095);
        run(gate,42,.002);
        for(int i=0;i<36;i++) assertFalse(gate.accept(i%3==0?.032:.012));
        assertEquals(900,tail(gate,.002));
    }

    @Test public void respectSlowerModes() {
        for(int mode:new int[]{20,60}){
            SentenceEndpoint gate=new SentenceEndpoint(mode,0);
            run(gate,10,.014);
            run(gate,60,.09);
            assertEquals(mode==20?1800:3600,tail(gate,.014));
        }
    }

    @Test public void noSpeechTimesOutWithoutStarting() {
        SentenceEndpoint gate=new SentenceEndpoint(20,4);
        run(gate,233,.015);
        assertTrue(gate.accept(.015));
        assertFalse(gate.speaking());
    }


    @Test public void keepSoftEndingButTrimTheWait() {
        SentenceEndpoint gate=new SentenceEndpoint(20,4);
        run(gate,12,.018);
        run(gate,40,.105);
        run(gate,7,.026);
        assertEquals(450,tail(gate,.018));
        assertTrue(gate.trimFrames() <= 15);
        assertTrue(gate.trimFrames() > 0);
    }

    @Test public void firstSyllableRisingDuringCalibrationIsSpeech() {
        SentenceEndpoint gate=new SentenceEndpoint(20,4);
        for(double rms:new double[]{.013,.037,.056,.061,.065,.060,.053,.059})
            assertFalse(gate.accept(rms));
        assertTrue(gate.speaking());
        run(gate,32,.065);
        assertEquals(660,tail(gate,.013));
    }
}
