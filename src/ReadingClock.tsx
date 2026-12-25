import { useEffect, useState } from "react";
import { Icon } from "./Icon";
import { onBack } from "./lib/back";
import { clock, dateKey, level, readingWeek, type ReadingDays } from "./lib/readingTime";
import "./reading-clock.css";

const weekdays = ["周一","周二","周三","周四","周五","周六","周日"];
const shortDate = (key: string) => key.slice(5).replace("-", "/");

export default function ReadingClock({ days = {}, speaking, busy }: {
  days?: ReadingDays; speaking?: number; busy: boolean;
}) {
  const [now, setNow] = useState(Date.now);
  const [offset, setOffset] = useState<number | null>(null);
  const opened = offset !== null && !busy;
  useEffect(() => {
    let timer: number;
    function refresh() {
      window.clearTimeout(timer);
      const time = Date.now();
      setNow(time);
      const midnight = new Date(time).setHours(24,0,0,0);
      timer = window.setTimeout(refresh, Math.min(midnight-time, speaking ? 500 : 60000));
    }
    refresh();
    document.addEventListener("visibilitychange", refresh);
    return () => { clearTimeout(timer); document.removeEventListener("visibilitychange", refresh); };
  }, [speaking]);
  useEffect(() => {
    if (busy) setOffset(null);
    if (opened) return onBack(() => setOffset(null));
  }, [busy, opened]);

  const key = dateKey(new Date(now));
  const today = days[key] ?? 0;
  const week = readingWeek(days, now, offset ?? 0);
  const date = week.days[0].key;
  const previous = Object.keys(days).some(k => k < date);
  const target = [10,20,30].find(n => n * 60000 > today);
  const live = speaking !== undefined;
  return <>
    <button className="reading-clock" aria-label="查看朗读时长" disabled={busy}
      onClick={() => { setNow(Date.now()); setOffset(0); }}>
      <span>今日 <b>{clock(today)}</b></span>
      <span className="reading-level">{live ? "本次 " + clock(Math.max(0, now-speaking)) : level(today)}</span>
      <span>本周 <b>{clock(opened ? readingWeek(days,now).total : week.total)}</b></span>
      {!busy && <Icon name="next" size={15} />}
    </button>
    {opened && <div className="sheet-backdrop" onClick={() => setOffset(null)}>
      <section className="sheet reading-sheet" role="dialog" aria-modal="true" aria-label="朗读时长"
        onClick={event => event.stopPropagation()}>
        <div className="sheet-grip" />
        <header><h2>朗读时长</h2><button className="icon-btn" aria-label="关闭时长统计" onClick={() => setOffset(null)}><Icon name="close" /></button></header>
        <div className="reading-today">
          <div>今日 <strong>{clock(today)}</strong> <b>{level(today)}</b></div>
          {target ? <small>再读 {clock(target * 60000 - Math.floor(today/1000)*1000)} 达到{level(target*60000)}</small> : <small>已完成今日 30 分钟目标</small>}
        </div>
        <div className="reading-targets">{[10,20,30].map(n => <div key={n}>
          <div><i style={{width: Math.max(0, Math.min(100, (today/60000-n+10)*10)) + "%"}} /></div>
          {n} 分钟 · {level(n*60000)}
        </div>)}</div>
        <div className="reading-week">
          <button aria-label="上一周" disabled={!previous} onClick={() => setOffset(offset-1)}><Icon name="prev" size={18}/></button>
          <b>{date.slice(0,4)} 年 {shortDate(date)} – {shortDate(week.days[6].key)}</b>
          <button aria-label="下一周" disabled={!offset} onClick={() => setOffset(offset+1)}><Icon name="next" size={18}/></button>
        </div>
        <div className="reading-total"><span>{offset ? "该周" : "本周"}合计 <b>{clock(week.total)}</b></span>
          <span>达标 {week.days.filter(d=>d.ms>=600000).length} / 7 天</span></div>
        <ol>{week.days.map(({key: day,ms},i) => <li key={day} aria-current={day===key ? "date" : undefined}>
          <span>{weekdays[i]} <small>{shortDate(day)}</small></span>
          <div><i style={{width: Math.min(100, ms/18000) + "%"}} /></div>
          <b>{day>key ? "—" : clock(ms)}</b>
          <span>{ms ? level(ms) : "—"}</span>
        </li>)}</ol>
        <p className="note">按手机当地时间统计，零点换日，周一开始新一周。逐句跟读和整篇连读在识别到语音后计入，包含自然停顿。听示范、回放和等待不计时。</p>
      </section>
    </div>}
  </>;
}
