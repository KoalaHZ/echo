import { workCards } from "./work-series";
import type { Card } from "../lib/vocabulary";

// Original mini-dialogue material. Each target has a second context for delayed recall.
export const core: Card[] = [
  {
    word: "confirm", phrase: "confirm the time", meaning: "确认时间", lesson: "w1-clarify",
    examples: [
      { en: "Could you confirm the time of our call?", zh: "能确认一下通话时间吗？" },
      { en: "Please confirm the new delivery date.", zh: "请确认新的送货日期。" },
    ],
  },
  {
    word: "available", phrase: "be available at four", meaning: "四点有空", lesson: "w1-clarify",
    examples: [
      { en: "Are you available at four?", zh: "你四点有空吗？" },
      { en: "Is a meeting room available after lunch?", zh: "午饭后有空的会议室吗？" },
    ],
  },
  {
    word: "schedule", phrase: "a tight schedule", meaning: "日程很紧", lesson: "w1-clarify",
    examples: [
      { en: "I'm on a tight schedule today.", zh: "我今天的日程很紧。" },
      { en: "Can we fit this call into your schedule?", zh: "你能在日程里安排这次通话吗？" },
    ],
  },
  {
    word: "earlier", phrase: "ten minutes earlier", meaning: "提前十分钟", lesson: "w1-clarify",
    examples: [
      { en: "Could we start ten minutes earlier?", zh: "能提前十分钟开始吗？" },
      { en: "The delivery arrived earlier than expected.", zh: "货比预计更早到了。" },
    ],
  },
  {
    word: "postpone", phrase: "postpone the meeting", meaning: "推迟会议", lesson: "w1-clarify",
    examples: [
      { en: "Can we postpone the meeting until Friday?", zh: "能把会议推迟到周五吗？" },
      { en: "Let's postpone the decision until we have the figures.", zh: "等拿到数据后再做决定吧。" },
    ],
  },
  {
    word: "overlap", phrase: "overlap with another call", meaning: "与另一通电话时间冲突", lesson: "w1-clarify",
    examples: [
      { en: "Will this overlap with another call?", zh: "这会和另一通电话的时间冲突吗？" },
      { en: "Our morning shifts overlap by half an hour.", zh: "我们的早班有半小时重叠。" },
    ],
  },
  {
    word: "booking", phrase: "change a booking", meaning: "更改预订", lesson: "l1-restaurant",
    examples: [
      { en: "I'd like to change my booking for tonight.", zh: "我想改一下今晚的预订。" },
      { en: "Is the booking under your name?", zh: "预订是用你的名字吗？" },
    ],
  },
  {
    word: "instead", phrase: "four instead of two", meaning: "从两位改为四位", lesson: "l1-restaurant",
    examples: [
      { en: "Could we have a table for four instead of two?", zh: "能把两人桌换成四人桌吗？" },
      { en: "Can we meet on Friday instead?", zh: "我们能改到周五见面吗？" },
    ],
  },
  {
    word: "prefer", phrase: "prefer to sit inside", meaning: "更想坐室内", lesson: "l1-restaurant",
    examples: [
      { en: "We'd prefer to sit inside.", zh: "我们更想坐室内。" },
      { en: "Would you prefer a call or an email?", zh: "你希望打电话还是发邮件？" },
    ],
  },
  {
    word: "wait", phrase: "wait another fifteen minutes", meaning: "再等十五分钟", lesson: "l1-restaurant",
    examples: [
      { en: "We can wait another fifteen minutes.", zh: "我们可以再等十五分钟。" },
      { en: "How long is the wait for a table?", zh: "等位要多久？" },
    ],
  },
  {
    word: "reserve", phrase: "reserve a table", meaning: "预留一桌", lesson: "l1-restaurant",
    examples: [
      { en: "Could you reserve a table near the window?", zh: "能给我们预留靠窗的一桌吗？" },
      { en: "Please reserve two seats for the visitors.", zh: "请给来宾留两个座位。" },
    ],
  },
  {
    word: "accommodate", phrase: "accommodate a larger group", meaning: "接待更多人", lesson: "l1-restaurant",
    examples: [
      { en: "Can you accommodate a larger group tonight?", zh: "今晚能接待更多人吗？" },
      { en: "Can we accommodate a last-minute change?", zh: "临时有变动的话我们能配合吗？" },
    ],
  },
  {
    word: "parcel", phrase: "collect a parcel", meaning: "取包裹", lesson: "l2-delivery",
    examples: [
      { en: "Where can I collect my parcel?", zh: "我可以去哪里取包裹？" },
      { en: "My parcel hasn't arrived yet.", zh: "我的包裹还没到。" },
    ],
  },
  {
    word: "return", phrase: "return after six", meaning: "六点后再来", lesson: "l2-delivery",
    examples: [
      { en: "Could you return after six?", zh: "能六点后再来吗？" },
      { en: "When do I need to return the keys?", zh: "我什么时候需要交还钥匙？" },
    ],
  },
  {
    word: "outside", phrase: "outside the door", meaning: "门外", lesson: "l2-delivery",
    examples: [
      { en: "Please don't leave it outside the door.", zh: "请别把它放在门外。" },
      { en: "I'll meet you outside the office.", zh: "我在办公室外面等你。" },
    ],
  },
  {
    word: "arrange", phrase: "arrange another delivery", meaning: "另约送货", lesson: "l2-delivery",
    examples: [
      { en: "Can we arrange another delivery tomorrow?", zh: "我们能安排明天再送一次吗？" },
      { en: "I'll arrange a short call with the supplier.", zh: "我来安排和供应商简短通话。" },
    ],
  },
  {
    word: "notice", phrase: "at short notice", meaning: "临时通知", lesson: "l2-delivery",
    examples: [
      { en: "Thanks for coming at short notice.", zh: "谢谢你临时赶来。" },
      { en: "We need a day's notice to change the order.", zh: "更改订单需要提前一天通知。" },
    ],
  },
  {
    word: "reschedule", phrase: "reschedule the delivery", meaning: "改约送货时间", lesson: "l2-delivery",
    examples: [
      { en: "Can I reschedule the delivery for Saturday?", zh: "可以把送货时间改到周六吗？" },
      { en: "We'll need to reschedule the site visit.", zh: "我们得重新安排现场考察时间。" },
    ],
  },
  {
    word: "budget", phrase: "over budget", meaning: "超预算", lesson: "w2-variance",
    examples: [
      { en: "Labour costs came in six percent over budget.", zh: "人力成本超出预算百分之六。" },
      { en: "We're still within the annual budget.", zh: "我们仍在年度预算范围内。" },
    ],
  },
  {
    word: "overtime", phrase: "weekend overtime", meaning: "周末加班", lesson: "w2-variance",
    examples: [
      { en: "The main reason was weekend overtime.", zh: "主要原因是周末加班。" },
      { en: "We can cut overtime without reducing service hours.", zh: "我们能减少加班而不缩短服务时间。" },
    ],
  },
  {
    word: "adjust", phrase: "adjust the shifts", meaning: "调整班次", lesson: "w2-variance",
    examples: [
      { en: "We'll adjust the shifts next week.", zh: "我们下周会调整班次。" },
      { en: "We should adjust the forecast for higher rent.", zh: "我们应把租金上涨考虑进去，调整预测。" },
    ],
  },
  {
    word: "estimate", phrase: "a savings estimate", meaning: "预计节省金额", lesson: "w2-variance",
    examples: [
      { en: "I'll send a savings estimate on Friday.", zh: "我会在周五发出预计节省的金额。" },
      { en: "Can you estimate the cost of repairs?", zh: "你能估算维修费用吗？" },
    ],
  },
  {
    word: "account", phrase: "account for the difference", meaning: "解释差额", lesson: "w2-variance",
    examples: [
      { en: "Does overtime account for the difference?", zh: "加班能解释这笔差额吗？" },
      { en: "Food and rent account for half our costs.", zh: "食材和租金占我们成本的一半。" },
    ],
  },
  {
    word: "variance", phrase: "an adverse variance", meaning: "不利差异", lesson: "w2-variance",
    examples: [
      { en: "We recorded an adverse variance in wages.", zh: "工资成本出现了不利差异。" },
      { en: "Can you explain the variance between the two reports?", zh: "你能解释两份报告之间的差异吗？" },
    ],
  },
  {
    word: "entry", phrase: "a journal entry", meaning: "会计分录", lesson: "w2-auditors",
    examples: [
      { en: "We still need to check one journal entry.", zh: "我们还需要核对一笔会计分录。" },
      { en: "Who approved this entry last month?", zh: "上个月谁批准了这笔分录？" },
    ],
  },
  {
    word: "invoice", phrase: "an outstanding invoice", meaning: "未处理的发票", lesson: "w2-auditors",
    examples: [
      { en: "I'll send the outstanding invoice tomorrow.", zh: "我明天会把还没交的那张发票发出。" },
      { en: "The amount on the invoice looks wrong.", zh: "发票上的金额看起来不对。" },
    ],
  },
  {
    word: "supporting", phrase: "supporting documents", meaning: "证明文件", lesson: "w2-auditors",
    examples: [
      { en: "The auditors need the supporting documents today.", zh: "审计师今天需要证明文件。" },
      { en: "Please attach the supporting evidence to your reply.", zh: "请在回复中附上佐证材料。" },
    ],
  },
  {
    word: "reconcile", phrase: "reconcile the accounts", meaning: "核对账目", lesson: "w2-auditors",
    examples: [
      { en: "We'll reconcile the accounts by noon.", zh: "我们会在中午前核对好账目。" },
      { en: "Can you reconcile this figure with the bank statement?", zh: "你能把这个数字和银行对账单核对一下吗？" },
    ],
  },
  {
    word: "discrepancy", phrase: "resolve a discrepancy", meaning: "解决差异", lesson: "w2-auditors",
    examples: [
      { en: "We need to resolve a discrepancy in the rent schedule.", zh: "我们需要解决租金明细表中的一处差异。" },
      { en: "The team found a discrepancy during the stock count.", zh: "团队在盘点时发现了差异。" },
    ],
  },
  {
    word: "clarification", phrase: "ask for clarification", meaning: "要求澄清", lesson: "w2-auditors",
    examples: [
      { en: "The auditors may ask for clarification.", zh: "审计师可能会要求澄清。" },
      { en: "Thanks for the clarification on payment terms.", zh: "谢谢你澄清付款条件。" },
    ],
  },
  {
    word: "rent", phrase: "a rent increase", meaning: "租金上涨", lesson: "w2-lease",
    examples: [
      { en: "We can't accept a ten percent rent increase.", zh: "我们不能接受百分之十的租金涨幅。" },
      { en: "The rent is due on the first of each month.", zh: "每月一号该交租金。" },
    ],
  },
  {
    word: "consider", phrase: "consider a lower rate", meaning: "考虑较低的价格", lesson: "w2-lease",
    examples: [
      { en: "Would you consider a lower rate?", zh: "你愿意考虑低一点的价格吗？" },
      { en: "We should consider the impact on our staff.", zh: "我们应该考虑对员工的影响。" },
    ],
  },
  {
    word: "commit", phrase: "commit to three years", meaning: "承诺签三年", lesson: "w2-lease",
    examples: [
      { en: "We can commit to three years.", zh: "我们可以承诺签三年。" },
      { en: "I can't commit to a date yet.", zh: "我还不能承诺具体日期。" },
    ],
  },
  {
    word: "option", phrase: "an option to renew", meaning: "续约选择权", lesson: "w2-lease",
    examples: [
      { en: "We'd like an option to renew.", zh: "我们希望保留续约选择权。" },
      { en: "Moving to a smaller unit is another option.", zh: "换到较小的单位也是一个选择。" },
    ],
  },
  {
    word: "clause", phrase: "a break clause", meaning: "提前解约条款", lesson: "w2-lease",
    examples: [
      { en: "Could we include a break clause after year two?", zh: "能加上两年后可提前解约的条款吗？" },
      { en: "This clause covers repairs to the premises.", zh: "这项条款涉及场地维修。" },
    ],
  },
  {
    word: "negotiate", phrase: "negotiate better terms", meaning: "谈更好的条件", lesson: "w2-lease",
    examples: [
      { en: "Let's negotiate better terms before we sign.", zh: "我们签字前再谈谈更好的条件吧。" },
      { en: "Can we negotiate a longer payment period?", zh: "我们能争取更长的付款期吗？" },
    ],
  },
  {
    word: "revenue", phrase: "generate extra revenue", meaning: "增加收入", lesson: "w3-results",
    examples: [
      { en: "The new menu helped generate extra revenue.", zh: "新菜单带来了额外收入。" },
      { en: "Our revenue rose eight percent last year.", zh: "我们去年的收入增长了百分之八。" },
    ],
  },
  {
    word: "margin", phrase: "operating margin", meaning: "营业利润率", lesson: "w3-results",
    examples: [
      { en: "Our operating margin fell despite higher sales.", zh: "虽然销售额增加，营业利润率却下降了。" },
      { en: "How much margin do we lose on each order?", zh: "我们每个订单损失多少利润空间？" },
    ],
  },
  {
    word: "offset", phrase: "offset the increase", meaning: "抵消增幅", lesson: "w3-results",
    examples: [
      { en: "Higher wages more than offset the increase in sales.", zh: "工资上涨的幅度超过了销售额的增幅。" },
      { en: "Lower freight costs could offset part of the rent increase.", zh: "运费下降可抵消部分租金涨幅。" },
    ],
  },
  {
    word: "pilot", phrase: "run a pilot", meaning: "做试点", lesson: "w3-results",
    examples: [
      { en: "Let's run a pilot at two outlets.", zh: "我们先在两家店做试点。" },
      { en: "What did we learn from the pilot?", zh: "我们从试点中学到了什么？" },
    ],
  },
  {
    word: "traffic", phrase: "foot traffic", meaning: "客流量", lesson: "w3-results",
    examples: [
      { en: "We'll track foot traffic after the price change.", zh: "调价后我们会跟踪客流量。" },
      { en: "Heavy traffic delayed our delivery this morning.", zh: "今天早上交通拥堵耽误了送货。" },
    ],
  },
  {
    word: "sustainable", phrase: "a sustainable improvement", meaning: "可持续的改善", lesson: "w3-results",
    examples: [
      { en: "Are we seeing a sustainable improvement in margins?", zh: "我们看到的利润率改善能持续吗？" },
      { en: "This level of overtime isn't sustainable.", zh: "这种程度的加班不可持续。" },
    ],
  },
  {
    word: "balance", phrase: "the outstanding balance", meaning: "未偿余额", lesson: "w3-stress",
    examples: [
      { en: "The outstanding balance is twelve million dollars.", zh: "未偿余额是一千二百万元。" },
      { en: "What was the closing balance in June?", zh: "六月的期末余额是多少？" },
    ],
  },
  {
    word: "rate", phrase: "a floating rate", meaning: "浮动利率", lesson: "w3-stress",
    examples: [
      { en: "The loan carries a floating rate.", zh: "这笔贷款采用浮动利率。" },
      { en: "Could we lock in the current rate?", zh: "我们能锁定目前的利率吗？" },
    ],
  },
  {
    word: "assume", phrase: "assume no change", meaning: "假设没有变化", lesson: "w3-stress",
    examples: [
      { en: "Let's assume no change in the loan balance.", zh: "假设贷款余额不变。" },
      { en: "Can we assume sales will recover by June?", zh: "我们能假设销售额到六月会回升吗？" },
    ],
  },
  {
    word: "forecast", phrase: "update the forecast", meaning: "更新预测", lesson: "w3-stress",
    examples: [
      { en: "We need to update the forecast today.", zh: "我们今天需要更新预测。" },
      { en: "How reliable is this cash flow forecast?", zh: "这份现金流预测有多可靠？" },
    ],
  },
  {
    word: "exposure", phrase: "exposure to higher rates", meaning: "利率上涨风险", lesson: "w3-stress",
    examples: [
      { en: "How much exposure do we have to higher rates?", zh: "利率上涨会给我们带来多大风险？" },
      { en: "We should limit our exposure to a single supplier.", zh: "我们应该控制依赖单一供应商的风险。" },
    ],
  },
  {
    word: "sensitivity", phrase: "a sensitivity analysis", meaning: "敏感性分析", lesson: "w3-stress",
    examples: [
      { en: "We ran a sensitivity analysis on interest costs.", zh: "我们对利息成本做了敏感性分析。" },
      { en: "The chart shows our sensitivity to changes in sales.", zh: "图表显示了我们对销售额变化的敏感程度。" },
    ],
  },
  ...workCards,
];
