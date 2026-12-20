import { useState } from "react";
import { Icon } from "../Icon";
import { folders, savePhrase, startDrill, weakest } from "../lib/drills";
import type { useData } from "../lib/store";

type Props = {store:ReturnType<typeof useData>; practice:()=>void};

export default function DrillLibrary({store:{data, update}, practice}:Props) {
  const [view, setView] = useState<"weak" | "phrases" | null>(null);
  const [folder, setFolder] = useState("");
  const [editing, setEditing] = useState("");
  const [custom, setCustom] = useState("");
  const [filter, setFilter] = useState("");
  const phrases = data.phrases ?? [];
  const weak = weakest(data.weakLines);
  const categories = [...new Set(phrases.map(p=>p.folder))];
  const active = categories.includes(folder) ? folder : "";
  const shown = phrases.filter(p=>(!active || p.folder===active) &&
    [p.en,p.zh,p.folder].join(" ").toLowerCase().includes(filter.trim().toLowerCase()));
  const isWeak = view === "weak";
  const lines = isWeak ? weak : shown;
  const title = isWeak ? "薄弱句强化" : active || "我的表达库";
  const start = (pos:number) => {
    update(d=>startDrill(d,title,lines,pos));
    practice();
  };
  return <section className="library">
    <div className="library-tabs">
      {(["phrases","weak"] as const).map(v=><button key={v} aria-pressed={v===view}
        onClick={()=>{setView(v===view ? null : v);setEditing("");}}>
        <Icon name={v==="weak"?"target":"book"} size={18}/>
        {v==="weak" ? "薄弱句" : "我的表达库"}
        <b>{v==="weak" ? data.weakLines?.length ?? 0 : phrases.length}</b>
      </button>)}
    </div>
    {view && <div className="card library-panel">
      {isWeak ? <p className="note">优先练关键内容出错和多次未通过的句子。每次最多 10 句，连续通过两次移出。错句本仍按原计划复习。</p> :
        !!phrases.length && <>
          <input type="search" aria-label="搜索收藏句" placeholder="搜索收藏句或分组" value={filter}
            onChange={e=>setFilter(e.target.value)} />
          <div className="folder-list">
            {["", ...categories].map(cat=><button key={cat} aria-pressed={cat===active} onClick={()=>setFolder(cat)}>
              {cat || "所有分组"}</button>)}
          </div>
        </>}
      {!lines.length ? <p className="note">{isWeak ? "目前没有薄弱句。" : phrases.length ?
        "没有匹配的收藏句。" : "在跟读页点「收藏本句」，就能在这里分组练习。"}</p> :
        <button className="btn primary wide" onClick={()=>start(0)}>跟读{isWeak ? "薄弱句" : "所选表达"} · {lines.length} 句</button>}
      {lines.map((p,i)=><div key={p.en} className="phrase-line">
        <button onClick={()=>start(i)}><b>{p.en}</b><small>{p.zh}</small></button>
        {"folder" in p ? <>
          <div className="phrase-actions">
            <button onClick={()=>{setEditing(editing===p.en ? "" : p.en);setCustom("");}}>{p.folder} · 更改分组</button>
            <button onClick={()=>{
              if (confirm("从表达库移除这句话？")) update(d=>({...d,phrases:d.phrases?.filter(x=>x.en!==p.en)}));
            }}>移除</button>
          </div>
          {editing===p.en && <form onSubmit={e=>{
            e.preventDefault();
            if (custom.trim()) {update(d=>savePhrase(d,p,custom));setEditing("");setFolder(custom.trim());}
          }}>
            <div className="folder-list">
              {[...new Set([...folders, ...categories])].map(f=><button type="button" key={f}
                aria-pressed={p.folder===f} onClick={()=>{update(d=>savePhrase(d,p,f));setFolder(f);setEditing("");}}>{f}</button>)}
            </div>
            <div className="custom-folder"><input maxLength={24} value={custom} placeholder="自定义分组"
              onChange={e=>setCustom(e.target.value)} /><button className="btn primary" disabled={!custom.trim()}>保存</button></div>
          </form>}
        </> : <small>{p.critical ? "关键内容需核对 · " : ""}未通过 {p.misses} 次 · 连续通过 {p.streak}/2</small>}
      </div>)}
    </div>}
  </section>;
}
