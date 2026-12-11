#!/usr/bin/env python3
"""
Pre-record every built-in sentence with Kokoro (natural model voices), US and UK.

  python3 scripts/render_voices.py sentences.json CACHE_DIR OUT_DIR KOKORO_DIR
  python3 scripts/render_voices.py --missing sentences.json CACHE_DIR   (prints how many clips are missing)

CACHE_DIR keeps rendered clips between builds (only new or changed sentences are rendered).
OUT_DIR (public/voice) receives the clips the app ships with, plus index.json listing them.
Clips are Ogg Opus, 24 kHz mono, about 32 kbps. Keys are made like src/lib/voicekey.ts.
"""
import json, os, shutil, sys, time

VOICES = {"us": (3, "lexicon-us-en.txt", "en-us"), "gb": (21, "lexicon-gb-en.txt", "en-gb-x-rp")}  # af_heart, bf_emma

_tts = {}


def _init(kdir):
    """Each worker process loads both voices once, single-threaded (processes scale better than threads)."""
    import sherpa_onnx

    for accent, (_, lexicon, lang) in VOICES.items():
        cfg = sherpa_onnx.OfflineTtsConfig(
            model=sherpa_onnx.OfflineTtsModelConfig(
                kokoro=sherpa_onnx.OfflineTtsKokoroModelConfig(
                    model=f"{kdir}/model.int8.onnx",
                    voices=f"{kdir}/voices.bin",
                    tokens=f"{kdir}/tokens.txt",
                    data_dir=f"{kdir}/espeak-ng-data",
                    lexicon=f"{kdir}/{lexicon}",
                    lang=lang,
                ),
                num_threads=1,
            ),
        )
        _tts[accent] = sherpa_onnx.OfflineTts(cfg)


def _render(job):
    accent, k, text, cache = job
    import soundfile as sf

    audio = _tts[accent].generate(text, sid=VOICES[accent][0], speed=1.0)
    if len(audio.samples) == 0 or audio.sample_rate <= 0:
        return f"{accent} FAILED: {text}"
    tmp = f"{cache}/{accent}/{k}.tmp.ogg"
    sf.write(tmp, audio.samples, audio.sample_rate, format="OGG", subtype="OPUS", compression_level=0.9)
    os.replace(tmp, f"{cache}/{accent}/{k}.ogg")
    return None


def fnv(data: bytes, seed: int) -> str:
    h = seed
    for b in data:
        h ^= b
        h = (h * 0x01000193) & 0xFFFFFFFF
    return f"{h:08x}"


def key(text: str) -> str:
    d = text.strip().encode("utf-8")
    return fnv(d, 0x811C9DC5) + fnv(d, 0x01000193)


def main():
    if sys.argv[1] == "--missing":
        wanted = {key(t) for t in json.load(open(sys.argv[2]))}
        print(sum(1 for a in VOICES for k in wanted if not os.path.exists(f"{sys.argv[3]}/{a}/{k}.ogg")))
        return
    sentences, cache, out, kdir = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4] if len(sys.argv) > 4 else ""
    texts = json.load(open(sentences))
    wanted = {key(t): t for t in texts}
    missing = {a: [k for k in wanted if not os.path.exists(f"{cache}/{a}/{k}.ogg")] for a in VOICES}
    total = sum(len(v) for v in missing.values())
    print(f"{len(wanted)} sentences, {total} clips to render")
    failed = []
    if total:
        from multiprocessing import Pool

        for accent in VOICES:
            os.makedirs(f"{cache}/{accent}", exist_ok=True)
        jobs = [(a, k, wanted[k], cache) for a in VOICES for k in missing[a]]
        workers = int(os.environ.get("RENDER_JOBS", os.cpu_count() or 2))
        start = time.time()
        with Pool(workers, initializer=_init, initargs=(kdir,)) as pool:
            for i, err in enumerate(pool.imap_unordered(_render, jobs, chunksize=4), 1):
                if err:
                    failed.append(err)
                    print(err, flush=True)
                if i % 100 == 0 or i == len(jobs):
                    print(f"  {i}/{len(jobs)}  {time.time() - start:.0f}s", flush=True)
    index = {}
    for accent in VOICES:
        os.makedirs(f"{out}/{accent}", exist_ok=True)
        have = sorted(k for k in wanted if os.path.exists(f"{cache}/{accent}/{k}.ogg"))
        for k in have:
            shutil.copyfile(f"{cache}/{accent}/{k}.ogg", f"{out}/{accent}/{k}.ogg")
        index[accent] = have
    json.dump(index, open(f"{out}/index.json", "w"), separators=(",", ":"))
    # Drop clips of sentences that no longer exist, so the cache does not grow forever.
    for accent in VOICES:
        for f in os.listdir(f"{cache}/{accent}") if os.path.isdir(f"{cache}/{accent}") else []:
            if f.endswith(".ogg") and f[:-4] not in wanted:
                os.remove(f"{cache}/{accent}/{f}")
    print("changed" if total else "unchanged", f"({len(failed)} failed, those fall back to the phone voice)")
    if os.environ.get("GITHUB_OUTPUT"):
        with open(os.environ["GITHUB_OUTPUT"], "a") as fh:
            fh.write(f"changed={'true' if total > len(failed) else 'false'}\n")


if __name__ == "__main__":
    main()
