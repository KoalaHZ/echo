import { extendText } from "./extensions";
import { executiveLessons } from "./executive";
/**
 * All built-in practice content, by track. Order inside a track = suggested order of study.
 * Everything is original writing, except poems and quotations (public domain, credited) and
 * the traditional nursery rhymes.
 */
import type { Stage, Track } from "./types";
import { workSeries } from "./work-series";
import { WORK_CORE } from "./work-core";
import { LIFE_CORE } from "./life-core";
import { KIDS_CORE } from "./kids-core";
import { WORK_1, WORK_2, WORK_3 } from "./work";
import { LIFE_1, LIFE_2, LIFE_3 } from "./life";
import { FLUENCY } from "./fluency";
import { SOUNDS } from "./sounds";
import { POEMS } from "./poems";

const originalTracks: Track[] = [
  {
    id: "work",
    name: "职场沟通",
    desc: "会议、汇报、审计、银行、租约和门店经营",
    texts: [...WORK_1, ...WORK_CORE, ...WORK_2, ...WORK_3, ...workSeries, ...executiveLessons],
  },
  {
    id: "life",
    name: "新加坡生活",
    desc: "吃饭、购物、出行、看病、办事、朋友邻居",
    texts: [...LIFE_1, ...LIFE_CORE, ...LIFE_2, ...LIFE_3],
  },
  {
    id: "fluency",
    name: "流利连贯",
    desc: "争取思考时间、连接词、讲经过、表达观点、小段独白",
    texts: FLUENCY,
  },
  {
    id: "sounds",
    name: "发音专项",
    desc: "按对听懂影响从大到小排序：词尾辅音 → 长短元音 → l/n/r → 重音 → 连读语调",
    stageNames: { 1: "辅音与元音", 2: "重音与节奏", 3: "连读与语调" },
    texts: SOUNDS,
  },
  {
    id: "poems",
    name: "诗歌与哲理",
    desc: "短诗、格言、经典名句，练节奏和语调",
    stageNames: { 1: "格言短句", 2: "短诗", 3: "名篇" },
    texts: POEMS,
  },
  {
    id: "kids",
    name: "亲子英语",
    desc: "日常照顾、玩耍、共读、幼儿园主题、儿歌",
    staged: false,
    texts: KIDS_CORE,
  },
];

export const TRACKS: Track[] = originalTracks.map(t => ({ ...t, texts:t.texts.map(extendText) }));

export const WEEKLY_TEXT_ID = "flu-weekly";

/** Track and stage name of a text, for headers. */
export function stageName(track: Track, stage: Stage): string {
  const fallback = { 1: "短语块", 2: "完整句", 3: "小段落" }[stage];
  return track.stageNames?.[stage] ?? fallback;
}
