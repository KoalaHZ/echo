/**
 * Whole-text reading: read the full text in one go, get one score, words per minute and the
 * recording. The weekly check passage is saved automatically, so you can hear your progress.
 */
import { useEffect, useRef, useState } from "react";
import { onBack } from "./lib/back";
import { Icon } from "./Icon";
import { scoreAttempt, type Score } from "./lib/score";
import {
  cancelListening,
  lastRoute,
  listen,
  ListenError,
  listenMode,
  playMyRecording,
  prefetch,
  saveRecording,
  speak,
  stopListening,
  stopSpeaking,
} from "./lib/speech";
import { today, type PracticeText, type SavedReading, type useData } from "./lib/store";
import { words } from "./lib/text";
import { WEEKLY_TEXT_ID } from "./content";

type Store = ReturnType<typeof useData>;
type Phase = "idle" | "model" | "listening" | "processing" | "result" | "error";

export default function ReadAll({
  store,
  text,
  sentences,
  onClose,
}: {
  store: Store;
  text: PracticeText;
  sentences: string[];
  onClose: () => void;
}) {
  const { data, update } = store;
  const { settings } = data;
  const full = sentences.join(" ");
  const total = words(full).length;
  const weekly = text.id === WEEKLY_TEXT_ID;
  const [phase, setPhase] = useState<Phase>("idle");
  const [score, setScore] = useState<Score | null>(null);
  const [error, setError] = useState("");
  const [partial, setPartial] = useState("");
  const [level, setLevel] = useState(0);
  const [stats, setStats] = useState<{ seconds?: number; wpm?: number }>({});
  const [savedId, setSavedId] = useState<string | null>(null);
  const [saveNote, setSaveNote] = useState("");
  const [typed, setTyped] = useState("");
  const [canReplay, setCanReplay] = useState(false);
  const [lastId, setLastId] = useState("");
  const previous = data.readings.filter((r) => r.textId === text.id && r.id !== lastId).slice(-3).reverse();
  const modelRun = useRef(0);
  const closeRef = useRef<() => void>(() => {});
  useEffect(() => onBack(() => closeRef.current()), []);
  const mode = listenMode();

  async function model() {
    if (phase === "model") {
      modelRun.current++;
      await stopSpeaking();
      setPhase("idle");
      return;
    }
    const id = ++modelRun.current;
    setPhase("model");
    for (let i = 0; i < sentences.length && modelRun.current === id; i++) {
      if (sentences[i + 1]) prefetch(sentences[i + 1], settings.accent, settings.rate);
      try {
        await speak(sentences[i], settings.accent, settings.rate);
      } catch {
        break;
      }
      await new Promise((r) => setTimeout(r, 350));
    }
    if (modelRun.current === id) setPhase("idle");
  }

  function done(heard: string) {
    const s = scoreAttempt(full, heard);
    const seconds = lastRoute?.duration;
    const wpm = seconds && seconds > 3 ? Math.round((total / seconds) * 60) : undefined;
    setScore(s);
    setStats({ seconds, wpm });
    setPhase("result");
    const entry: SavedReading = {
      id: `r${Date.now().toString(36)}`,
      date: Date.now(),
      textId: text.id,
      title: text.title,
      grade: s.grade,
      accuracy: s.accuracy,
      wpm,
      seconds,
      saved: false,
    };
    update((d) => {
      const day = today();
      const ds = d.days[day] ?? { attempts: 0, accuracySum: 0 };
      return {
        ...d,
        readings: [...d.readings, entry].slice(-60),
        days: { ...d.days, [day]: { attempts: ds.attempts + 1, accuracySum: ds.accuracySum + s.accuracy } },
      };
    });
    setSavedId(null);
    setSaveNote("");
    setLastId(entry.id);
    if (weekly && lastRoute?.route === "builtin") keep(entry.id);
  }

  async function keep(id: string) {
    try {
      await saveRecording(id);
      update((d) => ({ ...d, readings: d.readings.map((r) => (r.id === id ? { ...r, saved: true } : r)) }));
      setSavedId(id);
      setSaveNote(weekly ? "已自动保存到「每周录音」。" : "已保存，可在「文本」页的「每周录音」里回听。");
    } catch (e) {
      setSaveNote(`录音没有保存：${e instanceof Error ? e.message : String(e)}`);
    }
  }

  async function start() {
    if (phase === "listening") {
      setPhase("processing");
      await stopListening();
      return;
    }
    modelRun.current++;
    await stopSpeaking();
    setScore(null);
    setError("");
    setPartial("");
    setPhase("listening");
    try {
      const heard = await listen(
        settings.accent,
        settings.preferOffline,
        { onPartial: setPartial, onLevel: setLevel, onState: (s) => s === "processing" && setPhase("processing") },
        text.title,
        Math.min(115, Math.max(30, Math.round(total * 0.75) + 15)),
      );
      setCanReplay(lastRoute?.route === "builtin");
      done(heard);
    } catch (e) {
      if (e instanceof ListenError && e.code === "CANCELLED") {
        setPhase("idle");
        return;
      }
      setError(e instanceof Error ? e.message : String(e));
      setPhase("error");
    }
  }

  closeRef.current = () => {
    modelRun.current++;
    stopSpeaking();
    cancelListening();
    onClose();
  };

  function close() {
    modelRun.current++;
    stopSpeaking();
    cancelListening();
    onClose();
  }

  const shown = score?.words ?? words(full).map((t) => ({ text: t, status: "plain" as const, heard: undefined }));
  const systemEngine = settings.engine === "system" && mode === "native";

  return (
    <div className="readall">
      <header className="screen-head">
        <div>
          <h1>整篇连读</h1>
          <p className="sub">
            {text.title} · {total} 词
          </p>
        </div>
        <button className="icon-btn" onClick={close} aria-label="关闭">
          <Icon name="close" />
        </button>
      </header>
      <p className="lead">
        {weekly
          ? "每周读一次这段固定文字，录音会自动保存。几周后回听，对比进步。"
          : "逐句练熟后，把全文一口气读下来：不停顿、不回读，像在讲话。"}
        {systemEngine && " 手机系统识别遇到停顿会提前结束，整篇连读建议在设置里改用内置引擎。"}
      </p>
      <section className={`card readall-text${phase === "listening" ? " live" : ""}`}>
        <p>
          {shown.map((w, i) => (
            <span key={i}>
              <span className={`w ${w.status}`} title={w.heard ? `听成了：${w.heard}` : undefined}>
                {w.text}
              </span>{" "}
            </span>
          ))}
        </p>
      </section>

      {phase === "result" && score && (
        <div className="result readall-result">
          <div className={`grade band-${score.band}`}>
            <strong>{score.grade}</strong>
            <span>{score.verdict}</span>
          </div>
          <div className="heard">
            <p className="stat-line">
              准确 {Math.round(score.accuracy * 100)}%
              {stats.wpm ? ` · 语速 ${stats.wpm} 词/分钟` : ""}
              {stats.seconds ? ` · ${Math.round(stats.seconds)} 秒` : ""}
            </p>
            <p className="note">
              {stats.wpm
                ? stats.wpm < 100
                  ? "语速偏慢：先把每句练到 4 分，再试着把句子连起来。"
                  : stats.wpm > 170
                    ? "语速很快，注意别吞音。"
                    : "语速自然（母语者日常约 130–160 词/分钟）。"
                : ""}
            </p>
            <div className="compare">
              {canReplay && (
                <button className="btn ghost" onClick={() => playMyRecording().catch((e) => setSaveNote(String(e?.message ?? e)))}>
                  <Icon name="speaker" size={16} /> 我的录音
                </button>
              )}
              {canReplay && !weekly && !savedId && (
                <button className="btn ghost" onClick={() => keep(lastId)}>
                  <Icon name="check" size={16} /> 保存录音
                </button>
              )}
            </div>
            {saveNote && <p className="note">{saveNote}</p>}
          </div>
        </div>
      )}
      {(phase === "listening" || phase === "processing") && (
        <p className="partial">{phase === "processing" ? "正在识别整段录音，稍等几秒…" : partial || "开始读吧，读完停 2 秒会自动结束"}</p>
      )}
      {phase === "error" && <p className="error">{error}</p>}
      {previous.length > 0 && phase !== "listening" && (
        <p className="note">
          之前：{previous.map((r) => `${new Date(r.date).getMonth() + 1}/${new Date(r.date).getDate()} ${r.grade}${r.wpm ? `（${r.wpm} 词/分）` : ""}`).join(" · ")}
        </p>
      )}

      {mode === "typed" ? (
        <form
          className="typed"
          onSubmit={(e) => {
            e.preventDefault();
            done(typed);
          }}
        >
          <input value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="电脑预览：输入你读出的全文" />
          <button className="btn primary">评分</button>
        </form>
      ) : null}
      <div className="dock">
        <div className="mic-row">
          <button className={`round${phase === "model" ? " go" : ""}`} onClick={model} disabled={phase === "listening" || phase === "processing"} aria-label="听示范">
            <Icon name={phase === "model" ? "stop" : "headphones"} />
          </button>
          <button
            className={`mic ${phase === "model" ? "idle" : phase}`}
            onClick={start}
            disabled={phase === "processing" || mode === "typed"}
            style={{ ["--lvl" as string]: level.toFixed(2) }}
            aria-label={phase === "listening" ? "读完了" : "开始整篇连读"}
          >
            <Icon name={phase === "listening" ? "stop" : phase === "result" || phase === "error" ? "redo" : "mic"} size={34} />
          </button>
          <button className="round" onClick={close} aria-label="返回逐句">
            <Icon name="lines" />
          </button>
        </div>
        <p className="mic-caption">
          {phase === "listening" ? "读完点一下结束" : phase === "model" ? "正在播放示范" : "左：听示范 · 中：开始录 · 右：回到逐句"}
        </p>
      </div>
    </div>
  );
}
