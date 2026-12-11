import { useEffect, useMemo, useRef, useState } from "react";
import type { Tab } from "../App";
import { Icon } from "../Icon";
import { scoreAttempt, wordKey, type Score } from "../lib/score";
import {
  cancelListening,
  lastRoute,
  listen,
  ListenError,
  listenMode,
  playMyRecording,
  prefetch,
  speak,
  stopListening,
  stopSpeaking,
} from "../lib/speech";
import {
  gradeValue,
  MISTAKES_TEXT_ID,
  WORDS_TEXT_ID,
  noteFinished,
  noteMistake,
  sentencesOf,
  today,
  type Data,
  type useData,
} from "../lib/store";
import { words } from "../lib/text";
import { annotate } from "../lib/prosody";
import { wordKey as keyOf } from "../lib/score";
import { preloadDict } from "../lib/dict";
import WordSheet from "../WordSheet";
import ReadAll from "../ReadAll";
import { onBack, pending } from "../lib/back";
import { openBank } from "../lib/bankActions";

type Store = ReturnType<typeof useData>;
type Phase = "idle" | "listening" | "processing" | "result" | "error";
type Speed = "normal" | "slow" | "fast";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export default function Practice({ store, go }: { store: Store; go: (t: Tab) => void }) {
  const { data, update } = store;
  const { settings } = data;
  const text = data.texts.find((t) => t.id === data.currentId) ?? data.texts[0];
  const sentences = useMemo(() => sentencesOf(text, settings.splitLong), [text?.body, text?.items, settings.splitLong]);
  const pos = Math.min(text?.pos ?? 0, Math.max(0, sentences.length - 1));
  const sentence = sentences[pos] ?? "";
  const item = text?.items?.[pos];
  const isLast = pos >= sentences.length - 1;
  const [loadingBatch, setLoadingBatch] = useState(false);

  const [phase, setPhase] = useState<Phase>("idle");
  const [partial, setPartial] = useState("");
  const [level, setLevel] = useState(0);
  const [score, setScore] = useState<Score | null>(null);
  const [error, setError] = useState("");
  const [typed, setTyped] = useState("");
  const [playing, setPlaying] = useState<Speed | null>(null);
  const [notice, setNotice] = useState("");
  const [hasRecording, setHasRecording] = useState(false);
  const [sheet, setSheet] = useState<{ text: string; heard?: string } | null>(null);
  const [replaying, setReplaying] = useState<"me" | null>(null);
  /** Auto shadowing (play → record → next) or whole-text playback, while running. */
  const [run, setRun] = useState<"auto" | "all" | null>(null);
  const [readAll, setReadAll] = useState(false);
  const [showFocus, setShowFocus] = useState(true);
  const mode = listenMode();
  const first = useRef(true);
  /** Bumped to cancel whatever auto or whole-text run is in progress. */
  const runId = useRef(0);
  /** Set when the next sentence change comes from a run, so autoplay must stay quiet. */
  const quietNav = useRef(false);
  const autoOn = useRef(false);

  useEffect(() => preloadDict(), []);
  // Opened from "weekly recording" on the texts screen: go straight to whole-text reading.
  useEffect(() => {
    if (pending.readAll) {
      pending.readAll = false;
      setReadAll(true);
    }
  }, []);
  // Android back closes the word sheet first.
  useEffect(() => (sheet ? onBack(() => setSheet(null)) : undefined), [sheet]);
  useEffect(() => () => {
    runId.current++;
  }, []);

  // Prepare this sentence and the next one with the built-in voice, so playback starts at once.
  useEffect(() => {
    if (!sentence) return;
    prefetch(sentence, settings.accent, settings.rate);
    const next = sentences[pos + 1];
    if (next) prefetch(next, settings.accent, settings.rate);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sentence, settings.accent, settings.rate, settings.engine]);

  // New sentence: clear the last result; read it aloud, or carry on with auto shadowing.
  useEffect(() => {
    setHasRecording(false);
    setSheet(null);
    setPhase("idle");
    setScore(null);
    setPartial("");
    setError("");
    setTyped("");
    setNotice("");
    if (first.current) {
      first.current = false;
      return;
    }
    if (quietNav.current) {
      quietNav.current = false;
      if (autoOn.current) autoCycle(++runId.current);
      return;
    }
    if (settings.autoPlay && sentence) play("normal");
    return () => {
      stopSpeaking();
      cancelListening();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sentence, text?.id]);

  // Leaving the text stops any run.
  useEffect(() => stopRun, [text?.id]);

  /** Speak, and explain on screen when the phone cannot (instead of failing silently). */
  async function say(t: string, rate: number) {
    try {
      const used = await speak(t, settings.accent, rate);
      if (used && used !== settings.accent && !used.startsWith("en-" + settings.accent.slice(3)))
        setNotice(`手机没有${settings.accent === "en-GB" ? "英音" : "美音"}朗读语音，已改用 ${used}。`);
    } catch (e) {
      setNotice(e instanceof Error ? e.message : String(e));
    }
  }

  const rateFor = (s: Speed) =>
    s === "slow" ? Math.max(0.5, settings.rate * 0.7) : s === "fast" ? Math.min(1.6, settings.rate * 1.15) : settings.rate;

  async function play(kind: Speed) {
    if (phase === "listening") return;
    setNotice("");
    setPlaying(kind);
    await say(sentence, rateFor(kind));
    setPlaying(null);
  }

  async function nextBatch() {
    if (!text?.bank || loadingBatch) return;
    setLoadingBatch(true);
    try {
      await openBank(data, update, text.bank.topic, text.bank.level, text.title, true);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setPhase("error");
    } finally {
      setLoadingBatch(false);
    }
  }

  function goTo(i: number, quiet = false) {
    if (!text || i < 0 || i >= sentences.length) return;
    if (!quiet) stopRun();
    stopSpeaking();
    cancelListening();
    if (quiet && i !== pos) quietNav.current = true;
    update((d) => ({ ...d, texts: d.texts.map((t) => (t.id === text.id ? { ...t, pos: i } : t)) }));
  }

  function stopRun() {
    runId.current++;
    autoOn.current = false;
    setRun(null);
  }

  function finish(heard: string): Score {
    const s = scoreAttempt(sentence, heard);
    setScore(s);
    setPhase("result");
    const textId = text!.id;
    const at = pos;
    const last = at >= sentences.length - 1;
    const it = item ?? { en: sentence };
    update((d) => {
      const wordsMap = { ...d.words };
      for (const w of s.words) {
        if (w.status === "plain") continue;
        const key = wordKey(w.text);
        if (!key) continue;
        const prev = wordsMap[key] ?? { word: w.text.replace(/^[^\w']+|[^\w']+$/g, ""), miss: 0, seen: 0, last: 0 };
        const missed = w.status === "missed" || w.status === "close";
        wordsMap[key] = { ...prev, seen: prev.seen + 1, miss: prev.miss + (missed ? 1 : 0), last: missed ? Date.now() : prev.last };
      }
      const day = today();
      const ds = d.days[day] ?? { attempts: 0, accuracySum: 0 };
      let next: Data = {
        ...d,
        words: wordsMap,
        days: { ...d.days, [day]: { attempts: ds.attempts + 1, accuracySum: ds.accuracySum + s.accuracy } },
        texts: d.texts.map((t) => {
          if (t.id !== textId) return t;
          let u = gradeValue(s.grade) > gradeValue(t.best[at]) ? { ...t, best: { ...t.best, [at]: s.grade } } : t;
          // Schedule reviews once the text has really been worked through (all but one sentence scored).
          const scored = Object.keys(u.best).filter((k) => Number(k) < sentences.length).length;
          if (last && t.builtin && scored >= sentences.length - 1) u = noteFinished(u);
          return u;
        }),
      };
      if (textId !== WORDS_TEXT_ID) next = noteMistake(next, it, s.band, textId === MISTAKES_TEXT_ID ? "错句本" : text!.title);
      return next;
    });
    return s;
  }

  /** Record one attempt and score it. Resolves with null when cancelled or failed. */
  async function record(): Promise<Score | null> {
    await stopSpeaking();
    setPlaying(null);
    setScore(null);
    setPartial("");
    setError("");
    setLevel(0);
    setPhase("listening");
    try {
      const heard = await listen(
        settings.accent,
        settings.preferOffline,
        {
          onPartial: setPartial,
          onLevel: setLevel,
          onState: (s) => s === "processing" && setPhase("processing"),
        },
        sentence,
      );
      const s = finish(heard);
      setHasRecording(lastRoute?.route === "builtin");
      if (lastRoute && lastRoute.lang !== settings.accent)
        setNotice(`这台手机不能用${settings.accent === "en-GB" ? "英音" : "美音"}识别，已自动改用美音识别。`);
      return s;
    } catch (e) {
      if (e instanceof ListenError && e.code === "CANCELLED") {
        setPhase("idle");
        return null;
      }
      setError(e instanceof Error ? e.message : String(e));
      setPhase("error");
      return null;
    }
  }

  async function mic() {
    if (phase === "listening") {
      setPhase("processing");
      await stopListening();
      return;
    }
    if (mode === "typed") return;
    if (run) stopRun();
    await record();
  }

  /** Auto shadowing for the current sentence: listen, repeat, score; move on at 4 or after 3 tries. */
  async function autoCycle(id: number) {
    let tries = 0;
    while (runId.current === id) {
      setPlaying("normal");
      await say(sentence, settings.rate);
      setPlaying(null);
      if (runId.current !== id) return;
      await sleep(250);
      if (runId.current !== id) return;
      const s = await record();
      if (runId.current !== id) return;
      if (!s) {
        stopRun();
        return;
      }
      tries++;
      if (s.band >= 4 || tries >= 3) {
        await sleep(s.band >= 4 ? 1100 : 1600);
        if (runId.current !== id) return;
        if (isLast) {
          stopRun();
          setNotice("这篇跟读完了。可以点「整篇连读」把全文连起来读一遍。");
          return;
        }
        goTo(pos + 1, true);
        return;
      }
      await sleep(900);
    }
  }

  function toggleAuto() {
    if (run === "auto") {
      stopRun();
      stopSpeaking();
      cancelListening();
      return;
    }
    stopRun();
    if (mode === "typed") {
      setNotice("电脑预览不能自动跟读，请在手机上用。");
      return;
    }
    autoOn.current = true;
    setRun("auto");
    autoCycle(++runId.current);
  }

  /** Play the whole text from the current sentence, then come back to where it started. */
  async function playAll() {
    if (run === "all") {
      stopRun();
      stopSpeaking();
      return;
    }
    stopRun();
    if (phase === "listening") await cancelListening();
    const id = ++runId.current;
    setRun("all");
    const start = pos;
    for (let i = start; i < sentences.length; i++) {
      if (runId.current !== id) return;
      if (i !== pos) {
        goTo(i, true);
        await sleep(60);
      }
      if (sentences[i + 1]) prefetch(sentences[i + 1], settings.accent, settings.rate);
      setPlaying("normal");
      await say(sentences[i], settings.rate);
      setPlaying(null);
      if (runId.current !== id) return;
      await sleep(/[.!?]["”]?$/.test(sentences[i]) ? 550 : 250);
    }
    if (runId.current !== id) return;
    setRun(null);
    goTo(start, true);
  }

  if (!text || !sentences.length)
    return (
      <div className="empty">
        <p>{text?.id === MISTAKES_TEXT_ID ? "错句本是空的，继续保持！" : "还没有可练习的文本。"}</p>
        <button className="btn primary" onClick={() => go("texts")}>
          {text?.id === MISTAKES_TEXT_ID ? "选一篇文本" : "添加文本"}
        </button>
      </div>
    );

  const tokens = words(sentence);
  const display = score?.words ?? tokens.map((t) => ({ text: t, status: "plain" as const, heard: undefined }));
  const marks = settings.marks ? annotate(tokens) : null;
  const chunkSet = new Set(item?.chunks ?? []);
  const best = text.best[pos];
  const done = Object.keys(text.best).filter((k) => Number(k) < sentences.length).length;
  const totalWords = sentences.reduce((a, s) => a + words(s).length, 0);
  const canReadAll = totalWords <= 220 && !text.bank && text.id !== MISTAKES_TEXT_ID;
  const sounds = text.track === "sounds";

  return (
    <div className={`practice${phase === "listening" ? " listening" : ""}`}>
      <header className="ph">
        <button className="title-btn" onClick={() => go("texts")}>
          <span className="title">{text.title}</span>
          <span className="sub">
            {text.bank ? `第 ${text.bank.batch} 组 · ` : ""}第 {pos + 1} / {sentences.length} 句 · 已练 {done} 句
          </span>
        </button>
        <span className="accent-chip">{settings.accent === "en-US" ? "美音" : "英音"}</span>
      </header>
      {text.focus && (
        <button className={`focus-tip${showFocus ? "" : " folded"}`} onClick={() => setShowFocus(!showFocus)}>
          <b>要点</b> {showFocus ? text.focus : "点开看本篇练习要点"}
        </button>
      )}
      <div className="progress">
        {sentences.map((_, i) => (
          <button
            key={i}
            className={`dot band-${text.best[i] ? text.best[i][0] : "x"}${i === pos ? " cur" : ""}`}
            onClick={() => goTo(i)}
            aria-label={`第 ${i + 1} 句`}
          />
        ))}
      </div>

      <section className="card sentence-card">
        <p className={`sentence${display.length > 22 ? " xlong" : display.length > 14 ? " long" : ""}${marks ? " marked" : ""}`}>
          {display.map((w, i) => {
            const m = marks?.[i];
            const cls = [
              "w",
              w.status,
              chunkSet.has(i) ? (sounds ? "target" : "chunk") : "",
              chunkSet.has(i) && chunkSet.has(i + 1) && !m?.pause ? "chunk-join" : "",
              m?.weak && w.status === "plain" ? "weak" : "",
              m?.focus ? "stress" : "",
            ]
              .filter(Boolean)
              .join(" ");
            return (
              <span key={i} className="wwrap">
                <button
                  className={cls}
                  onClick={() => {
                    if (phase === "listening") return;
                    setSheet({ text: w.text, heard: w.heard });
                    say(w.text.replace(/^[^\w']+|[^\w']+$/g, ""), Math.max(0.5, settings.rate * 0.8));
                  }}
                  title={w.heard ? `听成了：${w.heard}` : undefined}
                >
                  {w.text}
                  {w.heard && <small>{w.heard}</small>}
                </button>
                {m?.link && <i className="link">‿</i>}
                {m?.pause && <i className="pause">|</i>}
              </span>
            );
          })}
        </p>
        {settings.showZh && item?.zh && (
          <p className="zh">
            {item.zh}
            {item.word && (
              <button className="kw" onClick={() => say(item.word!, Math.max(0.5, settings.rate * 0.8))}>
                {item.word}
              </button>
            )}
          </p>
        )}
        <div className="listen-row">
          <button className={`btn ghost${playing === "normal" && !run ? " active" : ""}`} onClick={() => play("normal")}>
            <Icon name="play" size={18} /> 听原句
          </button>
          <button className={`btn ghost${playing === "slow" ? " active" : ""}`} onClick={() => play("slow")}>
            <Icon name="turtle" size={18} /> 慢速
          </button>
          <button className={`btn ghost small${playing === "fast" ? " active" : ""}`} onClick={() => play("fast")} aria-label="稍快">
            <Icon name="fast" size={16} /> 稍快
          </button>
          {best && <span className={`best band-${best[0]}`}>最佳 {best}</span>}
        </div>
        {text.credit && <p className="credit">{text.credit}</p>}
      </section>

      <div className="tools">
        <button className={`chip${run === "all" ? " on" : ""}`} onClick={playAll}>
          <Icon name={run === "all" ? "stop" : "headphones"} size={16} /> {run === "all" ? "停止" : "整篇连播"}
        </button>
        <button className={`chip${run === "auto" ? " on" : ""}`} onClick={toggleAuto}>
          <Icon name={run === "auto" ? "stop" : "auto"} size={16} /> {run === "auto" ? "停止自动" : "自动跟读"}
        </button>
        {canReadAll && (
          <button
            className="chip"
            onClick={() => {
              stopRun();
              stopSpeaking();
              setReadAll(true);
            }}
          >
            <Icon name="record" size={16} /> 整篇连读
          </button>
        )}
      </div>

      <section className="feedback">
        {phase === "result" && score && (
          <div className="result">
            <div className={`grade band-${score.band}`}>
              <strong>{score.grade}</strong>
              <span>{score.verdict}</span>
            </div>
            <div className="heard">
              {hasRecording && (
                <div className="compare">
                  <button className={`btn ghost${playing === "normal" ? " active" : ""}`} onClick={() => play("normal")}>
                    <Icon name="play" size={16} /> 原句
                  </button>
                  <button
                    className={`btn ghost${replaying ? " active" : ""}`}
                    onClick={async () => {
                      setReplaying("me");
                      try {
                        await playMyRecording();
                      } catch (e) {
                        setNotice(e instanceof Error ? e.message : String(e));
                      }
                      setReplaying(null);
                    }}
                  >
                    <Icon name="speaker" size={16} /> 我的录音
                  </button>
                </div>
              )}
              <span className="label">识别到</span>
              <p>{score.heard || "（没有听到内容）"}</p>
              {score.extra.length > 0 && <p className="extra">多说了：{score.extra.join(", ")}</p>}
              {score.band < 3 && text.id !== MISTAKES_TEXT_ID && <p className="extra">已放进错句本，明天提醒你复习。</p>}
            </div>
          </div>
        )}
        {(phase === "listening" || phase === "processing") && (
          <p className="partial">{partial || (phase === "processing" ? "正在识别…" : "请开始说…")}</p>
        )}
        {phase === "error" && <p className="error">{error}</p>}
        {notice && <p className="notice">{notice}</p>}
        {phase === "idle" && mode !== "typed" && !run && (
          <p className="hint">
            先听，再点麦克风跟读。{marks ? "粗体是重读词，浅色词轻读，‿ 连读，| 停顿。" : ""}
            {chunkSet.size ? (sounds ? "高亮的是本课要练的音。" : "高亮的是要整块记住的语块。") : ""}
          </p>
        )}
        {run === "auto" && phase === "idle" && <p className="hint">自动跟读中：听一遍 → 跟读 → 4 分以上自动下一句。</p>}
      </section>

      {mode === "typed" ? (
        <form
          className="typed"
          onSubmit={(e) => {
            e.preventDefault();
            finish(typed);
          }}
        >
          <input value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="电脑预览：输入你读出的句子" />
          <button className="btn primary">评分</button>
        </form>
      ) : null}
      <div className="dock">
        <div className="mic-row">
          <button className="round" onClick={() => goTo(pos - 1)} disabled={pos === 0} aria-label="上一句">
            <Icon name="prev" />
          </button>
          <button
            className={`mic ${phase}`}
            onClick={mic}
            disabled={phase === "processing" || mode === "typed"}
            style={{ ["--lvl" as string]: level.toFixed(2) }}
            aria-label={phase === "listening" ? "说完了" : "开始跟读"}
          >
            <Icon name={phase === "listening" ? "stop" : phase === "result" || phase === "error" ? "redo" : "mic"} size={34} />
          </button>
          <button
            className={`round${phase === "result" && score && score.band >= 4 ? " go" : ""}`}
            onClick={() => (isLast && text.bank ? nextBatch() : goTo(pos + 1))}
            disabled={(isLast && !text.bank) || loadingBatch}
            aria-label={isLast && text.bank ? "下一组" : "下一句"}
          >
            <Icon name="next" />
          </button>
        </div>
        <p className="mic-caption">
          {phase === "listening"
            ? "说完会自动停止，也可以点一下结束"
            : isLast && text.bank && phase === "result"
              ? "这组练完了，点右边箭头换下一组 10 句"
              : phase === "result" || phase === "error"
                ? "再练一次"
                : mode === "typed"
                  ? ""
                  : "点击跟读"}
        </p>
      </div>
      {sheet && (
        <WordSheet
          text={sheet.text}
          heard={sheet.heard}
          starred={!!data.words[keyOf(sheet.text)]?.star}
          onSpeak={(w, slow) => say(w, Math.max(0.5, settings.rate * (slow ? 0.6 : 0.85)))}
          onStar={() => {
            const key = keyOf(sheet.text);
            if (!key) return;
            update((d) => {
              const prev = d.words[key] ?? { word: sheet.text.replace(/^[^\w']+|[^\w']+$/g, ""), miss: 0, seen: 0, last: 0 };
              return { ...d, words: { ...d.words, [key]: { ...prev, star: !prev.star, last: Date.now() } } };
            });
          }}
          onClose={() => setSheet(null)}
        />
      )}
      {readAll && <ReadAll store={store} text={text} sentences={sentences} onClose={() => setReadAll(false)} />}
    </div>
  );
}
