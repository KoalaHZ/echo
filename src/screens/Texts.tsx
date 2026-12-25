import DrillLibrary from "./DrillLibrary";
import { executiveGroups } from "../content/executive";
import { useEffect, useState } from "react";
import { status, localDay, emptyPlan, dailyBudget } from "../lib/vocabulary";
import type { Tab } from "../App";
import { Icon } from "../Icon";
import {
  DAY, lessonProgress,
  dueMistakes,
  dueReviews,
  MISTAKES_TEXT_ID,
  newId,
  sentencesOf,
  WORDS_TEXT_ID,
  type PracticeText,
  type useData,
} from "../lib/store";
import { ALL, loadBankIndex, type BankIndex, type BankTopic } from "../lib/bank";
import { bankTextId, bankTitle, openBank } from "../lib/bankActions";
import { workTopics } from "../content/work-series";
import { stageName, TRACKS, WEEKLY_TEXT_ID } from "../content";
import type { Stage, Track } from "../content/types";
import { deleteSaved, playSaved } from "../lib/speech";
import { findCourses, regularCourse, toggleCourse } from "../lib/courseFinder";
import { onBack, pending } from "../lib/back";
import { splitSentences } from "../lib/text";

type Store = ReturnType<typeof useData>;

export default function Texts({ store, go, openScene }: { store: Store; go: (t: Tab) => void; openScene: (id: string) => void }) {
  const { data, update } = store;
  const [section, setSection] = useState<"work" | "all" | "mine">(pending.courseGroup?.section ?? "work");
  const [topicId, setTopicId] = useState(pending.courseGroup?.section === "work" ? pending.courseGroup.id : "");
  const topic = workTopics.find(t => t.id === topicId);
  const [query, setQuery] = useState("");
  const [stage, setStage] = useState<number>(0);
  const [editing, setEditing] = useState<PracticeText | "new" | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [bank, setBank] = useState<BankIndex | null>(null);
  const [bankError, setBankError] = useState("");
  const [openTopic, setOpenTopic] = useState<BankTopic | null>(null);
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState<Record<string, boolean>>(pending.courseGroup?.section === "all" ? {[pending.courseGroup.id]:true} : {});
  useEffect(() => {
    const group = pending.courseGroup;
    pending.courseGroup = undefined;
    if (!group) return;
    // Show the current lesson in its course list; fall back to the course heading.
    const cur = document.getElementById("course-" + data.currentId);
    if (cur) cur.scrollIntoView({ block: "center" });
    else if (group.section==="all") document.getElementById("group-"+group.id)?.scrollIntoView();
  }, []);
  const [playingReading, setPlayingReading] = useState<string | null>(null);
  const [readingError, setReadingError] = useState("");

  useEffect(() => {
    loadBankIndex().then(setBank, (e) => setBankError(String(e?.message ?? e)));
  }, []);

  function clearFilters() {
    setQuery("");
    setTopicId("");
    setStage(0);
  }
  function toTop() {
    document.querySelector("main.screen")?.scrollTo(0, 0);
  }

  useEffect(() => {
    if (editing) return onBack(() => setEditing(null));
    if (topicId.startsWith("exec-")) return onBack(()=>{setTopicId("executive");toTop();});
    if (query || stage || topicId) return onBack(() => { clearFilters(); toTop(); });
    if (section !== "work") return onBack(() => { setSection("work"); toTop(); });
  }, [editing, query, stage, topicId, section]);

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

  function choose(id: string, resume = false) {
    update((d) => ({ ...d, currentId: id, texts:d.texts.map(t=>{
      if (t.id !== id) return t;
      if (resume && !t.review) return { ...t, pos: Math.max(0, lessonProgress(t, d.settings.splitLong).next) };
      if (!t.review || t.review.step>3 || t.review.due>Date.now()) return t;
      const pos=sentencesOf(t,d.settings.splitLong).findIndex((_,i)=>!t.round?.includes(i));
      return {...t,pos:Math.max(0,pos)};
    }) }));
    go("practice");
  }

  function openMistakes() {
    update((d) => {
      const due = dueMistakes(d);
      const list = due.length ? due : Object.values(d.mistakes).sort((a, b) => a.due - b.due);
      const items = list.slice(0, 20).map((m) => ({ en: m.en, zh: m.zh, chunks: m.chunks, ref: m.key }));
      const t: PracticeText = {
        id: MISTAKES_TEXT_ID,
        title: due.length ? `错句本 · 今天复习 ${items.length} 句` : "错句本 · 提前练习",
        body: items.map((i) => i.en).join("\n"),
        items,
        pos: 0,
        best: {},
        updated: Date.now(),
      };
      const exists = d.texts.some((x) => x.id === MISTAKES_TEXT_ID);
      return { ...d, currentId: MISTAKES_TEXT_ID, texts: exists ? d.texts.map((x) => (x.id === MISTAKES_TEXT_ID ? t : x)) : [t, ...d.texts] };
    });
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

  const now = Date.now();
  const progressOf = (t: PracticeText) => lessonProgress(t, data.settings.splitLong);

  const reviewBadge = (t: PracticeText) => {
    if (!t.review) return null;
    if (t.review.step > 3) return <i className="badge done">已复习 3 次</i>;
    if (t.review.due <= now) return <i className="badge due">今天复习</i>;
    const days = Math.max(1, Math.ceil((t.review.due - now) / DAY));
    return <i className="badge">{days} 天后复习</i>;
  };

  const renderText = (t: PracticeText) => {
    const list = sentencesOf(t, data.settings.splitLong);
    const { n, done } = progressOf(t);
    const own = !t.builtin && !t.bank;
    return (
      <li key={t.id} id={"course-" + t.id} className={t.id === data.currentId ? "cur" : ""}>
        <button className="text-main" onClick={() => choose(t.id)}>
          <span className="title">{t.title}</span>
          <span className="preview">{list[Math.min(t.pos, n - 1)] ?? ""}</span>
          <span className="sub">
            {n} 句 · 已通过 {done}
            {reviewBadge(t)}
          </span>
          <span className="bar">
            <i style={{ width: `${n ? (done / n) * 100 : 0}%` }} />
          </span>
        </button>
        {!t.bank && <button className="course-star" aria-pressed={!!data.savedCourses?.includes(t.id)}
          aria-label={(data.savedCourses?.includes(t.id) ? "取消收藏 " : "收藏 ") + t.title}
          onClick={() => update(d => toggleCourse(d, t.id))}><Icon name="star" size={20} /></button>}
        {own && (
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
                    return { ...d, texts, savedCourses: d.savedCourses?.filter(id => id !== t.id),
                      recentCourses: d.recentCourses?.filter(id => id !== t.id),
                      currentId: d.currentId === t.id ? (texts[0]?.id ?? "") : d.currentId };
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
        )}
      </li>
    );
  };

  const byId = new Map(data.texts.map((t) => [t.id, t]));
  const trackTexts = (tr: Track) => tr.texts.map((c) => byId.get(c.id)).filter((t): t is PracticeText => !!t);
  const current = byId.get(data.currentId);
  const term = query.trim();
  const filtering = !!term || !!stage;
  const matches = filtering ? findCourses(data.texts, term, stage) : [];
  const mine = data.texts.filter(t => !t.builtin && !t.bank && regularCourse(t));
  const listed = (ids: string[] = []) => ids.map(id => byId.get(id)).filter((t): t is PracticeText => !!t && regularCourse(t));
  const saved = listed(data.savedCourses);
  const recent = listed(data.recentCourses);
  const inTopic = (id: string) => data.texts.filter(t => t.builtin && t.id.startsWith("workshop-" + id + "-"));
  const execGroup = executiveGroups.find(g => topicId === "exec-" + g.id);
  const general = data.texts.filter(t => t.track === "work" && !t.id.startsWith("workshop-") && !t.id.startsWith("exec-"));
  const activeList = execGroup ? listed(execGroup.lessons.map(l=>l.id)) : topic ? inTopic(topic.id) : general;
  const activeName = execGroup?.name ?? topic?.name ?? "职场通用";
  const topicGroup = (name: string, rounds: number) => (
    <section className="work-section">
      <h2>{name}</h2>
      <div className="work-grid">
        {workTopics.filter(t => t.scene.turns.length === rounds).map(t => {
          const list = inTopic(t.id);
          const completed = list.filter(item => {
            const p = progressOf(item);
            return p.n > 0 && p.done === p.n;
          }).length;
          return <button key={t.id} onClick={() => { setTopicId(t.id); toTop(); }}>
            <span>{t.name}</span>
            <small>{completed ? "已通过 " + completed + "/" + list.length : list.length + " 课"}</small>
            <Icon name="next" size={16} />
          </button>;
        })}
      </div>
    </section>
  );
  const basics = data.texts.filter((t) => t.builtin && !t.track);

  const isOpen = (id: string, texts: PracticeText[]) => open[id] ?? (id === "mine" && texts.length > 0);
  const head = (id: string, name: string, desc: string, count: number, texts: PracticeText[]) => (
    <button className={`group-head${isOpen(id, texts) ? " open" : ""}`} onClick={() => setOpen({ ...open, [id]: !isOpen(id, texts) })}>
      <span>
        <b>{name}</b>
        <small>{desc}</small>
      </span>
      <em>{count} 篇</em>
      <Icon name="next" size={18} />
    </button>
  );

  const trackView = (tr: Track) => {
    const texts = trackTexts(tr);
    const finished = texts.filter((t) => {
      const p = progressOf(t);
      return p.n > 0 && p.done >= p.n;
    }).length;
    return (
      <section key={tr.id} id={"group-"+tr.id} className="group-block">
        {head(tr.id, tr.name, `${tr.desc}${finished ? ` · 已通过 ${finished}` : ""}`, texts.length, texts)}
        {isOpen(tr.id, texts) &&
          (tr.staged === false ? (
            <ul className="texts">{texts.map(renderText)}</ul>
          ) : (
            ([1, 2, 3] as Stage[]).map((st) => {
              const list = texts.filter((t) => t.stage === st);
              if (!list.length) return null;
              return (
                <div key={st}>
                  <h3 className="stage-head">
                    <span>{stageName(tr, st)}</span>
                    <span>{list.length} 篇</span>
                  </h3>
                  <ul className="texts">{list.map(renderText)}</ul>
                </div>
              );
            })
          ))}
      </section>
    );
  };

  const groupView = (id: string, name: string, desc: string, texts: PracticeText[]) => (
    <section key={id} id={"group-"+id} className="group-block">
      {head(id, name, desc, texts.length, texts)}
      {isOpen(id, texts) &&
        (texts.length ? <ul className="texts">{texts.map(renderText)}</ul> : <p className="lead">还没有。点右上角"粘贴新文本"添加。</p>)}
    </section>
  );

  // Today: mistakes due, texts due for review, where to continue, the weekly recording.
  const due = dueMistakes(data);
  const mistakeCount = Object.keys(data.mistakes).length;
  const reviews = dueReviews(data).slice(0, 3);
  const nextUp = (["work", "life", "fluency"] as const)
    .map((id) => {
      const tr = TRACKS.find((x) => x.id === id)!;
      const t = trackTexts(tr).find((x) => {
        const p = progressOf(x);
        return p.done < p.n;
      });
      return t ? { tr, t } : null;
    })
    .filter((x): x is { tr: Track; t: PracticeText } => !!x);
  const vocab = status(data.vocabulary ?? emptyPlan(), localDay());
  const weeklyDone = data.readings.some((r) => r.saved && r.textId === WEEKLY_TEXT_ID && now - r.date < 7 * DAY);
  const readings = data.readings.filter((r) => r.saved).slice().reverse();

  return (
    <div className="list-screen">
      <header className="screen-head">
        <h1>课程</h1>
        <button className="btn primary" onClick={() => setEditing("new")}>
          <Icon name="plus" size={18} /> 粘贴新文本
        </button>
      </header>

      <div className="course-find">
        <Icon name="search" size={20} />
        <input className="course-search" type="search" aria-label="搜索课程" placeholder="搜全部课程，如 贷款、董事会、budget"
          value={query} onChange={e => { setQuery(e.target.value); setStage(0); setTopicId(""); }} />
        {query && <button aria-label="清除搜索" onClick={clearFilters}><Icon name="close" size={18} /></button>}
      </div>
      {!filtering && !topicId && current && sentencesOf(current, data.settings.splitLong).length > 0 &&
        <button className="course-continue" onClick={() => go("practice")}>
          <span className="resume-icon"><Icon name="play" size={24} /></span>
          <span><small>{Object.keys(current.best).length || current.pos ? "继续跟读" : "开始跟读"} · 第 {current.pos + 1} 句</small>
            <b>{current.title}</b></span>
          <Icon name="next" size={20} />
        </button>}
      {!term && <div className="modes course-tabs" role="group" aria-label="课程浏览">
        {([["work","职场专题"],["all","全部分类"],["mine","我的跟读"]] as const).map(([id, name]) =>
          <button key={id} aria-pressed={section === id} onClick={() => {
            clearFilters(); setSection(id); toTop();
          }}>{name}</button>)}
      </div>}
      {!term && section === "all" && <div className="modes" role="group" aria-label="课程难度">
        {["全部", "短语块", "完整句", "小段落"].map((name, i) =>
          <button key={name} aria-pressed={stage === i} onClick={() => setStage(i)}>{name}</button>)}
      </div>}
      {filtering ? <>
        <div className="course-found"><span>{term ? "全部课程" : "职场、生活和流利表达"} · {matches.length} 课</span>
          <button onClick={clearFilters}>清除筛选</button>
        </div>
        {!matches.length && <p className="lead">没有找到匹配的课。试试更短的中文或英文关键词。</p>}
        <ul className="texts">{matches.map(renderText)}</ul>
      </> : section === "work" ? topicId === "executive" ? <>
        <div className="topic-heading">
          <button onClick={()=>{setTopicId("");toTop();}}><Icon name="prev" size={18}/> 全部专题</button>
          <b>高管五种语气 · 60 课</b>
        </div>
        <p className="lead">每节两轮，共 10 句。先表明立场，再跟进细节，每轮练习五种语气。</p>
        <div className="work-grid exec-grid">{executiveGroups.map(g=><button key={g.id}
          onClick={()=>{setTopicId("exec-"+g.id);toTop();}}>
          <span>{g.name}</span><small>{g.lessons.length} 课</small><Icon name="next" size={16}/>
        </button>)}</div>
      </> : topicId ? <>
        <div className="topic-heading">
          <button onClick={() => { setTopicId(execGroup ? "executive" : ""); toTop(); }}><Icon name="prev" size={18} /> {execGroup ? "五种语气" : "全部专题"}</button>
          <b>{activeName} · {activeList.length} 课</b>
        </div>
        {topic && <p className="lead">{topic.focus}</p>}
        <ul className="texts">{activeList.map(renderText)}</ul>
        {topic && <button className="btn ghost wide work-scene" onClick={() => openScene("workshop-" + topic.id + "-2")}>
          脱稿实战 · {topic.scene.name}
        </button>}
      </> : <>
        <button className="exec-link" onClick={()=>{setTopicId("executive");toTop();}}>
          <Icon name="chat" size={22} /><span><b>高管五种语气</b>
          <small>战略、融资、并购等 10 个专题 · 60 课</small></span><Icon name="next" size={18}/>
        </button>
        {topicGroup("高管决策与谈判", 3)}
        {topicGroup("财务与日常管理", 2)}
        <button className="btn ghost wide work-scene" onClick={() => { setTopicId("general"); toTop(); }}>
          职场通用 · 开会、电话、汇报等 {general.length} 课
        </button>
      </> : section === "mine" ? <>
        <DrillLibrary store={store} practice={()=>go("practice")} />
        <h2 className="section">收藏课程 <span>{saved.length} 课</span></h2>
        {saved.length ? <ul className="texts">{saved.map(renderText)}</ul> :
          <p className="lead">点课程或跟读页的星标，把常练的课放在这里。</p>}
        {!!recent.length && <>
          <h2 className="section">最近跟读</h2>
          <ul className="texts">{recent.map(renderText)}</ul>
        </>}
        {groupView("mine", "我的文本", "自己添加的跟读内容", mine)}
      <section className="card today">
        <h2>今天练什么</h2>
        <button className="today-row" onClick={() => go("words")}>
          <span><b>每日词汇</b><small>今日新词 {vocab.added} · 已复习 {vocab.reviewed} · 已巩固 {vocab.retained}</small></span>
          <em>{vocab.reviewed >= dailyBudget ? "今日完成" : vocab.due ? vocab.due + " 词待复习" : vocab.added < vocab.limit ? "学新词" : "查看"}</em>
        </button>
        {mistakeCount > 0 && (
          <button className="today-row" onClick={openMistakes}>
            <span>
              <b>错句本</b>
              <small>{due.length ? "关键错误或低于 3 分的句子，隔 1、3、7 天复习" : `共 ${mistakeCount} 句，明天起按时提醒`}</small>
            </span>
            <em className={due.length ? "" : "ok"}>{due.length ? `${due.length} 句待复习` : "今天已清"}</em>
          </button>
        )}
        {reviews.map((t) => (
          <button key={t.id} className="today-row" onClick={() => choose(t.id)}>
            <span>
              <b>{t.title}</b>
              <small>第 {t.review!.step} 次复习：先整篇连播，再快速过一遍</small>
            </span>
            <em>复习</em>
          </button>
        ))}
        {nextUp.map(({ tr, t }) => {
          const p = progressOf(t);
          return (
            <button key={t.id} className="today-row" onClick={() => choose(t.id, true)}>
              <span>
                <b>{t.title}</b>
                <small>
                  {tr.name} · {stageName(tr, t.stage!)} · {p.done ? `已通过 ${p.done}/${p.n}` : `${p.n} 句`}
                </small>
              </span>
              <em className="ok">{p.done ? "继续" : "新"}</em>
            </button>
          );
        })}
        {!weeklyDone && (
          <button
            className="today-row"
            onClick={() => {
              pending.readAll = true;
              choose(WEEKLY_TEXT_ID);
            }}
          >
            <span>
              <b>每周录音</b>
              <small>这周还没录，点这里开始练习（10 句）</small>
            </span>
            <em>本周</em>
          </button>
        )}
        <p className="note">建议每天：新内容 15 分钟（先整篇连播听熟，再逐句跟读到 4 分）+ 复习 10 分钟 + 错句本 5 分钟。</p>
      </section>

      <h2 className="section">
        每周录音 <span>{readings.length ? `${readings.length} 段` : ""}</span>
      </h2>
      <p className="lead">在「流利连贯 · 每周录音」里用「整篇连读」录，自动保存在手机里。隔几周回听一次。</p>
      {readingError && <p className="error">{readingError}</p>}
      {readings.length > 0 && (
        <ul className="readings">
          {readings.map((r) => (
            <li key={r.id}>
              <span>
                {new Date(r.date).toLocaleDateString()} · {r.grade} 分{r.wpm ? ` · ${r.wpm} 词/分钟` : ""}
                <small>{r.title}</small>
              </span>
              <button
                className={`icon-btn${playingReading === r.id ? " on" : ""}`}
                aria-label="播放"
                onClick={async () => {
                  setReadingError("");
                  setPlayingReading(r.id);
                  try {
                    await playSaved(r.id);
                  } catch (e) {
                    setReadingError(e instanceof Error ? e.message : String(e));
                  }
                  setPlayingReading(null);
                }}
              >
                <Icon name="play" size={18} />
              </button>
              <button
                className="icon-btn"
                aria-label="删除"
                onClick={async () => {
                  if (!confirm("确认删除这段录音？")) return;
                  try { await deleteSaved(r.id); } catch { setReadingError("录音删除失败，记录已保留"); return; }
                  update((d) => ({ ...d, readings: d.readings.filter((x) => x.id !== r.id) }));
                }}
              >
                <Icon name="trash" size={18} />
              </button>
            </li>
          ))}
        </ul>
      )}

      </> : <>
      {TRACKS.map(trackView)}
      {groupView("basic", "基础练习", "日常、会议、旅行、雅思、难点发音（无中文）", basics)}

      <h2 className="section">
        雅思句库 <span>{bank ? `${bank.topics.reduce((a, t) => a + t.count, 0).toLocaleString()} 句 · 带中文` : ""}</span>
      </h2>
      <p className="lead">选主题和难度，每次 10 句，练完换下一组，不重复。适合扩词汇。</p>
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

      </>}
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
