import Vocabulary from "./Vocabulary";
import { useState } from "react";
import type { Tab } from "../App";
import { Icon } from "../Icon";
import { speak } from "../lib/speech";
import { WORDS_TEXT_ID, today, type useData } from "../lib/store";

type Store = ReturnType<typeof useData>;

export default function Words({ store, go, openScene }: {
  store: Store; go: (t: Tab) => void; openScene: (id: string) => void;
}) {
  const [weak, showWeak] = useState(false);
  return <div className="list-screen">
    <header className="screen-head"><h1>词汇</h1></header>
    <div className="modes" role="group" aria-label="词汇练习">
      <button aria-pressed={!weak} onClick={() => showWeak(false)}>每日积累</button>
      <button aria-pressed={weak} onClick={() => showWeak(true)}>易错词</button>
    </div>
    {weak ? <WeakWords store={store} go={go} /> : <Vocabulary store={store} openScene={openScene} />}
  </div>;
}

function WeakWords({ store, go }: { store: Store; go: (t: Tab) => void }) {
  const { data, update } = store;
  const [confirmClear, setConfirmClear] = useState(false);
  const list = Object.entries(data.words)
    .filter(([, w]) => w.miss > 0 || w.star)
    .sort(
      ([, a], [, b]) =>
        Number(!!b.star) - Number(!!a.star) ||
        b.miss / Math.max(1, b.seen) - a.miss / Math.max(1, a.seen) ||
        b.miss - a.miss ||
        b.last - a.last,
    )
    .slice(0, 60);

  const day = data.days[today()];
  const week = Object.entries(data.days)
    .filter(([d]) => Date.now() - new Date(d).getTime() < 7 * 864e5)
    .reduce((s, [, v]) => ({ a: s.a + v.attempts, acc: s.acc + v.accuracySum }), { a: 0, acc: 0 });

  function practiseList() {
    const body = list
      .slice(0, 20)
      .map(([, w]) => w.word)
      .join("\n");
    update((d) => {
      const existing = d.texts.find((t) => t.id === WORDS_TEXT_ID);
      const t = { id: WORDS_TEXT_ID, title: "我的易错词", body, pos: 0, best: {}, updated: Date.now() };
      return {
        ...d,
        currentId: WORDS_TEXT_ID,
        texts: existing ? d.texts.map((x) => (x.id === WORDS_TEXT_ID ? t : x)) : [t, ...d.texts],
      };
    });
    go("practice");
  }

  return (
    <div className="list-screen">
      <header className="screen-head">
        <b>跟读记录</b>
        {list.length > 0 && (
          <button className="btn primary" onClick={practiseList}>
            <Icon name="mic" size={18} /> 逐个跟读
          </button>
        )}
      </header>
      <div className="stats">
        <div>
          <strong>{day?.attempts ?? 0}</strong>
          <span>今天跟读</span>
        </div>
        <div>
          <strong>{week.a}</strong>
          <span>近 7 天</span>
        </div>
        <div>
          <strong>{week.a ? Math.round((week.acc / week.a) * 100) : 0}%</strong>
          <span>平均准确</span>
        </div>
      </div>
      {list.length === 0 ? (
        <p className="lead">跟读时没读准或漏掉的词会出现在这里；在句子里点一个词，也可以手动加入。</p>
      ) : (
        <>
          <p className="lead">按出错比例排序。点喇叭听发音。</p>
          <ul className="words">
            {list.map(([key, w]) => (
              <li key={key}>
                <button
                  className="icon-btn"
                  onClick={() => speak(w.word, data.settings.accent, Math.max(0.5, data.settings.rate * 0.8)).catch(() => null)}
                  aria-label={`听 ${w.word}`}
                >
                  <Icon name="speaker" size={18} />
                </button>
                <span className="word">{w.word}</span>
                <span className="rate">{w.star ? "★ 手动加入" : `错 ${w.miss} / ${w.seen}`}</span>
                <span className="meter">
                  <i style={{ width: `${w.seen ? (w.miss / w.seen) * 100 : 0}%` }} />
                </span>
              </li>
            ))}
          </ul>
          {confirmClear ? (
            <button
              className="btn danger wide"
              onClick={() => {
                update((d) => ({ ...d, words: {} }));
                setConfirmClear(false);
              }}
            >
              确认清空易错词记录
            </button>
          ) : (
            <button className="btn ghost wide" onClick={() => setConfirmClear(true)}>
              清空记录
            </button>
          )}
        </>
      )}
    </div>
  );
}
