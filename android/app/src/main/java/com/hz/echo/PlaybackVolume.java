package com.hz.echo;

/** Playback-only soft knee. Never modify model caches, input PCM or saved WAVs. */
final class PlaybackVolume {
    static float[] apply(float[] raw, int percent) {
        if (percent == 100) return raw;
        float gain = Math.max(0, Math.min(percent, 200)) / 100f;
        float[] out = new float[raw.length];
        for (int i = 0; i < raw.length; i++) {
            float x = raw[i] * gain;
            float m = Math.abs(x);
            out[i] = gain <= 1 || m <= .75f ? x : Math.copySign(1f - .0625f / (m - .5f), x);
        }
        return out;
    }
}
