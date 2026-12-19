package com.hz.echo;

import org.junit.Test;
import static org.junit.Assert.assertEquals;

public class SentenceEndpointTest {
    private static int stopMs(int maxSeconds, int words, int spoken) {
        for (int silent = 1; silent <= 120; silent++) {
            int total = spoken + silent;
            if (silent >= SentenceEndpoint.silenceFrames(maxSeconds, words, total - silent))
                return silent * 30;
        }
        throw new AssertionError("never stopped");
    }

    @Test public void thatMakesSenseNow() {
        assertEquals(660, stopMs(20, 4, 39));
        assertEquals(660, stopMs(20, 4, 20));
        assertEquals(1800, stopMs(20, 4, 19));
    }
    @Test public void slowAndLongReading() {
        assertEquals(1800, stopMs(20, 1, 5));
        assertEquals(900, stopMs(20, 9, 55));
        assertEquals(1200, stopMs(20, 15, 100));
        assertEquals(1800, stopMs(20, 15, 50));
    }
    @Test public void otherModesAndOptOutKeepOriginalTiming() {
        assertEquals(1800, stopMs(20, 0, 39));
        assertEquals(3600, stopMs(30, 0, 200));
        assertEquals(3600, stopMs(60, 4, 200));
    }
}
