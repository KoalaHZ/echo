import { useEffect, useRef, useState } from "react";
import { toneNames, toneTips, versions } from "../content/tone";
import type { Tab } from "../App";
import { Icon } from "../Icon";
import { levels, situations, type Situation } from "../content/situations";
import { core } from "../content/vocabulary";
import { blank } from "../lib/vocabulary";
import { onBack } from "../lib/back";
import { hasSpeech } from "../lib/score";
import { saveResponse, type useData } from "../lib/store";
import {
  cancelListening, forgetRecording, lastRoute, listen, listenMode, playMyRecording,
  speak, stopListening, stopSpeaking,
} from "../lib/speech";

type Store = ReturnType<typeof useData>;
type Props = { store: Store; go: (t: Tab) => void };
type Stage = "idle" | "playing" | "listening" | "processing";

export default function Speaking({ store, go, initialLesson }: Props & { initialLesson?: string }) {
  const [level, setLevel] = useState(0);
  const [executiveOnly, setExecutiveOnly] = useState(false);
  const [scene, select] = useState<Situation | undefined>(() => situations.find(s => s.lesson === initialLesson));
  const [round, setRound] = useState(0);
  const top = useRef<HTMLDivElement>(null);
  const { data } = store;
  useEffect(() => {
    top.current?.closest("main")?.scrollTo(0, 0);
    if (scene) return onBack(() => select(undefined));
  }, [scene, round]);

  const options = situations.filter(s => executiveOnly ? s.turns.length === 3 : !level || s.level === level);
  const recommended = options.find(s => s.lesson === data.currentId);
  if (recommended) options.unshift(...options.splice(options.indexOf(recommended), 1));

  return <div ref={top}>
    <header className="screen-head">
      <h1>{scene?.name ?? "脱稿实战"}</h1>
      {scene && <button className="btn ghost" onClick={() => select(undefined)}>换场景</button>}
    </header>
    {scene ? <Conversation key={scene.lesson + round} store={store} go={go} scene={scene}
      round={round} next={() => round + 1 < scene.turns.length ? setRound(round + 1) : select(undefined)} /> : <>
      <p className="lead">先回答，再接追问。高管专题再加一轮施压，练习守住底线。</p>
      <button className="btn ghost wide exec-filter" aria-pressed={executiveOnly}
        onClick={() => { setExecutiveOnly(!executiveOnly); setLevel(0); }}>
        {executiveOnly ? "返回全部场景" : "高管决策与谈判 · 8 个场景"}
      </button>
      {!executiveOnly && <div className="modes" role="group" aria-label="实战难度">
        {levels.map((name, i) => <button key={name} aria-pressed={level === i}
          onClick={() => setLevel(i)}>{name}</button>)}
      </div>}
      {options.map(s => {
        const records = s.turns.map((_, i) => data.speaking?.[s.lesson + "/" + i]);
        const done = records.filter(r => r?.complete).length;
        const start = records.findIndex(r => !r?.complete);
        return <button key={s.lesson} className="card scene-choice" onClick={() => {
          setRound(start < 0 ? 0 : start);
          select(s);
        }}>
          <span>
            <small>{levels[s.level]} · {s === recommended ? "当前课程" : s.turns.length === 3 ? "高管" : s.lesson.startsWith("w") ? "职场" : "生活"}</small>
            <b>{s.name}</b>
          </span>
          <span>{done === s.turns.length ? "再练" : done + " / " + s.turns.length} <Icon name="next" size={17} /></span>
        </button>;
      })}
      <p className="note">进度按自评记录。每题说清两个要点后，计为完成。</p>
    </>}
  </div>;
}

