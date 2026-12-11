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
import { gradeValue, sentencesOf, today, type useData } from "../lib/store";
import { words } from "../lib/text";
import { wordKey as keyOf } from "../lib/score";
import { preloadDict } from "../lib/dict";
import WordSheet from "../WordSheet";
import { openBank } from "../lib/bankActions";

type Store = ReturnType<typeof useData>;
type Phase = "idle" | "listening" | "processing" | "result" | "error";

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
  const [playing, setPlaying] = useState<"normal" | "slow" | null>(null);
  const [notice, setNotice] = useState("");
  const [hasRecording, setHasRecording] = useState(false);
  const [sheet, setSheet] = useState<{ text: string; heard?: string } | null>(null);
  const [replaying, setReplaying] = useState<"me" | null>(null);
  const mode = listenMode();
  const first = useRef(true);

  useEffect(() => preloadDict(), []);

  // Prepare this sentence and the next one with the built-in voice, so playback starts at once.
  useEffect(() => {
    if (!sentence) return;
    prefetch(sentence, settings.accent, settings.rate);
    const next = sentences[pos + 1];
    if (next) prefetch(next, settings.accent, settings.rate);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sentence, settings.accent, settings.rate, settings.engine]);

  // New sentence: clear the last result and, if enabled, read it aloud.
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
    if (settings.autoPlay && sentence) play("normal");
    return () => {
      stopSpeaking();
      cancelListening();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sentence, text?.id]);

  /** Speak, and explain on screen when the phone cannot (instead of failing silently). */
  async function say(text: string, rate: number) {
    try {
      const used = await speak(text, settings.accent, rate);
      if (used && used !== settings.accent && !used.startsWith("en-" + settings.accent.slice(3)))
        setNotice(`手机没有${settings.accent === "en-GB" ? "英音" : "美音"}朗读语音，已改用 ${used}。`);
    } catch (e) {
      setNotice(e instanceof Error ? e.message : String(e));
    }
  }

  async function play(kind: "normal" | "slow") {
    if (phase === "listening") return;
    setNotice("");
    setPlaying(kind);
    await say(sentence, kind === "slow" ? Math.max(0.5, settings.rate * 0.7) : settings.rate);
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

  function goTo(i: number) {
    if (!text || i < 0 || i >= sentences.length) return;
    stopSpeaking();
    cancelListening();
    update((d) => ({ ...d, texts: d.texts.map((t) => (t.id === text.id ? { ...t, pos: i } : t)) }));
  }

  function finish(heard: string) {
    const s = scoreAttempt(sentence, heard);
    setScore(s);
    setPhase("result");
    update((d) => {
      const words = { ...d.words };
      for (const w of s.words) {
        if (w.status === "plain") continue;
        const key = wordKey(w.text);
        if (!key) continue;
        const prev = words[key] ?? { word: w.text.replace(/^[^\w']+|[^\w']+$/g, ""), miss: 0, seen: 0, last: 0 };
        const missed = w.status === "missed" || w.status === "close";
        words[key] = { ...prev, seen: prev.seen + 1, miss: prev.miss + (missed ? 1 : 0), last: missed ? Date.now() : prev.last };
      }
      const day = today();
      const ds = d.days[day] ?? { attempts: 0, accuracySum: 0 };
      return {
        ...d,
        words,
        days: { ...d.days, [day]: { attempts: ds.attempts + 1, accuracySum: ds.accuracySum + s.accuracy } },
        texts: d.texts.map((t) =>
          t.id === text!.id && gradeValue(s.grade) > gradeValue(t.best[pos])
            ? { ...t, best: { ...t.best, [pos]: s.grade } }
            : t,
        ),
      };
    });
  }

  async function mic() {
    if (phase === "listening") {
      setPhase("processing");
      await stopListening();
      return;
    }
    if (mode === "typed") return;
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
      finish(heard);
      setHasRecording(lastRoute?.route === "builtin");
      if (lastRoute && lastRoute.lang !== settings.accent)
        setNotice(`这台手机不能用${settings.accent === "en-GB" ? "英音" : "美音"}识别，已自动改用美音识别。`);
    } catch (e) {
      if (e instanceof ListenError && e.code === "CANCELLED") {
        setPhase("idle");
        return;
      }
      setError(e instanceof Error ? e.message : String(e));
      setPhase("error");
    }
  }

  if (!text || !sentences.length)
    return (
      <div className="empty">
        <p>还没有可练习的文本。</p>
        <button className="btn primary" onClick={() => go("texts")}>
          添加文本
        </button>
      </div>
    );

  const display = score?.words ?? words(sentence).map((t) => ({ text: t, status: "plain" as const, heard: undefined }));
  const best = text.best[pos];
  const done = Object.keys(text.best).filter((k) => Number(k) < sentences.length).length;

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
        <p className={`sentence${display.length > 22 ? " xlong" : display.length > 14 ? " long" : ""}`}>
          {display.map((w, i) => (
            <button
              key={i}
              className={`w ${w.status}`}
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
          ))}
        </p>
        {settings.showZh && item?.zh && (
          <p className="zh">
            {item.zh}
            {item.word && (
              <button
                className="kw"
                onClick={() => say(item.word!, Math.max(0.5, settings.rate * 0.8))}
              >
                {item.word}
              </button>
            )}
          </p>
        )}
        <div className="listen-row">
          <button className={`btn ghost${playing === "normal" ? " active" : ""}`} onClick={() => play("normal")}>
            <Icon name="play" size={18} /> 听原句
          </button>
          <button className={`btn ghost${playing === "slow" ? " active" : ""}`} onClick={() => play("slow")}>
            <Icon name="turtle" size={18} /> 慢速
          </button>
          {best && <span className={`best band-${best[0]}`}>最佳 {best}</span>}
        </div>
      </section>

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
                  <button
                    className={`btn ghost${playing === "normal" ? " active" : ""}`}
                    onClick={() => play("normal")}
                  >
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
            </div>
          </div>
        )}
        {(phase === "listening" || phase === "processing") && (
          <p className="partial">{partial || (phase === "processing" ? "正在识别…" : "请开始说…")}</p>
        )}
        {phase === "error" && <p className="error">{error}</p>}
        {notice && <p className="notice">{notice}</p>}
        {phase === "idle" && mode !== "typed" && <p className="hint">先听一遍，再点麦克风跟读。点任意单词可听发音、看音标和释义。</p>}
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
      {(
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
      )}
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
    </div>
  );
}
