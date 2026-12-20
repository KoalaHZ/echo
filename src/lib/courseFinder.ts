import { DRILL_ID } from "./drills";
import { TRACKS } from "../content";
import { workTopics } from "../content/work-series";
import { MISTAKES_TEXT_ID, WORDS_TEXT_ID, type Data, type PracticeText } from "./store";

const labels = new Map(TRACKS.map(t => [t.id, t.name]));
const topics = new Map(workTopics.map(t => [t.id, t]));
const aliases: Record<string, string> = {
  bank: "利率 贷款 谈判 融资 银行贷款议价 refinancing",
  trade: "商务谈判 价格谈判 让步 折扣 negotiation",
  price: "并购 收购 估值 谈判 价格 acquisition",
  deal: "并购 收购 尽职调查 尽调 due diligence",
  impasse: "谈判 退出 僵局 合同 合约",
  challenge: "董事会 反对 异议",
  allocate: "投资决策 资本分配",
  risk: "风险管理 压力测试 止损",
  lease: "租金 租约 续租 租赁 谈判",
  collection: "应收款 催款 催收 现金流",
  position: "战略 策略 竞争定位",
};

export const regularCourse = (t: PracticeText) => t.id !== DRILL_ID && t.id !== MISTAKES_TEXT_ID && t.id !== WORDS_TEXT_ID;
const normalize = (s: string) => s.toLowerCase().replace(/[’']/g, "").replace(/[-·]/g, " ");

export function findCourses(texts: PracticeText[], query: string, stage = 0) {
  const terms = normalize(query.trim()).split(/\s+/).filter(Boolean);
  const results: { t: PracticeText; rank: number }[] = [];
  for (const t of texts) {
    if (!regularCourse(t)) continue;
    if (stage && (stage !== t.stage || !["work","life","fluency"].includes(t.track ?? ""))) continue;
    const id = t.id.startsWith("workshop-") ? t.id.split("-")[1] : "";
    const topic = topics.get(id);
    const title = normalize(t.title);
    const category = [t.track && labels.get(t.track), topic?.scene.name, topic?.scene.role,
      topic?.scene.turns.length === 3 ? "高管决策与谈判" : "", aliases[id], t.focus].join(" ").toLowerCase();
    let body: string | undefined;
    let rank = 0;
    for (const term of terms) {
      if (title.includes(term)) continue;
      if (category.includes(term)) { rank += 1; continue; }
      body ??= normalize(t.body + " " + (t.items?.map(i => i.zh).join(" ") ?? ""));
      if (!body.includes(term)) { rank = -1; break; }
      rank += 3;
    }
    if (rank >= 0) results.push({ t, rank });
  }
  return results.sort((a, b) => a.rank - b.rank).map(({ t }) => t);
}

export function toggleCourse(d: Data, id: string): Data {
  const saved = d.savedCourses ?? [];
  return { ...d, savedCourses: saved.includes(id) ? saved.filter(x => x !== id) : [id, ...saved] };
}

export function recordCourse(ids: string[] = [], id: string) {
  return [id, ...ids.filter(x => x !== id)].slice(0, 8);
}
