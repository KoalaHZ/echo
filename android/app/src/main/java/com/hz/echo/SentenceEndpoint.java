package com.hz.echo;

/** One detector per take. Each observation covers 30 ms of microphone input. */
final class SentenceEndpoint {
    private final int maxSeconds, words;
    private final double[] initial = new double[8];
    private final double[] recent = new double[10];
    private int frames, loud, quiet, first, interruption;
    private final double[] tailStart = new double[12];
    private double floor, sustainedPeak, tailCeiling;

    SentenceEndpoint(int maxSeconds, int words) {
        this.maxSeconds = maxSeconds;
        this.words = words;
    }

    boolean speaking() { return first > 0; }
    int quietFrames() { return quiet; }
    int speechFrames() { return speaking() ? frames - first + 1 : 0; }

    // Include steady ambient levels above the start threshold. Do not learn a
    // loud first syllable as room noise. Revisit the buffered onset below.
    private void calibrate() {
        double[] sorted = initial.clone();
        java.util.Arrays.sort(sorted);
        double low = sorted[1], high = sorted[6];
        if (low < .012) floor = low;
        else if (low < .04 && high < low * 1.5 && sorted[0] > low * .6) floor = low;
    }

    boolean accept(double rms) {
        frames++;
        recent[(frames-1)%recent.length] = rms;
        if (frames >= 3) {
            // Ignore isolated peaks when measuring the relative drop after speech.
            double sustained = Math.min(rms,Math.min(recent[(frames-2)%recent.length],recent[(frames-3)%recent.length]));
            sustainedPeak = Math.max(sustainedPeak, sustained);
        }
        if (!speaking()) {
            if (frames <= initial.length) {
                initial[frames-1] = rms;
                if (frames < initial.length) return false;
                calibrate();
                for (int i=0; i<initial.length && !speaking(); i++) detectStart(initial[i],i+1);
            } else detectStart(rms,frames);
            return !speaking() && frames > 7000 / 30;
        }

        if (quiet < tailStart.length) tailStart[quiet] = rms;
        if (rms < Math.max(.007, floor * 2) || rms < tailCeiling) {
            quiet++;
            interruption = 0;
        } else if (steadyDrop()) {
            // Some microphones open with digital silence or raise their gain at
            // the end. Count the stable, much quieter tail from its first frame.
            if (quiet < recent.length) {
                for (int i=0;i<recent.length;i++) tailStart[i] = recent[(frames+i)%recent.length];
            }
            quiet = Math.max(quiet+1,recent.length);
            interruption = 0;
        } else if (quiet >= 8 && ++interruption == 1) {
            // Defer the decision one frame so a click cannot restart the timer.
            quiet++;
            return false;
        } else {
            tailCeiling = 0;
            quiet = 0;
            interruption = 0;
        }
        return quiet >= silenceFrames(maxSeconds,words,speechFrames()-quiet);
    }

    private void detectStart(double rms,int at) {
        loud = rms > Math.max(.012,floor * 2.4) ? loud+1 : 0;
        if (loud == 3) first = at-2;
    }

    private boolean steadyDrop() {
        if (speechFrames() < recent.length+3) return false;
        double lo = Double.MAX_VALUE, hi = 0;
        for (double value : recent) {
            lo = Math.min(lo,value);
            hi = Math.max(hi,value);
        }
        if (hi >= Math.min(.045,sustainedPeak * .45) || hi >= lo * 1.8) return false;
        tailCeiling = hi * 1.15;
        return true;
    }

    // The stop gate is intentionally tolerant. Before trimming a completed
    // pause, check for quieter consonants above its actual ambient level.
    int trimFrames() {
        int keep = 4;
        if (quiet >= 22) {
            double[] sorted = recent.clone();
            java.util.Arrays.sort(sorted);
            double background = Math.max(.004,sorted[5]*1.2);
            for (int i=0;i<tailStart.length;i++)
                if (tailStart[i] > background) keep = i+1+6;
        }
        return Math.max(0,quiet-keep);
    }

    static int silenceFrames(int maxSeconds, int words, int speechFrames) {
        if (maxSeconds >= 30) return 3600 / 30;
        // Keep the original grace period if the speaker may have paused mid-sentence.
        // Estimate the earliest plausible finish without counting the trailing silence.
        if (words <= 0 || speechFrames < Math.max(8, words * 5L)) return 1800 / 30;
        if (words <= 6) return 660 / 30;
        if (words <= 12) return 900 / 30;
        return 1200 / 30;
    }
}
