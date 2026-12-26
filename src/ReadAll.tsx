/**
 * Whole-text reading: read the full text in one go, get one score, words per minute and the
 * recording. The weekly check passage is saved automatically, so you can hear your progress.
 */
import { useGuide, GuidedLine } from "./ReadingGuide";
import CompareTake from "./CompareTake";
import ReadingClock from "./ReadingClock";
import { recordTime } from "./lib/readingTime";
import { useEffect, useRef, useState } from "react";
import { onBack } from "./lib/back";
import { Icon } from "./Icon";
import { estimatedWpm, hasSpeech, scoreAttempt, type Score } from "./lib/score";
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
  onTake,
  onClose,
  sectionAction,
}: {
  sectionAction?: React.ReactNode;
  store: Store;
  text: PracticeText;
  sentences: string[];
  onTake: () => void;
  onClose: () => void;
}) {
  const { data, update } = store;
  const [speaking, setSpeaking] = useState<number>();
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
  useEffect(()=>()=>{modelRun.current++; void cancelListening(); void stopSpeaking();},[]);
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
    if (!hasSpeech(heard)) {
      setPhase("error"); setError("没有听清，本次不计分。请重试。"); return;
    }
    const s = scoreAttempt(full, heard);
    const seconds = lastRoute?.duration;
    const wpm = estimatedWpm(heard,seconds);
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
        readings: [...d.readings, entry].filter((r,i,all)=>r.saved || i>=all.length-60),
        days: { ...d.days, [day]: { attempts: ds.attempts + 1, accuracySum: ds.accuracySum + s.accuracy } },
      };
    });
    setSavedId(null);
    setSaveNote("");
    setLastId(entry.id);
    if (weekly && lastRoute?.route === "builtin" && s.coverage>=0.8) void keep(entry.id);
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
    const run=++modelRun.current;
    await stopSpeaking();
    if (run!==modelRun.current) return;
    onTake();
    setCanReplay(false);
    setScore(null);
    setError("");
    setPartial("");
    setSpeaking(undefined);
    setPhase("listening");
    try {
      const heard = await listen(
        settings.accent,
        settings.preferOffline,
        { onPartial: setPartial, onLevel: setLevel, onState: (s) => {
          if (run !== modelRun.current) return;
          if (s === "speaking") setSpeaking(Date.now());
          if (s === "processing") setPhase("processing");
        } },
        text.title,
        Math.min(115, Math.max(30, Math.round(total * 0.75) + 15)),
      );
      if (run!==modelRun.current) return;
      setCanReplay(lastRoute?.route === "builtin");
      const timing = lastRoute?.reading;
      if (timing && hasSpeech(heard)) update(d => recordTime(d,timing,"passage"));
      done(heard);
    } catch (e) {
      if (run!==modelRun.current) return;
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

  const guide = useGuide(store, phase==="result" ? score : null, phase==="listening" || phase==="processing");
  let offset = 0;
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
        {guide.picker}
        <button className="icon-btn" onClick={close} aria-label="关闭">
          <Icon name="close" />
        </button>
      </header>
      <ReadingClock days={data.readingMs} detail={data.readingDetail} speaking={phase === "listening" ? speaking : undefined}
        busy={phase === "listening" || phase === "processing" || phase === "model"} />
      <p className="lead">
        {weekly
          ? "内置引擎下，文本覆盖达到 80% 会自动保存每周录音。"
          : "先听示范，再按意群连贯朗读，停顿时自然换气。"}
        {systemEngine && " 手机系统识别遇到停顿会提前结束，整篇连读建议在设置里改用内置引擎。"}
      </p>
      {phase==="result" && score && score.checks.length>0 && <p className="error">请回听核对：{score.checks.join(" · ")}</p>}
      <section className={`card readall-text${phase === "listening" ? " live" : ""}`}>
        <p lang="en" className={`guide-text ${guide.mode}`}>
          {sentences.map((line,i)=>{
            const start=offset;
            offset+=words(line).length;
            return <span className="guide-line" key={i}>
              {i>0 && " "}<GuidedLine line={line} mode={guide.mode} score={score} offset={start}/>
            </span>;
          })}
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
              文本匹配 {Math.round(score.accuracy * 100)}% · 覆盖 {Math.round(score.coverage * 100)}%
              {stats.wpm ? ` · 估计语速 ${stats.wpm} 词/分钟` : ""}
              {stats.seconds ? ` · ${Math.round(stats.seconds)} 秒` : ""}
            </p>
            <p className="note">
              {score.coverage < 0.8 ? "覆盖不足，暂不评价快慢。本次不会自动保存为每周录音。" : stats.wpm
                ? stats.wpm < 100
                  ? "语速偏慢：先把每句练到 4 分，再试着把句子连起来。"
                  : stats.wpm > 170
                    ? "语速很快，注意别吞音。"
                    : "语速自然（母语者日常约 130–160 词/分钟）。"
                : ""}
            </p>
            <div className="compare">
              {canReplay && <CompareTake lines={sentences} accent={settings.accent} rate={settings.rate} onError={setSaveNote}/>}
              {canReplay && (
                <button className="btn ghost" onClick={() => playMyRecording().catch((e) => setSaveNote(String(e?.message ?? e)))}>
                  <Icon name="speaker" size={16} /> 我的录音
                </button>
              )}
              {canReplay && !savedId && (!weekly || score.coverage<0.8 || saveNote) && (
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
        <p className="partial">{phase === "processing" ? "正在识别整段录音，稍等几秒…" : partial || "开始朗读，读完可点下方按钮结束"}</p>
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
        {phase==="result" && sectionAction && <div className="lesson-actions">{sectionAction}</div>}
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