function Conversation({ store, go, scene, round, next }: Props & {
  scene: Situation; round: number; next: () => void;
}) {
  const { data, update } = store;
  const { settings } = data;
  const current = useRef(0);
  const [stage, setStage] = useState<Stage>("idle");
  const [answer, setAnswer] = useState("");
  const [draft, setDraft] = useState("");
  const [audio, setAudio] = useState(false);
  const [error, setError] = useState("");
  const [checked, check] = useState([false, false]);
  const [saved, setSaved] = useState(false);
  const [example, show] = useState(false);
  const question = scene.turns[round];
  const [tone, setTone] = useState(1);
  const reference = question.tones ? versions(question)[tone] : question.sample;
  const learned = core.filter(c => c.lesson === scene.lesson && data.vocabulary?.history[c.word]);
  const used = learned.filter(c => blank(answer, c.word) !== answer);
  const [hint, setHint] = useState(false);
  const id = scene.lesson + "/" + round;
  const complete = checked.every(Boolean);
  const busy = stage !== "idle";
  const typed = listenMode() === "typed";

  useEffect(() => () => {
    current.current++;
    void cancelListening();
    void stopSpeaking();
    void forgetRecording().catch(() => {});
  }, []);

  async function play(line?: string) {
    const seq = ++current.current;
    setError("");
    setStage("playing");
    try {
      if (line) await speak(line, settings.accent, settings.rate);
      else await playMyRecording();
    } catch (e) {
      if (seq === current.current) setError(e instanceof Error ? e.message : "播放失败");
    } finally {
      if (seq === current.current) setStage("idle");
    }
  }

  function reset() {
    check([false, false]);
    setSaved(false);
    show(false);
    setAudio(false);
    setAnswer("");
    setError("");
  }

  async function record() {
    const seq = ++current.current;
    reset();
    setStage("listening");
    try {
      const heard = await listen(settings.accent, settings.preferOffline, {
        onState: state => {
          if (seq === current.current && state === "processing") setStage("processing");
        },
      }, undefined, 60);
      if (seq !== current.current) return;
      if (!hasSpeech(heard)) throw Error("没听清，再试一次。这次没有计入进度。");
      setAnswer(heard);
      setAudio(lastRoute?.route === "builtin");
    } catch (e) {
      if (seq === current.current) setError(e instanceof Error ? e.message : "录音失败，请重试");
    } finally {
      if (seq === current.current) setStage("idle");
    }
  }

  function save() {
    const date = Date.now();
    update(d => saveResponse(d, id, complete, date));
    setSaved(true);
    show(true);
  }

  return <>
    <div className="question">
      <small>{levels[scene.level]} · {["提问", "追问", "施压"][round]} {round + 1} / {scene.turns.length}</small>
      {scene.role && <p className="note">{scene.role}</p>}
      <h2 lang="en">{question.ask}</h2>
      <button className="btn ghost" disabled={busy && stage !== "playing"} onClick={() => {
        if (stage === "playing") {
          current.current++;
          void stopSpeaking();
          setStage("idle");
        } else void play(question.ask);
      }}><Icon name={stage === "playing" ? "stop" : "play"} size={16} />{stage === "playing" ? "停止播放" : "听问题"}</button>
    </div>
    {question.tones && <>
      <div className="modes tone-switch" role="group" aria-label="选择回答语气">
        {toneNames.map((label, i) => <button key={label} disabled={busy} aria-pressed={tone === i}
          onClick={() => setTone(i)}>{label}</button>)}
      </div>
      <p className="tone-tip">{toneTips[tone]}</p>
    </>}
    {learned.length > 0 && <div className="vocab-hints">
      {used.length > 0 && <p>回答中出现了 {used.map(c => c.word).join(" · ")}</p>}
      <button className="undo-score" onClick={() => setHint(!hint)}>{hint ? "收起搭配" : "回想学过的词 · 看提示"}</button>
      {hint && learned.map(c => <p key={c.word}>{c.phrase} · {c.meaning}</p>)}
    </div>}
    <section className="card points">
      <b>{answer ? "刚才说清楚了哪些要点？" : "试着说清这两点"}</b>
      {question.facts.map((fact, i) => <label key={fact}>
        {answer ? <input type="checkbox" checked={checked[i]} disabled={saved}
          onChange={() => check(list => list.map((v, j) => i === j ? !v : v))} />
          : <span>{i + 1}</span>}
        {fact}
      </label>)}
    </section>
    {answer && <div className="card transcript">
      <small>{typed ? "你的回答" : "识别文字 · 仅供参考"}</small>
      <p lang="en">{answer}</p>
      {audio && <button className="btn ghost" disabled={busy} onClick={() => play()}>回听我的录音</button>}
    </div>}
    {error && <p className="error" role="alert">{error}</p>}
    {answer && !saved && <button className="btn primary wide" disabled={busy} onClick={save}>
      {complete ? "保存自评 · 两点都说清了" : "保存自评 · 需要再练"}
    </button>}
    {saved && <p className="lead" role="status">{complete ? "已完成" : "待复练"} · 已自评 {data.speaking?.[id]?.tries} 次</p>}
    {answer && (example ? <div className="example">
      <small>{question.tones ? toneNames[tone] + "表达 · 切换语气对比" : "参考表达 · 可以换种说法"}</small><p lang="en">{reference}</p>
      <button className="btn ghost" disabled={busy} onClick={() => play(reference)}>听参考表达</button>
      {scene.toneLesson && <button className="btn ghost" disabled={busy} onClick={() => {
        const pos = round * 3 + tone;
        update(d => ({ ...d, currentId: scene.toneLesson!, texts: d.texts.map(t =>
          t.id === scene.toneLesson ? { ...t, pos } : t) }));
        go("practice");
      }}>跟读这句</button>}
    </div> : <button className="undo-score" onClick={() => show(true)}>看看一种说法</button>)}
    {saved && <button className="btn primary wide" disabled={busy} onClick={next}>
      {round + 1 === scene.turns.length ? "返回场景" : round === 0 ? "继续回答追问" : "接受最后一轮施压"}
    </button>}
    {typed ? <form onSubmit={e => {
      e.preventDefault();
      if (!hasSpeech(draft)) return;
      reset();
      setAnswer(draft);
      setDraft("");
    }}>
      <input className="course-search" aria-label="输入英文回答" placeholder="输入英文回答" value={draft}
        onChange={e => setDraft(e.target.value)} />
      <button disabled={busy || !hasSpeech(draft)} className="btn ghost wide">核对回答</button>
    </form> : <button className={"btn wide " + (answer ? "ghost" : "primary")}
        disabled={stage === "processing" || stage === "playing"} onClick={() => {
          if (stage === "listening") {
            setStage("processing");
            void stopListening();
          } else void record();
        }}>
      <Icon name={stage === "listening" ? "stop" : "mic"} size={18} />
      {stage === "processing" ? "正在识别…" : stage === "listening" ? "说完了" : answer ? "重新回答" : "开始回答"}
    </button>}
    <button className="btn ghost wide" disabled={busy} onClick={() => {
      update(d => ({ ...d, currentId: scene.lesson }));
      go("practice");
    }}>去跟读相关课程</button>
    <p className="note">仅在点击保存自评后记录次数、结果和日期。实战回答和录音不写入学习记录。</p>
  </>;
}
