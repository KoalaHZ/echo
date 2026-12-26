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

  const [shadow,setShadow]=useState(false);
  const [speed,setSpeed]=useState(settings.rate);
  const [loop,setLoop]=useState(false);
  const [active,setActive]=useState(-1);
  const [resume,setResume]=useState(0);
  const busy=phase==="listening" || phase==="processing";
  const driving=useRef(false);
  const page=useRef<HTMLDivElement>(null);
  const position=useRef(0);
  const rest=score?"result":"idle";
  function pause() {
    modelRun.current++;
    driving.current=false;
    void stopSpeaking();
    setResume(position.current);
    setActive(-1);
    setPhase(rest);
  }
  useEffect(()=>{
    const hide=()=>{
      if(!document.hidden) return;
      if(phase==="model") pause();
      if(shadow && phase==="listening"){
        pause();
        void cancelListening();
      }
    };
    document.addEventListener("visibilitychange",hide);
    return ()=>document.removeEventListener("visibilitychange",hide);
  },[phase,shadow,score]);
  useEffect(()=>{
    const root=page.current;
    const box=root?.querySelector(".current-line")?.getBoundingClientRect();
    if(!root || !box) return;
    const top=root.getBoundingClientRect().top+10;
    const bottom=(root.querySelector(".dock")?.getBoundingClientRect().top ?? innerHeight)-10;
    if(box.top<top || box.bottom>bottom)
      root.scrollTop+=box.top-top-Math.max(0,(bottom-top-box.height)/3);
  },[active]);
  async function lines(id:number,from:number,repeat:boolean) {
    const alive=()=>id===modelRun.current && driving.current;
    do {
      for(let i=from;i<sentences.length && alive();i++){
        position.current=i;
        setActive(i);
        if(sentences[i+1])prefetch(sentences[i+1],settings.accent,speed);
        await speak(sentences[i],settings.accent,speed);
        if(!alive())return;
        if(i+1<sentences.length || repeat)await new Promise(r=>setTimeout(r,shadow?140:350));
      }
      from=0;
    } while(repeat && alive());
  }
  async function model(from?:number) {
    if(busy)return;
    if(phase==="model" && from===undefined){pause();return;}
    const id=++modelRun.current;
    setPhase("model");
    driving.current=true;
    setError("");
    try { await lines(id,from??resume,loop); }
    catch(e){if(id===modelRun.current)setError(e instanceof Error?e.message:"示范播放失败");}
    if(id!==modelRun.current)return;
    driving.current=false;
    setActive(-1);
    setResume(0);
    setPhase(rest);
  }
  function finishVoice(){
    driving.current=false;
    setActive(-1);
    if(shadow)void stopSpeaking();
  }
  async function accompany(run:number) {
    try {
      await lines(run,0,false);
      await new Promise(r=>setTimeout(r,1500));
      if(run!==modelRun.current || !driving.current)return;
      finishVoice();
      setPhase("processing");
      await stopListening();
    } catch {
      if(run!==modelRun.current || !driving.current)return;
      modelRun.current++;
      finishVoice();
      void cancelListening();
      setError("示范中断，已取消跟录。请重新开始。");
      setPhase("error");
    }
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
      finishVoice();
      setPhase("processing");
      await stopListening();
      return;
    }
    if(shadow && (mode!=="native" || settings.engine!=="builtin")){
      setError("影子录音需要安卓内置识别引擎。可先点耳机听示范。");
      return;
    }
    const run=++modelRun.current;
    driving.current=false;
    setActive(-1);
    setResume(0);
    await stopSpeaking();
    if (run!==modelRun.current) return;
    onTake();
    let waitingForVoice=shadow;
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
          if (s === "ready" && waitingForVoice){
            waitingForVoice=false;
            driving.current=true;
            void accompany(run);
          }
          if (s === "processing"){finishVoice();setPhase("processing");}
        } },
        text.title,
        Math.min(115, Math.max(30, Math.round(total * (shadow?0.95/speed:0.75)) + 15)),0,shadow,
      );
      if (run!==modelRun.current) return;
      finishVoice();
      setCanReplay(lastRoute?.route === "builtin");
      const timing = lastRoute?.reading;
      if (timing && hasSpeech(heard)) update(d => recordTime(d,timing,shadow?"shadow":"passage"));
      done(heard);
    } catch (e) {
      if (run!==modelRun.current) return;
      finishVoice();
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
    <div className="readall" ref={page}>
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
      {phase!=="result" && <p className="lead">
        {shadow ? "慢半拍跟着读。点耳机只听，点麦克风跟录一遍。请确认声音从耳机播放。" : weekly
          ? "内置引擎下，文本覆盖达到 80% 会自动保存每周录音。"
          : "点句子从这里听，点耳机暂停或继续。录音从头开始。"}
        {systemEngine && " 手机系统识别遇到停顿会提前结束，整篇连读建议在设置里改用内置引擎。"}
      </p>}
      <div className="passage-tools">
        <button disabled={busy || phase==="model"} aria-pressed={shadow} onClick={()=>{
          setShadow(!shadow);setResume(0);setSpeed(shadow?settings.rate:0.85);setError("");
        }}>影子跟读</button>
        <select aria-label="整篇语速" disabled={busy || phase==="model"} value={speed} onChange={e=>setSpeed(Number(e.target.value))}>
          {[...new Set([.75,.85,1,1.1,settings.rate])].sort((a,b)=>a-b).map(n=><option key={n} value={n}>{Number(n.toFixed(2))}×</option>)}
        </select>
        <button disabled={busy || phase==="model"} aria-pressed={loop} onClick={()=>setLoop(!loop)}>循环听</button>
      </div>
      {phase==="result" && score && score.checks.length>0 && <p className="error">请回听核对：{score.checks.join(" · ")}</p>}
      <section className={`card readall-text${phase === "listening" ? " live" : ""}`}>
        <p lang="en" className={`guide-text ${guide.mode}`}>
          {sentences.map((line,i)=>{
            const start=offset;
            offset+=words(line).length;
            return <span className={"guide-line"+(i===active?" current-line":"")} key={i}
              role={busy?undefined:"button"} tabIndex={busy?undefined:0} aria-current={i===active?"step":undefined}
              onClick={()=>void model(i)}
              onKeyDown={e=>{if(e.key==="Enter" || e.key===" "){e.preventDefault();void model(i);}}}>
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
      {error && <p className="error">{error}</p>}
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
          <button className={`round${phase === "model" ? " go" : ""}`} onClick={()=>void model()} disabled={phase === "listening" || phase === "processing"} aria-label="听示范">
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
          {phase==="processing" ? "正在识别…" : phase==="listening" ? shadow ? "跟录中 · 点中间结束" : "读完点一下结束"
            : phase==="model" ? "第 "+(active+1)+"/"+sentences.length+" 句 · 点左侧暂停"
            : (resume?"续听第 "+(resume+1)+" 句":"听示范")+" · "+(shadow?"耳机跟录":"开始录")+" · 回到逐句"}
        </p>
      </div>
    </div>
  );
}
