import { useEffect, useState } from "react";
import type { Tab } from "../App";
import { Icon } from "../Icon";
import { newId, sentencesOf, type PracticeText, type useData } from "../lib/store";
import { ALL, loadBankIndex, type BankIndex, type BankTopic } from "../lib/bank";
import { bankTextId, bankTitle, openBank } from "../lib/bankActions";
import { PACKS, PACK_OF } from "../packs";
import { splitSentences } from "../lib/text";

type Store = ReturnType<typeof useData>;

export default function Texts({ store, go }: { store: Store; go: (t: Tab) => void }) {
  const { data, update } = store;
  const [editing, setEditing] = useState<PracticeText | "new" | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [bank, setBank] = useState<BankIndex | null>(null);
  const [bankError, setBankError] = useState("");
  const [openTopic, setOpenTopic] = useState<BankTopic | null>(null);
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState<Record<string, boolean>>({});

  useEffect(() => {
    loadBankIndex().then(setBank, (e) => setBankError(String(e?.message ?? e)));
  }, []);

  async function startBank(topic: BankTopic, level: number) {
    if (!bank || busy) return;
    setBusy(true);
    try {
      await openBank(data, update, topic.id, level, bankTitle(topic.name, level, bank.levels));
      go("practice");
    } catch (e) {
      setBankError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  function choose(id: string) {
    update((d) => ({ ...d, currentId: id }));
    go("practice");
  }

  if (editing)
    return (
      <Editor
        initial={editing === "new" ? null : editing}
        onCancel={() => setEditing(null)}
        onSave={(title, body) => {
          if (editing === "new") {
            const t: PracticeText = { id: newId(), title, body, pos: 0, best: {}, updated: Date.now() };
            update((d) => ({ ...d, texts: [t, ...d.texts], currentId: t.id }));
            setEditing(null);
            go("practice");
          } else {
            const changed = body !== editing.body;
            update((d) => ({
              ...d,
              texts: d.texts.map((t) =>
                t.id === editing.id
                  ? { ...t, title, body, updated: Date.now(), ...(changed ? { pos: 0, best: {}, items: undefined } : {}) }
                  : t,
              ),
            }));
            setEditing(null);
          }
        }}
      />
    );

  const renderText = (t: PracticeText) => {
    const list = sentencesOf(t, data.settings.splitLong);
    const n = list.length;
    const done = Object.keys(t.best).filter((k) => Number(k) < n).length;
    return (
      <li key={t.id} className={t.id === data.currentId ? "cur" : ""}>
        <button className="text-main" onClick={() => choose(t.id)}>
          <span className="title">{t.title}</span>
          <span className="preview">{list[Math.min(t.pos, n - 1)] ?? ""}</span>
          <span className="sub">
            {n} 句 · 已练 {done}
          </span>
          <span className="bar">
            <i style={{ width: `${n ? (done / n) * 100 : 0}%` }} />
          </span>
        </button>
        <div className="text-actions">
          <button className="icon-btn" onClick={() => setEditing(t)} aria-label="编辑">
            <Icon name="edit" size={18} />
          </button>
          {confirmDelete === t.id ? (
            <button
              className="icon-btn danger"
              onClick={() => {
                update((d) => {
                  const texts = d.texts.filter((x) => x.id !== t.id);
                  return { ...d, texts, currentId: d.currentId === t.id ? (texts[0]?.id ?? "") : d.currentId };
                });
                setConfirmDelete(null);
              }}
            >
              确认删除
            </button>
          ) : (
            <button className="icon-btn" onClick={() => setConfirmDelete(t.id)} aria-label="删除">
              <Icon name="trash" size={18} />
            </button>
          )}
        </div>
      </li>
    );
  };

  const groups = [
    ...PACKS.map((p) => ({ id: p.id, name: p.name, desc: p.desc, texts: data.texts.filter((t) => PACK_OF[t.id] === p.id) })),
    {
      id: "mine",
      name: "我的文本",
      desc: "你粘贴的课文、新闻、台词、雅思答案",
      texts: data.texts.filter((t) => !t.builtin && !t.bank),
    },
    {
      id: "basic",
      name: "基础练习",
      desc: "日常、会议、旅行、雅思、难点发音",
      texts: data.texts.filter((t) => t.builtin && !t.bank && !PACK_OF[t.id]),
    },
  ];
  const isOpen = (g: (typeof groups)[number]) => open[g.id] ?? g.texts.some((t) => t.id === data.currentId);

  const groupView = (g: (typeof groups)[number]) => (
    <section key={g.id} className="group-block">
      <button className={`group-head${isOpen(g) ? " open" : ""}`} onClick={() => setOpen({ ...open, [g.id]: !isOpen(g) })}>
        <span>
          <b>{g.name}</b>
          <small>{g.desc}</small>
        </span>
        <em>{g.texts.length} 篇</em>
        <Icon name="next" size={18} />
      </button>
      {isOpen(g) &&
        (g.texts.length ? (
          <ul className="texts">{g.texts.map(renderText)}</ul>
        ) : (
          <p className="lead">还没有。点右上角"粘贴新文本"添加。</p>
        ))}
    </section>
  );

  return (
    <div className="list-screen">
      <header className="screen-head">
        <h1>练习文本</h1>
        <button className="btn primary" onClick={() => setEditing("new")}>
          <Icon name="plus" size={18} /> 粘贴新文本
        </button>
      </header>
      <p className="lead">
        <b>点一篇开始跟读。</b>场景包每句都带中文。
      </p>
      {groups.slice(0, PACKS.length + 1).map(groupView)}

      <h2 className="section">
        雅思句库 <span>{bank ? `${bank.topics.reduce((a, t) => a + t.count, 0).toLocaleString()} 句 · 带中文` : ""}</span>
      </h2>
      <p className="lead">选主题和难度，每次 10 句，练完换下一组，不重复。</p>
      {bankError && <p className="error">{bankError}</p>}
      {bank && (
        <div className="topics">
          {bank.topics.map((t) => {
            const started = data.texts.filter((x) => x.bank?.topic === t.id);
            return (
              <button
                key={t.id}
                className={`topic${openTopic?.id === t.id ? " on" : ""}`}
                onClick={() => setOpenTopic(openTopic?.id === t.id ? null : t)}
              >
                <b>{t.name}</b>
                <span>{t.count.toLocaleString()} 句</span>
                {started.length > 0 && <i>进行中</i>}
              </button>
            );
          })}
        </div>
      )}
      {bank && openTopic && (
        <div className="levels card">
          <p>
            <b>{openTopic.name}</b> · 选难度
          </p>
          <div className="level-chips">
            {[ALL, ...bank.levels.map((_, i) => i)]
              .filter((lv) => lv === ALL || openTopic.levels[lv] > 0)
              .map((lv) => {
                const t = data.texts.find((x) => x.id === bankTextId(openTopic.id, lv));
                return (
                  <button key={lv} disabled={busy} onClick={() => startBank(openTopic, lv)}>
                    <b>{lv === ALL ? "全部" : bank.levels[lv]}</b>
                    <span>{lv === ALL ? openTopic.count : openTopic.levels[lv]} 句</span>
                    {t?.bank && <i>第 {t.bank.batch} 组</i>}
                  </button>
                );
              })}
          </div>
          <p className="note">A1–A2 入门，B1–B2 雅思 5.5–6.5，C1–C2 7 分以上。</p>
        </div>
      )}

      <div className="spacer" />
      {groupView(groups[groups.length - 1])}
    </div>
  );
}

function Editor({
  initial,
  onSave,
  onCancel,
}: {
  initial: PracticeText | null;
  onSave: (title: string, body: string) => void;
  onCancel: () => void;
}) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [body, setBody] = useState(initial?.body ?? "");
  const count = splitSentences(body).length;
  const finalTitle = title.trim() || body.trim().split(/\s+/).slice(0, 5).join(" ") || "未命名";
  return (
    <div className="editor">
      <header className="screen-head">
        <h1>{initial ? "编辑文本" : "新文本"}</h1>
        <button className="icon-btn" onClick={onCancel} aria-label="取消">
          <Icon name="close" />
        </button>
      </header>
      <label>
        标题（可不填）
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="例如：Unit 3 课文" />
      </label>
      <label>
        英文内容
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="把英文段落粘贴到这里…"
          rows={12}
          autoFocus={!initial}
        />
      </label>
      {initial && body !== initial.body && <p className="note">改了内容后，这篇文本的练习记录会清零。</p>}
      <div className="editor-actions">
        <span className="sub">{count} 句</span>
        <button className="btn primary" disabled={!count} onClick={() => onSave(finalTitle, body.trim())}>
          <Icon name="check" size={18} /> 保存
        </button>
      </div>
    </div>
  );
}
