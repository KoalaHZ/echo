import { useEffect, useMemo, useRef, useState } from "react";
import type { Tab } from "../App";
import { Icon } from "../Icon";
import { scoreAttempt, wordKey, type Score } from "../lib/score";
import {
  cancelListening,
  listen,
  ListenError,
  listenMode,
  speak,
  stopListening,
  stopSpeaking,
} from "../lib/speech";
import { gradeValue, today, type useData } from "../lib/store";
import { splitSentences, words } from "../lib/text";

type Store = ReturnType<typeof useData>;
type Phase = "idle" | "listening" | "processing" | "result" | "error";

export default function Practice({ store, go }: { store: Store; go: (t: Tab) => void }) {
  const { data, update } = store;
  const { settings } = data;
  const text = data.texts.find((t) => t.id === data.currentId) ?? data.texts[0];
  const sentences = useMemo(
    () => (text ? splitSentences(text.body, settings.splitLong ? 14 : 0) : []),
    [text?.body, settings.splitLong],
  );
  const pos = Math.min(text?.pos ?? 0, Math.max(0, sentences.length - 1));
  const sentence = sentences[pos] ?? "";

  const [phase, setPhase] = useState<Phase>("idle");
  const [partial, setPartial] = useState("");
  const [level, setLevel] = useState(0);
  const [score, setScore] = useState<Score | null>(null);
  const [error, setError] = useState("");
  const [typed, setTyped] = useState("");
  const [playing, setPlaying] = useState<"normal" | "slow" | null>(null);
  const mode = listenMode();
  const first = useRef(true);

  // New sentence: clear the last result and, if enabled, read it aloud.
  useEffect(() => {
    setPhase("idle");
    setScore(null);
    setPartial("");
    setError("");
    setTyped("");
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

  async function play(kind: "normal" | "slow") {
    if (phase === "listening") return;
    setPlaying(kind);
    await speak(sentence, settings.accent, kind === "slow" ? Math.max(0.5, settings.rate * 0.7) : settings.rate);
    setPlaying(null);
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
      const heard = await listen(settings.accent, settings.preferOffline, {
        onPartial: setPartial,
        onLevel: setLevel,
        onState: (s) => s === "processing" && setPhase("processing"),
      });
      finish(heard);
    } catch (e) {
      if (e instanceof ListenError && e.code === "CANCELLED") return;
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
    <div className="practice">
      <header className="ph">
        <button className="title-btn" onClick={() => go("texts")}>
          <span className="title">{text.title}</span>
          <span className="sub">
            第 {pos + 1} / {sentences.length} 句 · 已练 {done} 句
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
        <p className="sentence">
          {display.map((w, i) => (
            <button
              key={i}
              className={`w ${w.status}`}
              onClick={() => speak(w.text.replace(/^[^\w']+|[^\w']+$/g, ""), settings.accent, Math.max(0.5, settings.rate * 0.8))}
              title={w.heard ? `听成了：${w.heard}` : undefined}
            >
              {w.text}
              {w.heard && <small>{w.heard}</small>}
            </button>
          ))}
        </p>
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
        {phase === "idle" && mode !== "typed" && <p className="hint">先听一遍，再点麦克风跟读。点任意单词可单独听。</p>}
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
      ) : (
        <div className="mic-row">
          <button className="round" onClick={() => goTo(pos - 1)} disabled={pos === 0} aria-label="上一句">
            <Icon name="prev" />
          </button>
          <button
            className={`mic ${phase}`}
            onClick={mic}
            disabled={phase === "processing"}
            style={{ ["--lvl" as string]: level.toFixed(2) }}
            aria-label={phase === "listening" ? "说完了" : "开始跟读"}
          >
            <Icon name={phase === "listening" ? "stop" : phase === "result" || phase === "error" ? "redo" : "mic"} size={34} />
          </button>
          <button
            className={`round${phase === "result" && score && score.band >= 4 ? " go" : ""}`}
            onClick={() => goTo(pos + 1)}
            disabled={pos >= sentences.length - 1}
            aria-label="下一句"
          >
            <Icon name="next" />
          </button>
        </div>
      )}
      <p className="mic-caption">
        {phase === "listening" ? "说完会自动停止，也可以点一下结束" : phase === "result" || phase === "error" ? "再练一次" : mode === "typed" ? "" : "点击跟读"}
      </p>
    </div>
  );
}
