package com.hz.echo;
import static org.junit.Assert.*;
import org.junit.Test;

public class PlaybackVolumeTest {
    @Test public void independentGainLeavesTakeIntact() {
        float[] input = {-1f,-.1f,0f,.1f,1f};
        float[] copy = input.clone();
        assertSame(input, PlaybackVolume.apply(input,100));
        assertArrayEquals(new float[5],PlaybackVolume.apply(input,0),0f);
        assertEquals(.05f,PlaybackVolume.apply(input,50)[3],1e-6f);
        float[] louder=PlaybackVolume.apply(input,200);
        assertEquals(.2f,louder[3],1e-6f);
        assertTrue(louder[4]>.9f && louder[4]<1f);
        assertEquals(-louder[4],louder[0],1e-6f);
        assertArrayEquals(input,copy,0f);
    }
}
