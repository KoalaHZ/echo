import {test} from "node:test";
import assert from "node:assert/strict";
import {lessonOrder,openNextLesson} from "./lessonOrder";
import {builtins,refreshBuiltins,DEFAULT_SETTINGS,type Data} from "./store";

const texts = builtins();
const byId = (id:string)=>texts.find(t=>t.id===id)!;
test("every built-in has a finite, same-topic sequence",()=>{
  const groups = new Set<string[]>();
  for(const t of texts){
    const order = lessonOrder(t)!;
    groups.add(order.group.ids);
    assert.equal(order.group.ids[order.index],t.id);
    if(order.next){
      const next = lessonOrder(byId(order.next))!;
      assert.equal(next.group,order.group);
      assert.equal(next.index,order.index+1);
    } else assert.equal(order.index,order.group.ids.length-1);
  }
  assert.equal([...groups].flat().length,texts.length);
  assert.deepEqual(lessonOrder(byId("workshop-bank-1"))!.group.ids,
    ["workshop-bank-1","workshop-bank-2","workshop-bank-3","workshop-bank-tone"]);
  assert.equal(lessonOrder(byId("exec-funding-spread"))?.next,"exec-funding-lock");
  assert.equal(lessonOrder(byId("exec-funding-offer"))!.next,undefined);
  assert.equal(lessonOrder({...texts[0],builtin:false}),undefined);
  assert.equal(lessonOrder({...texts[0],bank:{topic:"other",level:1,batch:1}}),undefined);
});
test("open only once and reset only the destination cursor",()=>{
  const from = {...byId("workshop-bank-1"),pos:9};
  const to = {...byId("workshop-bank-2"),pos:7,best:{3:"4+"}};
  const d:Data = {version:1, settings:DEFAULT_SETTINGS, texts:[from,to],
    currentId:from.id,words:{},days:{},bankCursor:{},mistakes:{},readings:[],savedCourses:[to.id]};
  const result=openNextLesson(d,from.id);
  assert.deepEqual(result,{...d,currentId:to.id,texts:[from,{...to,pos:0}]});
  assert.equal(openNextLesson(result,from.id),result);
  assert.equal(openNextLesson(result,to.id),result);
});
test("append-only upgrade retains scores, position and review state",()=>{
  const course=byId("exec-funding-spread");
  const old={...course,items:course.items!.slice(0,5),body:course.body.split("\n").slice(0,5).join("\n"),
    pos:4,best:{1:"4+"},round:[1],review:{step:1,due:1234}};
  const upgrade=(body:string)=>refreshBuiltins([{...old,body}]).find(t=>t.id===old.id)!;
  assert.deepEqual(upgrade(old.body),{...old,body:course.body,items:course.items});
  assert.deepEqual(upgrade(old.body.slice(0,-2)).best,{});
});
