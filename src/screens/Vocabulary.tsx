import { core } from "../content/vocabulary";
import { useEffect, useRef, useState } from "react";
import { Icon } from "../Icon";
import { situations } from "../content/situations";
import { loadBankIndex, loadTopic } from "../lib/bank";
import { lookup, type Lookup } from "../lib/dict";
import { hasSpeech } from "../lib/score";
import {
  cancelListening, forgetRecording, lastRoute, listen, listenMode, playMyRecording,
  speak, stopListening, stopSpeaking,
} from "../lib/speech";
import type { Settings, useData } from "../lib/store";
import {
  blank, buildDeck, dailyBudget, emptyPlan, intervals, levels, localDay, nextCard, rateCard, status,
  type Card, type History, type Plan,
} from "../lib/vocabulary";

let deck: Promise<Card[]> | undefined;
function loadCards() {
  deck ??= loadBankIndex().then(async index => buildDeck(await Promise.all(
    index.topics.map(async t => ({ ...t, rows: await loadTopic(t.id) })),
  )));
  deck.catch(() => { deck = undefined; });
  return deck;
}

type Store = ReturnType<typeof useData>;
type OpenScene = (id: string) => void;

export default function Vocabulary({ store, openScene }: { store: Store; openScene: OpenScene }) {
  const [cards, setCards] = useState<Card[]>();
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);
  const [last, setLast] = useState<{ plan: Plan; card: Card; message: string }>();
  const [day, setDay] = useState(() => localDay());
  const { data, update } = store;
  const plan = data.vocabulary ?? emptyPlan();
  const stats = status(plan, day);

  useEffect(() => {
    const tick = () => setDay(localDay());
    const timer = window.setInterval(tick, 30000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, []);
  useEffect(() => {
    let active = true;
    setError(false);
    loadCards().then(list => { if (active) setCards(list); }, () => { if (active) setError(true); });
    return () => { active = false; };
  }, [retry]);

  if (error) return <button className="btn ghost wide" onClick={() => setRetry(retry + 1)}>本地词库加载失败，点此重试</button>;
  if (!cards) return <p className="lead">正在整理本地词库…</p>;
  const card = nextCard(cards, plan, day);
  const recent = cards.filter(c => plan.history[c.word]).sort((a,b) =>
    plan.history[b.word].last - plan.history[a.word].last).slice(0, 16);

  function save(item: Card, ok: boolean) {
    const today = localDay();
    setDay(today);
    if (today !== day) return;
    const next = rateCard(plan, item.word, ok, day);
    if (next === plan) return;
    const record = next.history[item.word];
    const message = record.due === 0 ? "已完成五轮复习" :
      record.due === day + 1 ? "明天换个例句再练" : (record.due - day) + " 天后复习";
    setLast({ plan, card: item, message });
    update(d => ({ ...d, vocabulary: next }));
  }

  return <>
    <div className="stats vocab-stats">
      <div><strong>{stats.limit ? stats.added + " / " + stats.limit : "暂停"}</strong><span>今日新词</span></div>
      <div><strong>{stats.reviewed}</strong><span>今日已复习</span></div>
      <div><strong>{stats.retained}</strong><span>已巩固</span></div>
    </div>
    {stats.due > 0 && <p className="note">{stats.reviewed >= dailyBudget
      ? "今天已练满 " + dailyBudget + " 项，剩余 " + stats.due + " 词顺延，不会清空。"
      : "还有 " + stats.due + " 词待复习，先练最早到期的词。"}</p>}
    {last && <div className="vocab-saved" role="status">
      <span>{last.card.word} · {last.message}</span>
      <button onClick={() => {
        update(d => ({ ...d, vocabulary: last.plan }));
        setLast(undefined);
      }}>撤销</button>
    </div>}
    {card ? <Exercise key={card.word + day} card={card} record={plan.history[card.word]}
      settings={data.settings} save={ok => save(card, ok)} />
      : <div className="card points"><b>{stats.added >= stats.limit ? "今天的词汇练习完成了" : "当前路线的新词已练完"}</b>
        <p className="note">下次先复习到期词。现在可以试着把今天的词用在对话里。</p>
      </div>}
    {last?.card.lesson && <button className="btn ghost wide vocab-role" onClick={() => openScene(last.card.lesson!)}>
      去实战 · {situations.find(s => s.lesson === last.card.lesson)?.name}
    </button>}
    <details className="vocab-route">
      <summary>新词起点 · {plan.start < 0 ? "实战 " + core.length + " 词 → B1" : levels[plan.start] + " 起"}</summary>
      <select aria-label="新词起点" value={plan.start} onChange={e => {
        const start = Number(e.target.value);
        setLast(undefined);
        update(d => ({ ...d, vocabulary: { ...plan, start } }));
      }}>
        <option value={-1}>实战 {core.length} 词，再从 B1 逐级扩展</option>
        {levels.map((name, i) => <option value={i} key={name}>从句库 {name} 开始</option>)}
      </select>
      <p>切换起点会保留复习计划。句库按词条等级由浅入深，同级优先职场和经济。例句难度可能高于目标词。</p>
      <p>每天最多练 {dailyBudget} 项，先复习，剩余名额学新词。新词上限从 3 词起，最近最多 20 次复习中，至少 5 次且独立说出率达 80% 时次日升至 5 词，满 20 次且达 85% 时升至 8 词。表现下降会自动减量。</p>
      <p>依次间隔 1、3、7、14、30 天，靠提示才想起的词次日重新开始。连续五轮独立说出才计入已巩固。</p>
      <p>共 {cards.length.toLocaleString()} 个练习目标。扩展例句取自词光 Word Atlas · designfuchen/word-atlas · CC BY 4.0，已筛选并生成填空。</p>
    </details>
    {recent.length > 0 && <details className="vocab-route">
      <summary>累计接触 {stats.total} 词 · 最近练习</summary>
      {recent.map(c => <div key={c.word} className="vocab-recent">
        <span>{c.phrase ?? c.word}</span><small>{plan.history[c.word].step} / {intervals.length} 轮</small>
      </div>)}
    </details>}
  </>;
}

type Phase = "study" | "recall" | "check";
type AudioState = "idle" | "playing" | "listening" | "processing";
function Exercise({ card, record, settings, save }: {
  card: Card; record?: History; settings: Settings; save: (ok: boolean) => void;
}) {
  const [phase, setPhase] = useState<Phase>(record ? "recall" : "study");
  const [entry, setEntry] = useState<Lookup>();
  const [audio, setAudio] = useState<AudioState>("idle");
  const [answer, setAnswer] = useState("");
  const [recorded, setRecorded] = useState(false);
  const [error, setError] = useState("");
  const session = useRef(0);
  const busy = audio !== "idle";
  const item = card.examples[(record?.tries ?? 0) % 2];
  const scene = situations.find(s => s.lesson === card.lesson);
  const title = scene?.name ?? levels[card.level!] + " · " + card.topic;
  const free = !!record && record.step >= 2;
  const meaning = card.meaning ?? entry?.meanings[0]?.split(";")[0];
  useEffect(() => {
    let active = true;
    void lookup(card.word).then(result => { if (active) setEntry(result); });
    return () => {
      active = false;
      session.current++;
      void stopSpeaking();
      void cancelListening();
      void forgetRecording().catch(() => {});
    };
  }, [card.word]);

  async function play(text?: string) {
    if (busy) return;
    const seq = ++session.current;
    setAudio("playing");
    setError("");
    try {
      if (text) await speak(text, settings.accent, settings.rate);
      else await playMyRecording();
    } catch {
      if (seq === session.current) setError("播放失败，可重试或直接练习。");
    } finally {
      if (seq === session.current) setAudio("idle");
    }
  }

  async function recordAnswer() {
    if (audio === "listening") {
      setAudio("processing");
      await stopListening();
      return;
    }
    if (busy) return;
    const seq = ++session.current;
    setAudio("listening");
    setError("");
    setRecorded(false);
    setAnswer("");
    try {
      const line = await listen(settings.accent, settings.preferOffline, {
        onState: s => { if (s === "processing" && seq === session.current) setAudio("processing"); },
      });
      if (seq !== session.current) return;
      if (!hasSpeech(line)) throw Error("没听清，请重试或直接核对。");
      setAnswer(line);
      setRecorded(lastRoute?.route === "builtin");
      setPhase("check");
    } catch (e) {
      if (seq === session.current) setError(e instanceof Error ? e.message : "录音失败，可直接核对。");
    } finally {
      if (seq === session.current) setAudio("idle");
    }
  }

  return <section className="card vocab-card">
    <div className="vocab-meta"><b>{record ? "复习 " + (record.step + 1) + " / 5" : "新词"}</b>{title}</div>
    {phase === "recall" ? <>
      <h2>{free ? "换个情境，自己造句" : "看中文，说出英文"}</h2>
      {free && meaning ? <p>{meaning}</p> : <p>{item.zh}</p>}
      {(!record || record.step === 0) && <p className="vocab-gap" lang="en">{blank(item.en, card.word)}</p>}
      {free && <p className="note">试着用学过的目标词说一句与自己有关的话。</p>}
      {listenMode() !== "typed" && <button className="btn primary wide" disabled={audio === "processing"}
        onClick={recordAnswer}><Icon name={audio === "listening" ? "stop" : "mic"} size={17} />
        {audio === "listening" ? "说完了" : audio === "processing" ? "识别中…" : "开口练习"}
      </button>}
      <button className="btn ghost wide vocab-show" disabled={busy} onClick={() => setPhase("check")}>直接核对</button>
    </> : <>
      <h2 lang="en">{card.word} <button className="icon-btn" aria-label="听单词" disabled={busy}
        onClick={() => play(card.word)}><Icon name="speaker" size={18} /></button></h2>
      {entry?.ipa && <small>/{entry.ipa}/</small>}
      {card.phrase && <p className="vocab-phrase" lang="en">{card.phrase}</p>}
      {meaning && <p className="vocab-meaning">{meaning}</p>}
      <div className="vocab-example">
        <p lang="en">{item.en}</p>
        <p>{item.zh}</p>
        <button className="btn ghost" disabled={busy} onClick={() => play(item.en)}>听例句</button>
      </div>
      {answer && <div className="vocab-answer">
        <small>{blank(answer, card.word) !== answer ? "识别到目标词" : "未识别到原词，请自行核对词形"}</small>
        <p>{answer}</p>
        {recorded && <button className="btn ghost" disabled={busy} onClick={() => play()}>听我的录音</button>}
      </div>}
      {phase === "study" ?
        <button className="btn primary wide vocab-hide" disabled={busy} onClick={() => setPhase("recall")}>遮住答案，试着说</button> :
        <>
          <button className="undo-score" disabled={busy} onClick={() => setPhase("recall")}>再说一次</button>
          {record ? <>
            <p className="note">只在没看答案、能独立用对目标词时选“独立说出”。</p>
            <div className="vocab-rate">
              <button className="btn ghost" disabled={busy} onClick={() => save(false)}>需要提示</button>
              <button className="btn primary" disabled={busy} onClick={() => save(true)}>独立说出</button>
            </div>
          </> : <button className="btn primary wide vocab-save" disabled={busy} onClick={() => save(true)}>加入明天的复习</button>}
        </>}
    </>}
    {audio === "playing" && <button className="undo-score" onClick={() => {
      session.current++;
      void stopSpeaking();
      setAudio("idle");
    }}>停止播放</button>}
    {error && <p className="error" role="alert">{error}</p>}
  </section>;
}
