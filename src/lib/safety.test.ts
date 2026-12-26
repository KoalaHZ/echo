import {test} from "node:test";
import assert from "node:assert/strict";
import {scoreAttempt,hasSpeech,estimatedWpm} from "./score";
import {builtins,sentencesOf,noteRound,DEFAULT_SETTINGS,type Data, type PracticeText} from "./store";
import {pack,unpack} from "./backup";
import {replaceLocal} from "./replaceLocal";

test("omitting not cannot pass a course sentence",()=>{
  const set=builtins().filter(t=>t.track).flatMap(t=>sentencesOf(t,true)).filter(s=>/\bnot\b/i.test(s));
  assert.ok(set.length>=43);
  for(const target of set) {
    const result=scoreAttempt(target,target.replace(/\bnot\b/i,""));
    assert.equal(result.passed,false,target);
    assert.ok(result.needsReview && result.band<4);
  }
});
test("finance: amount, order of magnitude, percent, direction, polarity",()=>{
  const ref="Revenue for the quarter was $12.4 million, up 6% from last year.";
  for(const [before,after] of [["12.4","12.5"],["million","billion"],["up","down"],["6%","16%"]]){
    const result=scoreAttempt(ref,ref.replace(before,after));
    assert.ok(!result.passed && result.needsReview && result.checks.length);
  }
  assert.ok(!scoreAttempt("We can sign the lease today.","We can't sign the lease today.").passed);
  assert.ok(!scoreAttempt("We will approve this payment today.","We will not approve this payment today.").passed);
  assert.equal(scoreAttempt("The cost is $300,000.","the cost is three hundred thousand dollars").grade,"5");
  assert.ok(!scoreAttempt("The cost is $300,000.","The cost is $800,000.").passed);
});
test("focus words must match, 4- cannot pass and 3- enters review",()=>{
  assert.ok(!scoreAttempt("I checked the numbers and fixed the mistake.","I check the numbers and fix the mistake.",[1,5]).passed);
  const t=scoreAttempt("we read these books","we read these");
  assert.equal(t.grade,"4-");assert.equal(t.passed,false);
  assert.ok(scoreAttempt("we read these books","we read").needsReview);
});
test("silent results and partial readings",()=>{
  assert.equal(hasSpeech("  ...  "),false);assert.equal(hasSpeech(""),false);
  const said=Array(39).fill("good").join(" ");
  assert.equal(estimatedWpm(said,30),78);
  assert.equal(scoreAttempt(said+" "+said,said).coverage,.5);
});
test("a due review needs distinct passes, not old bests or repeated last sentence",()=>{
  let t:PracticeText={...builtins()[0],best:{0:"5",1:"5",2:"5"},review:{step:1,due:1}};
  for(const j of [2,2,0]) t=noteRound(t,j,3,true,3);
  assert.equal(noteRound(t,1,3,false,3).review?.step,1);
  t=noteRound(t,1,3,true,3);
  assert.equal(t.review?.step,2);assert.deepEqual(t.round,[]);
});
test("backup handles bundled texts, own texts and audio choices, rejects incomplete input",()=>{
  const texts=builtins();
  texts.push({id:"mine",title:"test",body:"This is original.",updated:100,pos:0,best:{}});
  const d:Data={version:1,texts,currentId:texts[0].id,words:{},settings:DEFAULT_SETTINGS,days:{},bankCursor:{},mistakes:{},
    readings:[{id:"ra1",date:1,textId:"mine",title:"abc",grade:"4",accuracy:.8,saved:true}]};
  assert.equal(unpack(pack(d,true)).readings[0].saved,true);
  assert.equal(unpack(pack(d,false)).readings[0].saved,false);
  assert.ok(d.readings[0].saved);
  assert.throws(()=>unpack('{"app":"echo","version":1,"exported":1,"data":{}}'));
  assert.throws(()=>unpack(pack(d,true).replace("ra1","../bad")));
});
test("reject a failed write without losing original progress",()=>{
  const m=new Map([["a","old"]]);
  Object.defineProperty(globalThis,"localStorage",{configurable:true,value:{getItem:(k:string)=>m.get(k)??null,
    setItem:(k:string,v:string)=>{if(k==="a")throw Error("quota");m.set(k,v)},removeItem:(k:string)=>m.delete(k)}});
  assert.throws(()=>replaceLocal(["a"],["new"],"undo"));
  assert.equal(m.get("a"),"old");
});

test("reading guides preserve earlier backups and round-trip with scores",()=>{
  const text = {...builtins()[0],best:{0:"4+"}};
  const d:Data={version:1,texts:[text],currentId:text.id,words:{},settings:{...DEFAULT_SETTINGS,marks:false},
    days:{},bankCursor:{},mistakes:{},readings:[],readingMs:{"2026-12-25":600000}};
  assert.equal(unpack(pack(d,false)).settings.marks,false);
  d.settings = {...d.settings,marks:true,detailedMarks:true};
  const restored = unpack(pack(d,false));
  assert.equal(restored.settings.detailedMarks,true);
  assert.equal(restored.texts[0].best[0],"4+");
  assert.deepEqual(restored.readingMs,d.readingMs);
  assert.throws(()=>unpack(pack(d,false).replace('"detailedMarks":true','"detailedMarks":1')));
});
