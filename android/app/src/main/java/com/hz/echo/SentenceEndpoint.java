package com.hz.echo;

/** Called for each 30 ms frame after speech starts, with the pre-roll excluded. */
final class SentenceEndpoint {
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
