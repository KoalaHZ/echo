import { useState } from "react";
import { registerPlugin } from "@capacitor/core";
import { pack, unpack } from "./lib/backup";
import { restoreProgress, undoRestore, type Data } from "./lib/store";
import { deleteSaved } from "./lib/speech";

export const files = registerPlugin<{
  save(o:{text:string}): Promise<void>;
  open(): Promise<{text:string}>;
  applyAudio(): Promise<Record<string,string>>;
  clearAudio(): Promise<void>;
  cancelRestore(): Promise<void>;
}>("LocalBackup");

export default function Backups({data}:{data:Data}) {
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  async function run(action:"all"|"progress"|"restore"|"undo") {
    if (busy) return;
    setBusy(true);
    setMessage("");
    let added:string[]=[];
    try {
      if (action==="undo") {
        if (!confirm("回到上一次导入前？之后的更改将被覆盖。")) return;
        undoRestore();
      } else if (action==="restore") {
        const restored=unpack((await files.open()).text);
        const audio=restored.readings.filter(r=>r.saved);
        if (!confirm("将替换当前进度。备份包含 "+Object.keys(restored.days).length+" 天学习记录、"+
            Object.keys(restored.mistakes).length+" 条错句和 "+audio.length+" 段录音。保留一次撤销。")) return;
        const ids=await files.applyAudio();
        added=Object.values(ids);
        if (audio.length!==added.length || audio.some(r=>!ids[r.id])) throw Error("录音清单不一致");
        for (const r of audio) r.id=ids[r.id];
        restoreProgress(restored);
        added=[];
      } else {
        await files.save({text:pack(data,action==="all")});
        setMessage("已导出。请在新设备上先检查恢复结果。");
        return;
      }
      location.reload();
    } catch(e) {
      for(const id of added) await deleteSaved(id).catch(()=>{});
      setMessage(e instanceof Error ? e.message : "操作已取消或未完成");
    } finally {
      if(action==="restore") await files.cancelRestore().catch(()=>{});
      setBusy(false);
    }
  }
  return <section className="group">
    <h2>本机备份</h2>
    <p className="note">ZIP 文件未加密，请存到私人位置。完整备份含已保存录音（合计最多 512 MB）。仅进度备份不含声音。</p>
    <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
      <button className="btn primary" disabled={busy} onClick={()=>run("all")}>完整备份</button>
      <button className="btn ghost" disabled={busy} onClick={()=>run("progress")}>仅备份进度</button>
      <button className="btn ghost" disabled={busy} onClick={()=>run("restore")}>恢复备份</button>
      <button className="btn ghost" disabled={busy} onClick={()=>run("undo")}>撤销导入</button>
    </div><p className="note" role="status">{busy?"处理中，请稍候…":message}</p>
  </section>;
}
