import { useState } from "react";
import type { Tab } from "../App";
import { Icon } from "../Icon";
import { newId, type PracticeText, type useData } from "../lib/store";
import { splitSentences } from "../lib/text";

type Store = ReturnType<typeof useData>;

export default function Texts({ store, go }: { store: Store; go: (t: Tab) => void }) {
  const { data, update } = store;
  const [editing, setEditing] = useState<PracticeText | "new" | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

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
                  ? { ...t, title, body, updated: Date.now(), ...(changed ? { pos: 0, best: {} } : {}) }
                  : t,
              ),
            }));
            setEditing(null);
          }
        }}
      />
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
        <b>点一篇开始跟读。</b>也可以粘贴任何英文段落（课文、新闻、台词、雅思答案），会自动拆成一句一句来练。
      </p>
      <ul className="texts">
        {data.texts.map((t) => {
          const list = splitSentences(t.body, data.settings.splitLong ? 14 : 0);
          const n = list.length;
          const done = Object.keys(t.best).filter((k) => Number(k) < n).length;
          return (
            <li key={t.id} className={t.id === data.currentId ? "cur" : ""}>
              <button className="text-main" onClick={() => choose(t.id)}>
                <span className="title">{t.title}</span>
                <span className="preview">{list[Math.min(t.pos, n - 1)] ?? ""}</span>
                <span className="sub">
                  {n} 句 · 已练 {done}
                  {t.builtin ? " · 内置" : ""}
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
        })}
      </ul>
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
