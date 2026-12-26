import { lessonOrder, openNextLesson } from "../lib/lessonOrder";
import { afterAttempt, lineCounts, courseCounts, savePhrase, updateWeak } from "../lib/drills";
import { executiveTones, executiveTips } from "../content/executive";
import ReadingClock from "../ReadingClock";
import { recordTime } from "../lib/readingTime";
import { useEffect, useMemo, useRef, useState } from "react";
import { recordCourse, regularCourse, toggleCourse } from "../lib/courseFinder";
import { toneNames, toneTips } from "../content/tone";
import type { Tab } from "../App";
import { Icon } from "../Icon";
import { hasSpeech, scoreAttempt, wordKey, type Score } from "../lib/score";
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
  gradeValue, undoAttempt,
  MISTAKES_TEXT_ID,
  WORDS_TEXT_ID,
  noteRound,
  noteMistake,
  sentencesOf,
  today,
  type Data,
  type useData,
} from "../lib/store";
import { words } from "../lib/text";
import { useGuide, GuidedLine } from "../ReadingGuide";
import { wordKey as keyOf } from "../lib/score";
import { preloadDict } from "../lib/dict";
import WordSheet from "../WordSheet";
import Pronunciation from "../Pronunciation";
import { PronunciationSession } from "../lib/pronunciation";
import CompareTake from "../CompareTake";
import ReadAll from "../ReadAll";
import { onBack, pending } from "../lib/back";
import { openBank } from "../lib/bankActions";

