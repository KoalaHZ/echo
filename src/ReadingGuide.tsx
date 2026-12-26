import { Fragment, useEffect, useRef, useState } from "react";
import { onBack } from "./lib/back";
import { stressLookup } from "./lib/dict";
import { guideMode, sentenceCues } from "./lib/prosody";
import type { Score } from "./lib/score";
import type { useData } from "./lib/store";
import { words } from "./lib/text";
import { syllable } from "./lib/syllable";
import { Icon } from "./Icon";
import "./reading-guide.css";

type Store = ReturnType<typeof useData>;
const modes = {
  detail: ["精读","重读词、连读和停顿，另标词内重音、轻读和语调"],
  rhythm: ["跟读","只看重读词、连读和停顿"],
  plain: ["自然","只看英文原文"],
  result: ["评分","查看刚才的识别结果和需要再练的词"],
} as const;
type Mode = keyof typeof modes;

// Results have priority after each take. Switching back to hints never discards a score.
export function useGuide(store:Store, score:Score|null, busy:boolean) {
  const [review, setReview] = useState<Score|null>(null);
  const [open,setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const mode = score && score !== review ? "result" : guideMode(store.data.settings);
  useEffect(() => {
    if (!open) return;
    if (busy) { setOpen(false); return; }
    const el = dialog.current!;
    el.showModal();
    const off = onBack(() => setOpen(false));
    return () => { off(); el.close(); };
  },[open,busy]);
  function choose(next:Mode) {
    if (next !== "result") {
      store.update(d => ({...d,settings:{...d.settings,marks:next !== "plain",
        detailedMarks:next === "plain" ? d.settings.detailedMarks : next === "detail"}}));
    }
    setReview(next === "result" ? null : score);
    setOpen(false);
  }
  const picker = <>
    <button className="guide-picker" aria-label={"朗读标记，当前"+modes[mode][0]} aria-haspopup="dialog"
      disabled={busy} onClick={() => setOpen(true)}>
      {modes[mode][0]}<Icon name="next" size={15}/>
    </button>
    {open && <dialog ref={dialog} aria-label="朗读标记" className="guide-sheet"
      onCancel={e=>{e.preventDefault(); setOpen(false);}}
      onClick={e=>{if(e.target===e.currentTarget) setOpen(false);}}>
      <div>
        <header><h2>朗读标记</h2><button className="icon-btn" aria-label="关闭标记设置" onClick={()=>setOpen(false)}><Icon name="close"/></button></header>
        <div className="guide-example">
          <p lang="en">Could you <strong>waive</strong> the <strong>pre<span className="syllable">pay</span>ment</strong> fee? ↗</p>
          <b>粗体</b> 重读词　<span className="syllable">金线</span> 词内重音　浅色 轻读<br/>
          ‿ 连读　/ 停顿　↗ 升调　↘ 降调
        </div>
        {(Object.keys(modes) as Mode[]).filter(m=>m!=="result" || score).map(m=>
          <button key={m} className="guide-option" aria-pressed={m===mode} onClick={()=>choose(m)}>
            <span>{modes[m][0]}<small>{modes[m][1]}</small></span>
            {m===mode && <Icon name="check" size={20}/>}
          </button>)}
        <p className="note">单句和整篇共用设置。标注为建议读法，词内重音仅标部分多音节词。实际节奏请听示范。</p>
      </div>
    </dialog>}
  </>;
  return {mode,picker} as const;
}

type Props = {
  line:string; mode:Mode; score?:Score|null; offset?:number;
  focusAt?:number; chunks?:number[]; sounds?:boolean; faded?:boolean;
  onWord?:(text:string,heard?:string)=>void;
};

// The same renderer for one sentence and each line within a longer reading.
// A separate wrapper keeps a partially underlined word together in flex buttons.
export function GuidedLine({line,mode,score,offset=0,focusAt,chunks,sounds,faded,onWord}:Props) {
  const [ipa,setIpa] = useState<(word:string)=>string>(()=>()=>"");
  useEffect(()=>{
    if(mode!=="detail") return;
    let alive=true;
    stressLookup().then(fn=>{if(alive) setIpa(()=>fn);}).catch(()=>{});
    return ()=>{alive=false;};
  },[mode]);
  const cues = mode==="detail" || mode==="rhythm" ? sentenceCues(line) : [];
  const tokens=words(line);
  const detail = mode==="detail";
  return <>{tokens.map((word,i)=>{
    const scored = score?.words[offset+i];
    const item = mode==="result" ? scored : undefined;
    const cue = cues[i];
    const chunk = mode!=="plain" && chunks?.includes(i);
    const hidden = faded && i%2===1;
    const cls = ["w",item?.status ?? "plain",
      chunk && (sounds?"target":"chunk"),
      chunk && chunks?.includes(i+1) && !cue?.pause && "chunk-join",
      focusAt===i && "contrast-word", (focusAt===undefined ? cue?.focus : focusAt===i) && "stress",
      detail && cue?.weak && focusAt!==i && "weak",
    ].filter(Boolean).join(" ");
    const [a,b,c] = detail && !hidden ? syllable(word,ipa(word)) : [word,"",""];
    const content = <span>{hidden ? "____" : b ? <>{a}<span className="syllable">{b}</span>{c}</> : word}</span>;
    const title = item?.heard ? "听成了："+item.heard : undefined;
    return <Fragment key={i}>{i>0 && " "}<span className="wwrap">
      {onWord ? <button className={cls} onClick={()=>onWord(word,scored?.heard)} title={title}>
        {content}{item?.heard && <small>{item.heard}</small>}
      </button> : <span className={cls} title={title}>{content}</span>}
      {cue?.link && <i aria-hidden="true" className="link">‿</i>}
      {detail && cue?.tone && <i aria-hidden="true" className="intonation">{cue.tone}</i>}
      {cue?.pause && <i aria-hidden="true" className="pause">/</i>}
    </span></Fragment>;
  })}</>;
}
