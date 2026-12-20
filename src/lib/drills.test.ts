import { test } from "node:test";
import assert from "node:assert/strict";
import { afterAttempt, DRILL_ID, savePhrase, startDrill, updateWeak, weakest } from "./drills";
import { type Data, DEFAULT_SETTINGS, undoAttempt } from "./store";
import { pack, unpack } from "./backup";
import { findCourses } from "./courseFinder";
const d:Data = {version:1, settings:DEFAULT_SETTINGS, texts:[{id:"a",title:"Test",pos:0,best:{},updated:1,body:"One."}],
 currentId:"a",words:{},days:{},bankCursor:{},mistakes:{},readings:[]};
const one = {en:"One.", zh:"一。"};
const two = {en:"Two."};

test("auto preserves legacy retries, respects exact counts, and stops on unresolved critical errors",()=>{
  assert.equal(afterAttempt(1,1,true,false),"next");
  assert.equal(afterAttempt(1,2,false,false),"retry");
  assert.equal(afterAttempt(1,3,false,false),"next");
  for (const n of [2,3,5]) {
    assert.equal(afterAttempt(n,n-1,true,false),"retry");
    assert.equal(afterAttempt(n,n,true,false),"next");
    assert.equal(afterAttempt(n,Math.min(n,3),false,true),"check");
  }
});
test("weak sentences rank critical misses first, retire after consecutive passes, and undo cleanly",()=>{
  let list=updateWeak([],one,false,false);
  list=updateWeak(list,one,false,false);
  list=updateWeak(list,two,false,true);
  assert.deepEqual(weakest(list).map(x=>x.en),[two.en,one.en]);
  const prior={...d,weakLines:list};
  list=updateWeak(list,one,true,false);
  list=updateWeak(list,one,false,false);
  list=updateWeak(list,one,true,false);
  assert.equal(list[0].misses,3);
  assert.equal(list[0].streak,1);
  list=updateWeak(list,one,true,false);
  assert.equal(list.length,1);
  const pinned=savePhrase({...d,weakLines:list},one);
  const undone=undoAttempt(pinned,prior);
  assert.deepEqual(undone.weakLines,prior.weakLines);
  assert.equal(undone.phrases![0].en,one.en);
});
test("personal lists preserve old courses, stay out of global results and survive migration",()=>{
  let local=savePhrase(savePhrase(unpack(pack(d,false)),one),one,"对外报价");
  assert.equal(local.phrases!.length,1);
  local=startDrill(local,"对外报价",local.phrases!);
  local.settings={...local.settings,lineRepeats:3,courseRepeats:0,fadePrompt:true};
  local.weakLines=updateWeak([],two,false,true);
  const imported=unpack(pack(local,true));
  assert.equal(imported.texts.length,2);
  assert.equal(imported.phrases![0].folder,"对外报价");
  assert.equal(imported.settings.courseRepeats,0);
  assert.equal(imported.weakLines![0].en,two.en);
  assert.equal(imported.currentId,DRILL_ID);
  assert.deepEqual(findCourses(imported.texts,"One").map(t=>t.id),["a"]);
  assert.equal(startDrill(imported,"Second",[two]).texts.length,2);
  assert.throws(()=>pack({...d,settings:{...d.settings,lineRepeats:0}},false));
  assert.throws(()=>pack({...d,settings:{...d.settings,courseRepeats:-1}},false));
  assert.throws(()=>pack({...d,phrases:[{en:"empty",folder:""}]},false));
});
