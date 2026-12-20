import { test } from "node:test";
import assert from "node:assert/strict";
import { findCourses, toggleCourse, recordCourse } from "./courseFinder";
import { builtins, type Data, DEFAULT_SETTINGS, refreshBuiltins } from "./store";
import { pack, unpack } from "./backup";
const texts = builtins();

test("search across courses with Chinese, English, multiple terms, aliases and levels", () => {
  assert.equal(findCourses(texts, "战略定位").length, 4);
  assert.equal(findCourses(texts, "贷款 谈判").filter(t => t.id.startsWith("workshop-bank-")).length, 4);
  assert.equal(findCourses(texts, "ALLOCATING capital")[0].id, "workshop-allocate-1");
  assert.equal(findCourses(texts, "acquisition").some(t => t.id.startsWith("workshop-deal-")), true);
  assert.equal(findCourses(texts, "听不懂时")[0].id, "w1-clarify");
  assert.equal(findCourses(texts, "贷款 语气")[0].id, "workshop-bank-tone");
  assert.equal(findCourses(texts, "战略定位", 3)[0].id, "workshop-position-3");
  assert.equal(findCourses(texts, "nowherexxx").length, 0);
});

test("pinned and recent lessons survive backups and refresh without changing scores", () => {
  const old: Data = { version:1, settings: DEFAULT_SETTINGS, texts, currentId:texts[0].id, words:{},
    days:{}, readings:[], mistakes:{}, bankCursor:{} };
  const pinned = toggleCourse(unpack(pack(old, false)), texts[1].id);
  for (const t of texts.slice(0,10)) pinned.recentCourses = recordCourse(pinned.recentCourses, t.id);
  pinned.recentCourses = recordCourse(pinned.recentCourses, texts[4].id);
  const d = unpack(pack(pinned, false));
  assert.deepEqual(d.savedCourses,[texts[1].id]);
  assert.deepEqual(toggleCourse(d,texts[1].id).savedCourses,[]);
  assert.equal(d.recentCourses?.length,8);
  assert.equal(new Set(d.recentCourses).size,8);
  assert.equal(d.recentCourses?.[0],texts[4].id);
  assert.deepEqual(refreshBuiltins(d.texts)[1].best,texts[1].best);
  assert.throws(() => unpack(pack({...pinned,savedCourses:["a","a"]}, false)));
});
