/** Only committed, local calendar totals are persisted. A score can be undone without undoing time spoken. */
export type ReadingDays = Record<string, number>;
export type ReadingSpan = { start: number; ms: number };
const pad = (n: number) => String(n).padStart(2, "0");
export const dateKey = (d: Date) => [d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join("-");
export const validKey = (key: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(key) && dateKey(new Date(key + "T12:00:00")) === key;

export function readingSpan(start?: number, end?: number, seconds?: number): ReadingSpan | undefined {
  const ms = seconds !== undefined ? Math.round(seconds * 1000) :
    start !== undefined && end !== undefined ? end - start : 0;
  if (!Number.isSafeInteger(ms) || ms <= 0 || ms > 122000) return;
  const from = start ?? (end === undefined ? undefined : end - ms);
  if (from !== undefined && Number.isSafeInteger(from)) return { start: from, ms };
}

export function addReading(days: ReadingDays = {}, span: ReadingSpan): ReadingDays {
  const result = { ...days };
  const end = span.start + span.ms;
  for (let at = span.start; at < end;) {
    const d = new Date(at);
    const key = dateKey(d);
    const next = Math.min(end, d.setHours(24, 0, 0, 0));
    result[key] = (result[key] ?? 0) + next - at;
    at = next;
  }
  return result;
}

export function readingWeek(totals: ReadingDays = {}, now: number, offset = 0) {
  const d = new Date(now);
  d.setHours(12,0,0,0);
  d.setDate(d.getDate() - (d.getDay() + 6) % 7 + 7 * offset);
  const days = Array.from({length:7}, () => {
    const key = dateKey(d);
    d.setDate(d.getDate() + 1);
    return { key, ms: totals[key] ?? 0 };
  });
  return { days, total:days.reduce((sum, day) => sum + day.ms, 0) };
}

export function level(ms: number) {
  return ms >= 1800000 ? "优秀" : ms >= 1200000 ? "良好" : ms >= 600000 ? "基本" : "积累中";
}
export function clock(ms: number) {
  const s = Math.floor(ms / 1000);
  return (s >= 3600 ? Math.floor(s/3600) + ":" : "") + pad(Math.floor(s/60)%60) + ":" + pad(s%60);
}

export const kinds = ["single","passage","shadow"] as const;
type Kind = typeof kinds[number];
type Detail = Record<Kind,number> & { lines:number; passages:number; shadows:number };
export type DailyDetail = Record<string,Detail>;
const empty = ():Detail=>({single:0,passage:0,shadow:0,lines:0,passages:0,shadows:0});

// The time is split at midnight. Each successful recording counts once, on its start day.
export function recordTime<T extends { readingMs?:ReadingDays; readingDetail?:DailyDetail }>(
  d:T, span:ReadingSpan, kind:Kind
):T {
  const readingDetail = {...d.readingDetail};
  const start = dateKey(new Date(span.start));
  const unit = kind==="single" ? "lines" : kind==="passage" ? "passages" : "shadows";
  for(const [day,ms] of Object.entries(addReading({},span))){
    const row = {...empty(),...readingDetail[day]};
    row[kind]+=ms;
    if(day===start) row[unit]++;
    readingDetail[day]=row;
  }
  return {...d,readingMs:addReading(d.readingMs,span),readingDetail};
}

export function activity(totals:ReadingDays, details:DailyDetail, now:number, offset=0) {
  const week=readingWeek(totals,now,offset);
  const sum=empty();
  for(const {key} of week.days){
    const row=details[key];
    if(row) for(const k of Object.keys(sum) as (keyof Detail)[]) sum[k]+=row[k];
  }
  const date=new Date(now);
  date.setHours(12,0,0,0);
  if(!totals[dateKey(date)]) date.setDate(date.getDate()-1);
  let streak=0;
  while((totals[dateKey(date)]??0)>0){
    streak++;
    date.setDate(date.getDate()-1);
  }
  return {sum,streak,legacy:Math.max(0,week.total-sum.single-sum.passage-sum.shadow)};
}
