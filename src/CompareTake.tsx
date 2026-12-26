import { useEffect, useRef, useState } from "react";
import { compareTake, playbackOwner, stopSpeaking, type Accent } from "./lib/speech";
import { Icon } from "./Icon";

/** No recording or rescoring. An outside play/record action cancels the sequence. */
export default function CompareTake({lines,accent,rate,onError}:{
  lines:string[];accent:Accent;rate:number;onError:(s:string)=>void;
}) {
  const [stage,setStage]=useState("");
  const owner=useRef(-1);
  const active=useRef(0);
  const playing=useRef(false);
  function stop() {
    active.current++;
    if(playing.current && owner.current===playbackOwner()) void stopSpeaking();
    playing.current=false;
    setStage("");
  }
  useEffect(()=>{
    const hide=()=>{if(document.hidden) stop();};
    document.addEventListener("visibilitychange",hide);
    return ()=>{document.removeEventListener("visibilitychange",hide);stop();};
  },[]);
  async function toggle(){
    if(playing.current){stop();return;}
    const id=++active.current;
    playing.current=true;
    owner.current=playbackOwner()+1;
    try {
      await compareTake(lines,accent,rate,s=>{if(active.current===id)setStage(s);});
    } catch(e) {
      if(active.current===id)onError(e instanceof Error?e.message:String(e));
    } finally {
      if(active.current===id){playing.current=false;setStage("");}
    }
  }
  return <button className={'btn ghost compare-take'+(stage?' active':'')} onClick={toggle}
    aria-label={stage?"停止原声对比":"原声对比"}>
    <Icon name={stage?"stop":"headphones"} size={16}/>{stage || "原声对比"}
  </button>;
}
