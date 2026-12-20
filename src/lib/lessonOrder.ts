import { TRACKS } from "../content";
import { executiveGroups } from "../content/executive";
import { workTopics, workSeries } from "../content/work-series";
import { SAMPLES } from "../samples";
import type { PracticeText, Data } from "./store";

export type LessonGroup = {section:"work"|"all"; id:string; name:string; ids:string[]};
const groups: LessonGroup[] = [
  ...executiveGroups.map(g=>({section:"work" as const, id:"exec-"+g.id, name:g.name, ids:g.lessons.map(t=>t.id)})),
  ...workTopics.map(g=>({section:"work" as const,id:g.id, name:g.name,
    ids:workSeries.filter(t=>t.id.startsWith("workshop-"+g.id+"-")).map(t=>t.id)})),
];
for (const tr of TRACKS) {
  const work = tr.id==="work";
  const courses = tr.texts.filter(t=>!t.id.startsWith("exec-") && !t.id.startsWith("workshop-"));
  // General work uses the same sequence as 职场通用. Other categories follow their displayed order.
  if (!work && tr.staged!==false) courses.sort((a,b)=>a.stage-b.stage);
  groups.push({section:work?"work":"all", id:work?"general":tr.id,
    name:work?"职场通用":tr.name,ids:courses.map(t=>t.id)});
}
groups.push({section:"all",id:"basic",name:"基础练习",ids:SAMPLES.map(t=>t.id)});
const lookup = new Map(groups.flatMap(g=>g.ids.map((id,index)=>[id,{group:g,index}] as const)));

export function lessonOrder(text:PracticeText | undefined) {
  if (!text?.builtin || text.bank) return;
  const entry = lookup.get(text.id);
  if (!entry) return;
  const {group,index} = entry;
  return {group,index,next:group.ids[index+1] as string|undefined};
}

export function openNextLesson(data:Data, from:string) {
  if (data.currentId !== from) return data;
  const id = lessonOrder(data.texts.find(t=>t.id===from))?.next;
  if (!id || !data.texts.some(t=>t.builtin && t.id===id)) return data;
  return {...data,currentId:id,texts:data.texts.map(t=>t.id===id ? {...t,pos:0} : t)};
}