type Store = ReturnType<typeof useData>;
type Phase = "idle" | "listening" | "processing" | "result" | "error";
type Speed = "normal" | "slow" | "fast";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export default function Practice({ store, go }: { store: Store; go: (t: Tab) => void }) {
  const { data, update } = store;
  const [speaking, setSpeaking] = useState<number>();
  const { settings } = data;
  const latest = useRef(data);
  latest.current = data;
  const before = useRef<Data | null>(null);
  const [recall, setRecall] = useState(false);
  const [revealed, reveal] = useState(false);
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
  const [recorded, setTake] = useState<{ sentence: string; id: string }>();
  // Navigation renders the new prompt before the reset effect clears the old result.
  const take = recorded?.sentence === sentence ? recorded.id : undefined;
  const [scoreSlot, setScoreSlot] = useState<HTMLDivElement | null>(null);
  const [session] = useState(() => new PronunciationSession());
  useEffect(() => () => session.dispose(), [session]);
  const [sheet, setSheet] = useState<{ text: string; heard?: string } | null>(null);
  const [replaying, setReplaying] = useState<"me" | null>(null);
  /** Auto shadowing (play → record → next) or whole-text playback, while running. */
  const [run, setRun] = useState<"auto" | "all" | null>(null);
  const [finishedAuto, setFinishedAuto] = useState(false);
  const [readAll, setReadAll] = useState(false);
  const [contrast,setContrast]=useState<{line:string;index:number}>();
  const [showFocus, setShowFocus] = useState(true);
  const mode = listenMode();
  const guide = useGuide(store, score, !!run || phase === "listening" || phase === "processing");
  const first = useRef(true);
  const recordingId = useRef(0);
  /** Bumped to cancel whatever auto or whole-text run is in progress. */
  const runId = useRef(0);
  /** Set when the next sentence change comes from a run, so autoplay must stay quiet. */
  const quietNav = useRef(false);
  const autoOn = useRef(false);
  const autoNext = useRef(false);
  const lineCount = settings.lineRepeats ?? 1;
  const courseCount = settings.courseRepeats ?? 1;
  const lap = useRef(1);
  const [attempt, setAttempt] = useState(1);
  const [configure, setConfigure] = useState(false);
  const pinned = data.phrases?.find(p => p.en === sentence);
  const faded = run === "auto" && settings.fadePrompt && lineCount >= 3 && !score && !recall;

  useEffect(() => {
    if (configure) document.querySelector(".drill-config")?.scrollIntoView({block:"start"});
  }, [configure, lineCount]);
  useEffect(() => configure ? onBack(() => setConfigure(false)) : undefined, [configure]);
  useEffect(() => {
    if (run !== "auto") return;
    const stop = () => {
      if (!document.hidden || !autoOn.current) return;
      stopRun();
      recordingId.current++;
      void stopSpeaking();
      void cancelListening();
      setPlaying(null);
      setPhase("idle");
      setNotice("已暂停自动跟读。");
    };
    document.addEventListener("visibilitychange", stop);
    return () => document.removeEventListener("visibilitychange", stop);
  }, [run]);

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
    recordingId.current++;
    void cancelListening();
    void stopSpeaking();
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
    before.current = null;
    setConfigure(false);
    setFinishedAuto(false);
    reveal(false);
    setHasRecording(false);
    setTake(undefined);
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
    if (autoNext.current) {
      autoNext.current = false;
      startAuto(false);
      return;
    }
    if (quietNav.current) {
      quietNav.current = false;
      if (autoOn.current) autoCycle(++runId.current);
      return;
    }
    if (!recall && settings.autoPlay && sentence) play("normal");
    return () => {
      stopSpeaking();
      cancelListening();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sentence, text?.id, pos]);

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
    if (phase === "listening" || phase === "processing") return;
    setNotice("");
    setPlaying(kind);
    await say(sentence, rateFor(kind));
    setPlaying(null);
  }

  async function nextBatch() {
    if (!text?.bank || loadingBatch) return;
    setLoadingBatch(true);
    try {
      recordingId.current++;
      stopRun();
      await cancelListening();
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
    recordingId.current++;
    if (!quiet) { stopRun(); quietNav.current = false; }
    if (autoOn.current) document.querySelector("main.screen")?.scrollTo(0,0);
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
    before.current = latest.current;
    setNotice("");
    const s = scoreAttempt(sentence, heard, text?.track === "sounds" ? item?.chunks : undefined);
    setScore(s);
    setPhase("result");
    const textId = text!.id;
    const at = pos;
    const it = item ?? { en: sentence };
    update((d) => {
      const wordsMap = { ...d.words };
      for (const w of s.words) {
        if (w.status === "plain") continue;
        const key = wordKey(w.text);
        if (!key) continue;
        if (["prototype", "constructor", "__proto__"].includes(key)) continue;
        const prev = wordsMap[key] ?? { word: w.text.replace(/^[^\w']+|[^\w']+$/g, ""), miss: 0, seen: 0, last: 0 };
        const missed = w.status === "missed" || w.status === "close";
        wordsMap[key] = { ...prev, seen: prev.seen + 1, miss: prev.miss + (missed ? 1 : 0), last: missed ? Date.now() : prev.last };
      }
      const day = today();
      const ds = d.days[day] ?? { attempts: 0, accuracySum: 0 };
      let next: Data = {
        ...d,
        words: wordsMap,
        weakLines: textId === WORDS_TEXT_ID ? d.weakLines :
          updateWeak(d.weakLines, it, s.passed, !!s.checks.length),
        recentCourses: regularCourse(text) ? recordCourse(d.recentCourses, textId) : d.recentCourses,
        days: { ...d.days, [day]: { attempts: ds.attempts + 1, accuracySum: ds.accuracySum + s.accuracy } },
        texts: d.texts.map((t) => {
          if (t.id !== textId) return t;
          const u = gradeValue(s.grade) > gradeValue(t.best[at]) ? { ...t, best: { ...t.best, [at]: s.grade } } : t;
          return noteRound(u, at, sentences.length, s.passed);
        }),
      };
      if (textId !== WORDS_TEXT_ID) next = noteMistake(next, it, s.needsReview ? 2 : s.passed ? 4 : 3, textId === MISTAKES_TEXT_ID ? "错句本" : text!.title);
      return next;
    });
    return s;
  }

  /** Record one attempt and score it. Resolves with null when cancelled or failed. */
  async function record(): Promise<Score | null> {
    setFinishedAuto(false);
    setTake(undefined);
    const current = ++recordingId.current;
    await stopSpeaking();
    if (current !== recordingId.current) return null;
    setPlaying(null);
    setScore(null);
    setPartial("");
    setError("");
    setLevel(0);
    setSpeaking(undefined);
    setPhase("listening");
    try {
      const heard = await listen(
        settings.accent,
        settings.preferOffline,
        {
          onPartial: x=>{if(current===recordingId.current) setPartial(x);},
          onLevel: x=>{if(current===recordingId.current) setLevel(x);},
          onState: (s) => {
            if (current !== recordingId.current) return;
            if (s === "speaking") { setSpeaking(Date.now()); setPartial(previous => previous || "正在听…"); }
            if (s === "processing") setPhase("processing");
          },
        },
        sentence, 20, settings.quickStop === false ? 0 : words(sentence).length,
      );
      if (current !== recordingId.current) return null;
      if (!hasSpeech(heard)) throw Error("没听清，请重新跟读。本次不计分。");
      const timing = lastRoute?.reading;
      if (timing) update(d => recordTime(d,timing,"single"));
      const s = finish(heard);
      setHasRecording(lastRoute?.route === "builtin");
      if (settings.pronunciation !== false && lastRoute?.route === "builtin" && lastRoute.takeId)
        setTake({ sentence, id: lastRoute.takeId });
      if (lastRoute && lastRoute.lang !== settings.accent)
        setNotice(`这台手机不能用${settings.accent === "en-GB" ? "英音" : "美音"}识别，已自动改用美音识别。`);
      return s;
    } catch (e) {
      if (current !== recordingId.current) return null;
      if (e instanceof ListenError && e.code === "CANCELLED") {
        setPhase("idle");
        return null;
      }
      setError(e instanceof Error ? e.message : String(e));
      setPhase("error");
      return null;
    }
  }

  function ignoreResult() {
    const prior = before.current;
    if (!prior) return;
    stopRun();
    void stopSpeaking();
    before.current = null;
    setFinishedAuto(false);
    if (take) session.undo(take);
    setTake(undefined);
    update(d => undoAttempt(d, prior));
    setScore(null);
    setTyped("");
    reveal(false);
    setPhase("idle");
    setNotice("已撤销本次评分、错词和复习记录，可以再试一次。");
  }

  async function mic() {
    setConfigure(false);
    if (phase === "listening") {
      setPhase("processing");
      await stopListening();
      return;
    }
    if (mode === "typed") return;
    if (run === "auto" && phase === "result" && take) {
      toggleAuto();
      return;
    }
    if (run) stopRun();
    await record();
  }

  /** Score every recording, never advance a blocked critical fact, and keep the fast path offline. */
  async function autoCycle(id: number) {
    let tries = 0;
    while (runId.current === id) {
      setAttempt(tries + 1);
      reveal(false);
      setScore(null);
      setPhase("idle");
      setNotice("");
      setPlaying("normal");
      await say(sentence, settings.rate);
      if (runId.current !== id) return;
      setPlaying(null);
      await sleep(250);
      if (runId.current !== id) return;
      const s = await record();
      if (runId.current !== id) return;
      if (!s) { stopRun(); return; }
      const action = afterAttempt(lineCount, ++tries, s.passed, !!s.checks.length);
      if (action === "check") {
        stopRun();
        setFinishedAuto(isLast);
        setNotice("关键内容需要核对。可以回听、重试，或手动跳过。");
        return;
      }
      if (action === "retry") { await sleep(s.passed ? 600 : 900); continue; }
      if (isLast && courseCount !== 0 && lap.current >= courseCount) {
        stopRun();
        setFinishedAuto(true);
        setNotice(s.passed ? "本轮练习已结束，可回听核对。" : "本轮结束，本句仍需复练。");
        return;
      }
      await sleep(s.passed ? 600 : 1600);
      if (runId.current !== id) return;
      if (isLast) {
        lap.current++;
        if (pos === 0) { tries = 0; continue; }
      }
      goTo(isLast ? 0 : pos + 1, true);
      return;
    }
  }

  function startAuto(fromTop: boolean) {
    if (autoOn.current || mode === "typed") return;
    stopRun();
    setConfigure(false);
    setNotice("");
    setScore(null);
    setTake(undefined);
    setPhase("idle");
    setFinishedAuto(false);
    before.current = null;
    lap.current = 1;
    setAttempt(1);
    document.querySelector("main.screen")?.scrollTo(0,0);
    autoOn.current = true;
    setRun("auto");
    if (fromTop && pos !== 0) goTo(0, true);
    else void autoCycle(++runId.current);
  }

  function repeatAuto() {
    if (finishedAuto && !run && phase === "result") startAuto(true);
  }

  function toggleAuto() {
    if (run === "auto") {
      if (phase === "result") {
        stopRun();
        void stopSpeaking();
        return;
      }
      recordingId.current++;
      setPhase("idle");
      stopRun();
      stopSpeaking();
      cancelListening();
      return;
    }
    if (mode === "typed") {
      setNotice("电脑预览不能自动跟读，请在手机上用。");
      return;
    }
    startAuto(courseCount !== 1);
  }

  /** Play the whole text from the current sentence, then come back to where it started. */
  async function playAll() {
    setConfigure(false);
    if (run === "all") {
      stopRun();
      stopSpeaking();
      return;
    }
    stopRun();
    if (phase === "listening" || phase === "processing") { recordingId.current++; await cancelListening(); setPhase("idle"); }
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

  const executive = text.builtin && text.id.startsWith("exec-");
  const labels = executive ? executiveTones : toneNames;
  const tips = executive ? executiveTips : toneTips;
  const toneDrill = executive || text.builtin && text.id.startsWith("workshop-") && text.id.endsWith("-tone");
  const order = lessonOrder(text);
  const nextLesson = order?.next ? data.texts.find(t=>t.builtin && t.id===order.next) : undefined;
  function moveOn(automatic:boolean) {
    if (!order || run) return;
    setReadAll(false);
    stopRun();
    recordingId.current++;
    before.current = null;
    quietNav.current = false;
    void stopSpeaking();
    void cancelListening();
    if (!nextLesson) {
      pending.courseGroup = order.group;
      go("texts");
      return;
    }
    document.querySelector("main.screen")?.scrollTo(0,0);
    autoNext.current = automatic;
    setPlaying(null);
    setReplaying(null);
    update(d=>openNextLesson(d,text.id));
  }
  const nextTitle = nextLesson?.title.split(" · ");
  const nextName = nextTitle?.[nextLesson?.id.startsWith("workshop-") ? 1 : 0] ?? "";
  const finishedSection = isLast && !run && !readAll && !configure &&
    ((phase==="result" && !!score) || (phase==="idle" && sentences.every((_,i)=>gradeValue(text.best[i])>=4)));
  const sectionAction = (automatic:boolean) => order && (
    <button className="btn primary next-lesson" onClick={()=>moveOn(automatic)}
      aria-label={nextLesson ? "下一节 " + nextName + (automatic ? " 自动跟读" : "") : "返回专题 " + order.group.name}>
      <span><b>{nextLesson ? "下一节" : "返回专题"}</b>
        <small>{nextLesson ? nextName : order.group.name}</small></span><Icon name="next" size={18}/>
    </button>
  );
  const canPause = run === "auto" && phase === "result" && !!take;
  const tokens = words(sentence);
  const contrastOn=toneDrill && !recall && !run && contrast?.line===sentence;
  const chosen=contrastOn ? contrast?.index : undefined;
  const emphasis=chosen===undefined?"":tokens[chosen]?.replace(/[^a-z0-9'-]/gi,"").toLowerCase();
  const prompts:Record<string,string>={
    waive:"强调免收，表明只打折还不够。",prepayment:"明确指提前还款，区别于其他费用。",
    before:"突出先后顺序，先满足条件再行动。",today:"明确是今天，时间不能往后推。",
    only:"强调范围有限，后面的条件要说清楚。",we:"强调我方立场，和对方的责任作区分。",
    you:"突出对方的责任，注意别让语气像指责。",not:"明确否定，稍稍拉长，避免显得生硬。",
    deadline:"强调截止时间，提醒对方给出具体日期。",written:"强调书面确认，口头答复还不够。",
  };
  const best = text.best[pos];
  const done = sentences.filter((_, i) => gradeValue(text.best[i]) >= 4).length;
  const totalWords = sentences.reduce((a, s) => a + words(s).length, 0);
  const canReadAll = totalWords <= 220 && !text.bank && text.id !== MISTAKES_TEXT_ID;
  const sounds = text.track === "sounds";

  return (
    <div className={`practice${phase === "listening" ? " listening" : ""}`}>
      <header className="ph">
        <button className="title-btn" onClick={() => go("texts")}>
          <span className="title">{text.title}</span>
          <span className="sub">
            {settings.accent === "en-US" ? "美音" : "英音"} · {text.bank ? `第 ${text.bank.batch} 组 · ` : ""}第 {pos + 1} / {sentences.length} 句 · {text.review && text.review.step <= 3 && text.review.due<=Date.now() ? "本轮通过 " + (text.round?.length ?? 0) : "已通过 " + done} 句
          </span>
        </button>
        {regularCourse(text) && !text.bank && <button className="course-star"
          aria-label={data.savedCourses?.includes(text.id) ? "取消收藏本课" : "收藏本课"}
          aria-pressed={!!data.savedCourses?.includes(text.id)} onClick={() => update(d => toggleCourse(d, text.id))}>
          <Icon name="star" size={21} />
        </button>}
        {guide.picker}
      </header>
      <ReadingClock days={data.readingMs} detail={data.readingDetail} speaking={phase === "listening" ? speaking : undefined}
        busy={phase === "listening" || phase === "processing" || !!run} />
      <div className="modes" role="group" aria-label="练习模式">
        {[false, true].map(hidden => (
          <button key={String(hidden)} aria-pressed={recall === hidden}
            disabled={!!run || phase === "processing" || phase === "listening"}
            onClick={() => {
              if (recall === hidden) return;
              void stopSpeaking();
              setRecall(hidden);
              reveal(false);
              setScore(null);
              setTyped("");
              setPhase("idle");
              setNotice("");
            }}>
            {hidden ? (item?.zh ? "看中文回想" : "听后复述") : "看稿跟读"}
          </button>
        ))}
      </div>
      {!recall && text.focus && (
        <button className={`focus-tip${showFocus ? "" : " folded"}`} onClick={() => setShowFocus(!showFocus)}>
          <b>要点</b> {showFocus ? executive && pos >= 5 ?
            text.focus.split("。")[0]+"。 "+item?.zh?.split(" · ")[1] : text.focus : "点开看本篇练习要点"}
        </button>
      )}
      {toneDrill && phase !== "listening" && <>
        <div className="modes tone-switch" role="group" aria-label="切换表达语气">
          {labels.map((label, i) => <button key={label} aria-pressed={pos % labels.length === i}
            disabled={!!run || phase === "processing"}
            onClick={() => { if (i !== pos % labels.length) goTo(pos - pos % labels.length + i); }}>{label}</button>)}
        </div>
        <p className="tone-tip"><b>第 {Math.floor(pos/labels.length)+1}/{sentences.length/labels.length} 组</b> · {tips[pos % labels.length]}</p>
      </>}
      <div className="progress">
        {sentences.map((_, i) => (
          <button
            key={i}
            className={`dot band-${text.best[i] === "4-" ? 3 : text.best[i] ? text.best[i][0] : "x"}${i === pos ? " cur" : ""}`}
            onClick={() => { if (i !== pos) goTo(i); }}
            aria-label={`第 ${i + 1} 句`}
          />
        ))}
      </div>

      <section className="card sentence-card">
        {recall && !revealed && !score ? (
          <div className="recall">
            <small>回想英文原句 · 按原句核对</small>
            <p>{item?.zh || "先听原句，再凭记忆说一遍。"}</p>
            <button className="btn ghost" onClick={() => reveal(true)}>显示原句</button>
          </div>
        ) : <>
        <p lang="en" className={`sentence guide-text ${guide.mode}${tokens.length > 22 ? " xlong" : tokens.length > 14 ? " long" : ""}`}>
          <GuidedLine focusAt={guide.mode==="result"?undefined:chosen} line={sentence} mode={guide.mode} score={score} chunks={item?.chunks}
            sounds={sounds} faded={!!faded && attempt >= 3}
            onWord={(word,heard)=>{
              if (phase === "listening" || run) return;
              setSheet({ text:word, heard });
              say(word.replace(/^[^\w']+|[^\w']+$/g, ""), Math.max(0.5, settings.rate * 0.8));
            }}/>
        </p>
        {toneDrill && !recall && !run && <div className="focus-practice">
          {phase!=="listening" && phase!=="processing" && <>
            <button aria-expanded={contrastOn} onClick={()=>setContrast(contrastOn?undefined:{
              line:sentence,index:Math.max(0,tokens.findIndex(w=>w.length>=4 && !/^(could|would|should|will|that|have|this|there|with|from|please)$/i.test(w)))})}>
              {contrastOn?"收起重音练习":"商务重音练习"}</button>
            {contrastOn && <div role="group" aria-label="选择要强调的词">
              {tokens.map((word,index)=><button key={index} aria-pressed={index===chosen}
                onClick={()=>setContrast({line:sentence,index})}>{word}</button>)}
            </div>}
          </>}
          {chosen!==undefined && <p className="note">重读 <b lang="en">{tokens[chosen]}</b>　{prompts[emphasis]??"把这个词读得稍长，更突出。换一个词再录，比较听感。"}
            {phase!=="listening" && " 只改变练习提示，示范与评分不变。"}</p>}
        </div>}
        {settings.showZh && !(faded && attempt > 1) && item?.zh && (
          <p className="zh">
            {item.zh}
            {item.word && (
              <button className="kw" onClick={() => say(item.word!, Math.max(0.5, settings.rate * 0.8))}>
                {item.word}
              </button>
            )}
          </p>
        )}
        </>}
        <div className="listen-row">
          <button disabled={!!run} className={`btn ghost${playing === "normal" && !run ? " active" : ""}`} onClick={() => play("normal")}>
            <Icon name="play" size={18} /> 听原句
          </button>
          <button disabled={!!run} className={`btn ghost${playing === "slow" ? " active" : ""}`} onClick={() => play("slow")}>
            <Icon name="turtle" size={18} /> 慢速
          </button>
          <button disabled={!!run} className={`btn ghost small${playing === "fast" ? " active" : ""}`} onClick={() => play("fast")} aria-label="稍快">
            <Icon name="fast" size={16} /> 稍快
          </button>
          <button className="phrase-pin" aria-label={pinned ? "取消收藏本句" : "收藏本句"}
            aria-pressed={!!pinned} onClick={() => update(d=>pinned ?
              {...d,phrases:d.phrases?.filter(p=>p.en!==sentence)} : savePhrase(d,item ?? {en:sentence}))}>
            <Icon name={pinned ? "check" : "plus"} size={15} />{pinned ? "已收藏" : "收藏本句"}
          </button>
          {best && <span className={`best band-${best === "4-" ? 3 : best[0]}`}>最佳 {best}</span>}
        </div>
        {text.credit && <p className="credit">{text.credit}</p>}
      </section>

      <div className="tools">
        <button className={`chip${run === "all" ? " on" : ""}`} onClick={playAll}>
          <Icon name={run === "all" ? "stop" : "headphones"} size={16} /> {run === "all" ? "停止" : "整篇连播"}
        </button>
        <button disabled={(phase === "processing" || phase === "listening") && run !== "auto"} className={`chip${run === "auto" ? " on" : ""}`} onClick={toggleAuto}>
          <Icon name={run === "auto" ? "stop" : "auto"} size={16} /> {run === "auto" ? (canPause ? "暂停看发音" : "停止自动") : "自动跟读"}
        </button>
        {canReadAll && (
          <button
            className="chip"
            onClick={() => {
              stopRun();
              stopSpeaking();
              recordingId.current++;
              void cancelListening();
              setPhase("idle");
              setReadAll(true);
            }}
          >
            <Icon name="record" size={16} /> 整篇连读
          </button>
        )}
      </div>

      {!run && phase !== "listening" && phase !== "processing" && mode !== "typed" && <>
        <button className="drill-config" aria-expanded={configure} onClick={()=>setConfigure(!configure)}>
          <Icon name="sliders" size={17} /> 跟读设置
          <span>{lineCount === 1 ? "达标切句" : "每句 " + lineCount + " 遍"} · {courseCount ? "整课 " + courseCount + " 轮" : "无限循环"}</span>
          <Icon name="next" size={16}/>
        </button>
        {configure && <section className="card drill-options">
          <b>每句跟读</b>
          <div className="modes" role="group" aria-label="每句跟读">
            {lineCounts.map(n=><button key={n} aria-pressed={lineCount===n}
              onClick={()=>update(d=>({...d,settings:{...d.settings,lineRepeats:n}}))}>{n===1 ? "达标" : n+" 遍"}</button>)}
          </div>
          <b>整课循环</b>
          <div className="modes" role="group" aria-label="整课循环">
            {courseCounts.map(n=><button key={n} aria-pressed={courseCount===n}
              onClick={()=>update(d=>({...d,settings:{...d.settings,courseRepeats:n}}))}>{n ? n+" 轮" : "无限"}</button>)}
          </div>
          {lineCount >= 3 && !recall && <label><input type="checkbox" checked={!!settings.fadePrompt}
            onChange={e=>{const fadePrompt=e.target.checked;update(d=>({...d,settings:{...d.settings,fadePrompt}}));}} />
            逐步隐藏提示（第二遍隐藏中文，第三遍起遮词）</label>}
          <p className="note">{lineCount===1 ? "达到 4 分或尝试 3 次切句。" : "每遍都播放和评分。"}关键内容反复出错会暂停。
            {courseCount===1 ? "从当前句开始。" : "多轮从第一句开始，随时可以停止。"}</p>
          <button className="btn primary wide" onClick={toggleAuto}>开始练习</button>
        </section>}
      </>}
      <section className="feedback">
        {phase === "result" && score && (
          <div className="result">
            <div className={`grade band-${score.grade === "4-" ? 3 : score.band}`}>
              <strong>{score.grade}</strong>
              <span>{score.grade === "4-" ? "再练一次" : score.verdict}</span>
            </div>
            <div className="heard">
              {hasRecording && (
                <div className="compare">
                  {!run && !readAll && <CompareTake key={sentence} lines={[sentence]} accent={settings.accent} rate={settings.rate} onError={setNotice}/>}
                  <button disabled={!!run} className={`btn ghost${playing === "normal" ? " active" : ""}`} onClick={() => play("normal")}>
                    <Icon name="play" size={16} /> 原句
                  </button>
                  <button
                    disabled={!!run} className={`btn ghost${replaying ? " active" : ""}`}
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
              {score.words[0]?.status === "missed" && score.words.slice(1).some(w=>w.status==="ok") &&
                <p className="note">开头与原句不同。请回听首词，若识别有误可撤销本次评分。</p>}
              <span className="label">识别到</span>
              <p>{score.heard || "（没有听到内容）"}</p>
              {score.extra.length > 0 && <p className="extra">多说了：{score.extra.join(", ")}</p>}
              <p className="note">文本匹配 {Math.round(score.accuracy*100)}% · {score.passed ? "本句通过" : "建议再练"}</p>
              {score.checks.length>0 && <p className="extra">请回听核对关键内容：{score.checks.join(" · ")}。尚未通过。</p>}
              {score.needsReview && text.id !== WORDS_TEXT_ID && text.id !== MISTAKES_TEXT_ID && <p className="extra">已放进错句本，明天提醒你复习。</p>}
              <button className="undo-score" onClick={ignoreResult}>识别有误，撤销本次</button>
            </div>
          </div>
        )}
        {phase === "result" && score && take && hasRecording && run !== "auto" && !readAll && (
          <Pronunciation slot={scoreSlot} key={take} take={take} sentence={sentence} session={session} checkContent={score.checks.length > 0} />
        )}
        {(phase === "listening" || phase === "processing") && (
          <p className="partial">{phase === "processing" ? "正在识别…" : partial || "请开始说…"}</p>
        )}
        {phase === "error" && <p className="error">{error}</p>}
        {notice && <p className="notice">{notice}</p>}
        {phase === "idle" && mode !== "typed" && !run && !recall && (
          <p className="hint">
            先听，再点麦克风跟读。点右上角切换朗读标记。
            {guide.mode !== "plain" && item?.chunks?.length ? (sounds ? "高亮的是本课要练的音。" : "高亮的是要整块记住的语块。") : ""}
          </p>
        )}
        {run === "auto" && phase === "idle" && <p className="hint">自动跟读中 · 听一遍，再跟读</p>}
      </section>

      {mode === "typed" ? (
        <form
          className="typed"
          onSubmit={(e) => {
            e.preventDefault();
            if (hasSpeech(typed)) finish(typed); else setNotice("请先输入练习内容。");
          }}
        >
          <input value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="电脑预览：输入你读出的句子" />
          <button className="btn primary">评分</button>
        </form>
      ) : null}
      <div className={configure ? "dock configuring" : "dock"}>
        <div ref={setScoreSlot} />
        {run === "auto" && <div className="drill-status">
          <span>第 {lap.current}/{courseCount || "∞"} 轮 · 第 {pos+1}/{sentences.length} 句 · 第 {attempt} 遍</span>
          <button onClick={toggleAuto}>结束循环</button>
        </div>}
        {finishedSection && (finishedAuto || order) && <div className="lesson-actions">
          {finishedAuto && <button className={order ? "btn ghost repeat-auto" : "btn primary repeat-auto"} onClick={repeatAuto}>
            <Icon name="redo" size={18} /> 再来一遍 {!order && <span>从第 1 句自动跟读</span>}
          </button>}
          {sectionAction(finishedAuto)}
        </div>}
        <div className="mic-row">
          <button className="round" onClick={() => goTo(pos - 1)} disabled={pos === 0} aria-label="上一句">
            <Icon name="prev" />
          </button>
          <button
            className={`mic ${phase}`}
            onClick={mic}
            disabled={phase === "processing" || mode === "typed"}
            style={{ ["--lvl" as string]: level.toFixed(2) }}
            aria-label={canPause ? "暂停并分析本句发音" : phase === "listening" ? "说完了" : "开始跟读"}
          >
            <Icon name={phase === "listening" || canPause ? "stop" : phase === "result" || phase === "error" ? "redo" : "mic"} size={34} />
          </button>
          <button
            className={`round${phase === "result" && score && score.passed ? " go" : ""}`}
            onClick={() => (isLast && text.bank ? nextBatch() : goTo(pos + 1))}
            disabled={(isLast && !text.bank) || loadingBatch}
            aria-label={isLast && text.bank ? "下一组" : "下一句"}
          >
            <Icon name="next" />
          </button>
        </div>
        <p className="mic-caption">
          {canPause ? "点中间按钮暂停，查看本句发音"
            : phase === "listening"
            ? "说完会自动停止，也可以点一下结束"
            : isLast && text.bank && phase === "result"
              ? "这组练完了，点右边箭头换下一组 10 句"
              : phase === "result" || phase === "error"
                ? finishedAuto ? "点麦克风只重读这一句" : "再练一次"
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
      {readAll && <ReadAll onTake={()=>{setHasRecording(false);setTake(undefined);}} sectionAction={sectionAction(false)} store={store} text={text} sentences={sentences} onClose={() => setReadAll(false)} />}
    </div>
  );
}
