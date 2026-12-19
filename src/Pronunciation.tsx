import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { assessmentPcm, replayWord } from "./lib/speech";
import { pointsDelta, type Assessment, type PronunciationSession } from "./lib/pronunciation";
import { Icon } from "./Icon";

const messages = {
  loading: "正在本机分析发音…",
  unsupported: "这句暂时只有内容评分。内置课文和句库支持逐词发音分析。",
  retry: "请靠近麦克风，完整读一句再试。",
  error: "本次发音分析未完成，内容评分已保留。",
};

const dimensions = [["准确度", "accuracy"], ["流利度", "fluency"], ["韵律", "prosodic"]] as const;

export default function Pronunciation({ sentence, take, session, checkContent, slot }: {
  slot: HTMLDivElement | null;
  sentence: string; take: string; session: PronunciationSession; checkContent: boolean;
}) {
  const panel = useRef<HTMLElement>(null);
  const [result, setResult] = useState<Assessment>({ status: "loading" });
  const [previous, setPrevious] = useState<ReturnType<PronunciationSession["compare"]>>();
  const [elapsed, setElapsed] = useState(0);
  const [selected, setSelected] = useState<number>();
  const [error, setError] = useState(false);
  const [attempt, retry] = useState(0);
  useEffect(() => {
    setResult({ status: "loading" });
    const started = performance.now();
    return session.start(sentence, () => assessmentPcm(take), value => {
      setElapsed(performance.now() - started);
      if (value.status === "ready") setPrevious(session.compare(sentence, take, value));
      setResult(value);
    });
  }, [take, sentence, session, attempt]);

  if (result.status !== "ready") return (
    <div className="pron-status" role="status">{messages[result.status]}
      {result.status === "error" && <button onClick={() => retry(a => a + 1)}>重试</button>}
    </div>
  );
  const { words } = result;
  const cleared = words.filter((w, i) => !w.review && previous?.flagged[i] === w.text);
  const added = words.filter((w, i) => w.review && previous?.flagged[i] === null);
  const choice = selected ?? Math.max(0, words.findIndex(w => w.review));
  const word = words[choice];
  const review = words.filter(w => w.review).length;
  return (
    <section ref={panel} className="pron-panel" aria-label="离线发音分析">
      {slot && createPortal(
        <button className="pron-jump" onClick={() => panel.current?.scrollIntoView({ block: "start" })}>
          {dimensions.map(([label, key]) => (
            <span key={key}>{label} <b>{Math.round(result[key] * 100)}</b>
              {previous && <small> {pointsDelta(result[key], previous[key])}</small>}
            </span>
          ))}
          <span>详情 ›</span>
        </button>, slot)}

      <header><strong>发音反馈</strong><small>本机 {(elapsed / 1000).toFixed(2)} 秒 · 仅供参考</small></header>
      <div className="pron-scores">
        {dimensions.map(([label, key]) =>
          <div key={key}><span>{label}</span><b>{Math.round(result[key] * 100)}</b>
            {previous && <small className="pron-delta">上次 {Math.round(previous[key] * 100)} · {pointsDelta(result[key], previous[key])}</small>}
          </div>)}
      </div>
      {!previous && <p>再读一次这句，就能对比三项分数和标记词。</p>}
      {cleared.length > 0 && <p>本次不再标记 · {cleared.map(w => w.text).join("、")}</p>}
      {added.length > 0 && <p className="pron-warn">新增回听词 · {added.map(w => w.text).join("、")}</p>}
      {checkContent && <p className="pron-warn">请先核对上方关键内容。发音分数不影响通关。</p>}
      <p>{review ? "建议回听 " + review + " 个标记词" : "点单词回听自己的发音"}</p>
      <div className="pron-words">
        {words.map((w, i) => (
          <button key={i} aria-pressed={choice === i} className={w.review ? "review" : ""}
            onClick={async () => {
              setSelected(i);
              setError(false);
              if (w.omitted || !(w.end > w.start)) return;
              try { await replayWord(take, w.start, w.end); } catch { setError(true); }
            }}>
            {w.review && <span aria-label="建议回听">• </span>}{w.text}
          </button>
        ))}
      </div>
      <div className="pron-detail">
        <Icon name="speaker" size={16} />
        <strong>{word.text}</strong>
        {word.ipa && <span>/{word.ipa}/</span>}
        <span>{error ? "请重新跟读后回听" : word.omitted || !(word.end > word.start) ? "可能漏读，暂无片段" :
          word.stress ? "留意重音" : word.review ? "建议回听" : "参考发音"}</span>
      </div>
    </section>
  );
}
