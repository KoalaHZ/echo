import { workScenes } from "./work-series";
export type Turn = { ask: string; facts: [string, string]; sample: string };
export type Situation = { lesson: string; name: string; level: 1 | 2 | 3; turns: [Turn, Turn] };
export const levels = ["全部", "基础", "进阶", "挑战"];

export const situations: Situation[] = [
  { lesson: "w1-clarify", name: "电话确认会议时间", level: 1, turns: [
    { ask: "Can we meet at four?", facts: ["四点还在开会", "提议四点一刻"], sample: "I'll still be in a meeting at four. Could we make it a quarter past four?" },
    { ask: "I have to leave by four fifteen. Can we meet earlier?", facts: ["提议三点四十五分", "说明只需要十分钟"], sample: "How about three forty-five? We only need ten minutes." },
  ] },
  { lesson: "l1-restaurant", name: "临时更改订位", level: 1, turns: [
    { ask: "Is your booking still for two at seven?", facts: ["时间还是七点", "改为四个人"], sample: "Seven is still fine, but could you change the booking to four people?" },
    { ask: "We only have a table outside at seven. Would that work?", facts: ["想坐室内", "可以等十五分钟"], sample: "We'd prefer to sit inside. We can wait another fifteen minutes." },
  ] },
  { lesson: "l2-delivery", name: "快递改约", level: 1, turns: [
    { ask: "I'm downstairs with your parcel. Can you come down?", facts: ["现在不在家", "请对方六点后再来"], sample: "I'm out at the moment. Could you come back after six?" },
    { ask: "What if you're still out when I get there?", facts: ["请先打电话", "请勿放在门外"], sample: "Please give me a call first. Don't leave it outside the door." },
  ] },
  { lesson: "w2-variance", name: "解释预算超支", level: 2, turns: [
    { ask: "How far over budget are we, and why?", facts: ["本月人力成本超预算 6%", "主要原因是周末加班"], sample: "Labour costs came in six percent over budget this month, mainly because of weekend overtime." },
    { ask: "What are you going to do about it?", facts: ["下周调整排班", "周五汇报预计节省金额"], sample: "We'll adjust next week's shifts and send you a savings estimate on Friday." },
  ] },
  { lesson: "w2-auditors", name: "回复审计追问", level: 2, turns: [
    { ask: "Have you finished reconciling the accounts?", facts: ["还差两笔分录", "明天中午前核对完"], sample: "We still have two entries to check. We'll finish the reconciliation by noon tomorrow." },
    { ask: "Can you send all the supporting documents today?", facts: ["今天先给明细表", "两张发票明天下午补交"], sample: "I can send the schedule today. I'll forward the two outstanding invoices tomorrow afternoon." },
  ] },
  { lesson: "w2-lease", name: "谈续租条件", level: 2, turns: [
    { ask: "We're proposing a ten percent rent increase. Is that acceptable?", facts: ["无法接受 10% 的涨幅", "提出 4% 的还价"], sample: "A ten percent increase is beyond our budget. Would you consider four percent?" },
    { ask: "Could you commit to a longer lease in return?", facts: ["愿意签三年", "要求第二年末有权提前退出"], sample: "We can commit to three years if we have the option to break the lease at the end of year two." },
  ] },
  { lesson: "w3-results", name: "回应董事对利润的追问", level: 3, turns: [
    { ask: "If sales grew, why did our operating profit fall?", facts: ["销售额同比增长 8%", "租金和工资增加，抵消了增收并拉低利润"], sample: "Sales rose eight percent year on year, but the increase in rent and wages more than offset the extra revenue." },
    { ask: "Why don't we raise prices at every outlet now?", facts: ["建议先试两家店", "比较利润率和客流再决定"], sample: "I'd start with two outlets. Let's see what happens to margins and foot traffic before rolling it out." },
  ] },
  { lesson: "w3-stress", name: "汇报利率压力测试", level: 3, turns: [
    { ask: "What if the rate on our twelve million dollar floating-rate loan rises by one percentage point?", facts: ["假设全年本金不变", "每年多付 12 万元利息"], sample: "Assuming the balance stays the same throughout the year, we'd pay an extra hundred and twenty thousand dollars in annual interest." },
    { ask: "And if rates go up by two percentage points instead?", facts: ["每月平均多付 2 万元", "建议更新现金流预测"], sample: "That would cost us an extra twenty thousand dollars a month on average. I'd update our cash flow forecast." },
  ] },
  ...workScenes,
];
