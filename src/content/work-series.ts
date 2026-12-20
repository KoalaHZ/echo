import { parseLines, type ContentText } from "./types";
import type { Situation } from "./situations";
import type { Card } from "../lib/vocabulary";

// Each topic reuses six words in two contexts before a short briefing and a two-turn role play.
interface Topic {
  id: string;
  name: string;
  title: string;
  focus: string;
  short: string;
  full: string;
  briefing: string;
  terms: [word: string, phrase: string, meaning: string][];
  scene: Omit<Situation, "lesson">;
}

export const workTopics: Topic[] = [
  {
    id: "meeting", name: "主持会议", title: "Chairing a meeting",
    focus: "先定议程，再请不同意见，最后明确谁负责。",
    short: `What's {on the agenda}? | 议程有哪些内容？
Could you {chair the meeting}? | 你能主持会议吗？
Can I {make a point}? | 我能补充一点吗？
May I {raise a concern}? | 我可以提个顾虑吗？
Shall we {take a vote}? | 我们表决一下好吗？
Please {circulate the minutes}. | 请传阅会议纪要。`,
    full: `Can we put staffing first {on the agenda} today? | 今天能先谈人员安排吗？
I'll {chair} the first half while you take notes. | 前半场我来主持，你做记录。
Before we move on, I'd like to make one more {point}. | 进入下一个议题前，我想再补充一点。
My main {concern} is how the change affects weekend shifts. | 我主要担心这项变动对周末排班的影响。
Let's hear from the store managers before we {vote}. | 先听听店长们的意见再投票吧。
Could you include the reasons for our decision in the {minutes}? | 能把决策理由写进会议纪要吗？`,
    briefing: `We have {ten minutes left} and two decisions to make. | 还剩十分钟，有两件事要决定。
Let's {start with} the weekend rota. | 我们先看周末排班。
Two stores still need cover on Sunday. | 还有两家店周日缺人手。
Could each manager {name a backup} before we finish? | 散会前能请每位经理指定一名替补吗？
We'll {leave the training budget} for our next meeting. | 培训预算留到下一次会上谈。
I'll send everyone the revised rota this afternoon. | 今天下午我会把更新的排班表发给大家。`,
    terms: [
      ["agenda", "on the agenda", "列入议程"],
      ["chair", "chair the meeting", "主持会议"],
      ["point", "make a point", "说明一点"],
      ["concern", "raise a concern", "提出顾虑"],
      ["vote", "take a vote", "进行表决"],
      ["minutes", "circulate the minutes", "传阅会议纪要"],
    ],
    scene: { name: "会议时间不够怎么办", level: 1, turns: [
      { ask: "Can we fit everything in today?", facts: ["只剩十分钟", "先定周末排班"], sample: "We only have ten minutes left. Let's settle the weekend rota first." },
      { ask: "What about the training budget?", facts: ["下次会议再谈", "今天先传阅预算草案"], sample: "Let's discuss it at the next meeting. I'll circulate the draft budget today." },
    ] },
  },
  {
    id: "handover", name: "跨部门协作", title: "Coordinating a handover",
    focus: "交代任务时说清交付物、负责人和截止时间。",
    short: `Could you {cover for me}? | 你能替我顶一下吗？
Is the {first draft} ready? | 初稿准备好了吗？
Do you {have access}? | 你有权限吗？
Can we {meet the deadline}? | 我们能按时完成吗？
What's {still pending}? | 还有什么没处理完？
Please {send an update}. | 请汇报一下最新进度。`,
    full: `I can {cover} for you until the afternoon shift starts. | 我能替你顶到下午班开始。
Please send the {draft} to operations for a quick check. | 请把草稿发给营运部快速核对。
I still need {access} to the shared folder for payroll. | 我还需要工资共享文件夹的访问权限。
We've moved the {deadline} forward by one working day. | 我们把截止时间提前了一个工作日。
The figures are final, but approval is {still pending}. | 数字已定，但还在等审批。
Could you {update} the team if the delivery slips again? | 如果交货再次推迟，你能通知团队吗？`,
    briefing: `I'll {be away} on Thursday and Friday. | 周四和周五我不在。
The payroll file is ready for review. | 工资文件已经可以复核了。
Please {check the totals} against the approved timesheets. | 请根据已批准的工时表核对总额。
If anything looks wrong, {call the shift supervisor}. | 发现异常就打给值班主管。
Send the final file to finance by noon on Friday. | 请在周五中午前把最终文件交给财务部。
I'll {pick up} any remaining issues on Monday. | 剩余的问题我周一接手。`,
    terms: [
      ["cover", "cover for me", "替我顶班"],
      ["draft", "first draft", "初稿"],
      ["access", "have access", "有访问权限"],
      ["deadline", "meet the deadline", "赶上截止时间"],
      ["pending", "still pending", "仍待处理"],
      ["update", "send an update", "汇报最新进度"],
    ],
    scene: { name: "同事临时请假如何交接", level: 1, turns: [
      { ask: "Who can cover payroll while you're away?", facts: ["由你复核工资", "周五中午前交财务部"], sample: "Could you review payroll and send it to finance by noon on Friday?" },
      { ask: "I can't open the folder. What should I do?", facts: ["向系统管理员申请权限", "不要用私人邮箱"], sample: "Ask the administrator for access. Please don't use your personal email." },
    ] },
  },
  {
    id: "close", name: "月结对账", title: "Closing the books",
    focus: "分清已入账、未入账和需要复核的项目。",
    short: `Please {check the ledger}. | 请核查分类账。
Has the {last batch} been posted? | 最后一批入账了吗？
Keep the {original receipt}. | 保留收据原件。
Should we {book an accrual}? | 我们需要做一笔预提吗？
Please {reverse the charge}. | 请冲回这笔费用。
When's the {payment cutoff}? | 付款几点截止？`,
    full: `The supplier statement doesn't match our purchase {ledger}. | 供应商对账单与我们的采购分类账不一致。
One {batch} of card payments is missing from the report. | 报告里少了一批刷卡付款记录。
Can you match this {receipt} to the expense claim? | 你能把这张收据和报销单对应起来吗？
What amount did we use for the electricity {accrual}? | 我们预提的电费是多少？
Can you {reverse} the duplicate posting before we close? | 关账前能把重复入账的那笔冲回吗？
Anything received after the {cutoff} goes into the next payment run. | 截止后收到的单据安排到下一批付款。`,
    briefing: `We've {closed the books} for all but one outlet. | 除一家门店外，其他门店都已关账。
Its card sales are higher than the bank deposits. | 这家店的刷卡销售额高于银行入账额。
The gap relates to {the last two days} of the month. | 差额涉及月末最后两天。
The bank processed those payments on Monday. | 银行在周一处理了这些款项。
We've {matched each deposit} to a sales batch. | 我们已将每笔入账与销售批次核对。
I'll send the reconciliation to the reviewer this afternoon. | 今天下午我会把对账表发给复核人。`,
    terms: [
      ["ledger", "check the ledger", "核查分类账"],
      ["batch", "last batch", "最后一批"],
      ["receipt", "original receipt", "收据原件"],
      ["accrual", "book an accrual", "做一笔预提"],
      ["reverse", "reverse the charge", "冲回这笔费用"],
      ["cutoff", "payment cutoff", "付款截止时间"],
    ],
    scene: { name: "处理月结遗漏", level: 1, turns: [
      { ask: "Why are we still working on the close?", facts: ["还差一家店", "正在核对刷卡销售"], sample: "One outlet is still open in the system. We're checking its card sales." },
      { ask: "Is any cash missing?", facts: ["银行周一才处理付款", "下午发对账表"], sample: "The bank processed those payments on Monday. I'll send the reconciliation this afternoon." },
    ] },
  },
  {
    id: "budget", name: "预算与滚动预测", title: "Updating a forecast",
    focus: "把一次性支出和持续性成本分开讲，读准每月和全年。",
    short: `Did we hit our {sales target}? | 我们达到销售目标了吗？
Can we {cover the shortfall}? | 我们能补上缺口吗？
What's the {key assumption}? | 关键假设是什么？
Let's {revise the figures}. | 我们修订一下数字吧。
Are these {recurring costs}? | 这些是经常性成本吗？
Give me {a realistic range}. | 给我一个合理的区间。`,
    full: `We're just below {target} despite a strong final week. | 尽管最后一周表现强劲，我们仍略低于目标。
Lower weekday sales explain most of the {shortfall}. | 销售缺口主要来自工作日销售下滑。
Our original {assumption} was that both stores would open in May. | 我们原先假设两家店都会在五月开业。
We'll {revise} the sales plan once the opening date is fixed. | 开业日期确定后，我们会修订销售计划。
The cleaning contract adds a {recurring} monthly expense. | 清洁合同增加了一项每月固定发生的开支。
The revised figure falls within the {range} we discussed. | 修订后的数字在我们讨论的区间内。`,
    briefing: `We've {lowered our sales forecast} for the quarter. | 我们下调了本季度销售预测。
The new outlet will open {a month later} than planned. | 新店开业会比计划晚一个月。
That brings expected sales down by eighty thousand dollars. | 因此预计销售额减少八万元。
The fit-out costs are {a separate issue}. | 装修费用是另一回事。
They'll affect cash this month, but the work is almost complete. | 这些费用会影响本月现金流，但工程接近完工。
I'll {run the numbers again} once we have a firm date. | 日期敲定后我会再算一遍。`,
    terms: [
      ["target", "sales target", "销售目标"],
      ["shortfall", "cover the shortfall", "弥补缺口"],
      ["assumption", "key assumption", "关键假设"],
      ["revise", "revise the figures", "修订数字"],
      ["recurring", "recurring costs", "经常性成本"],
      ["range", "a realistic range", "合理的区间"],
    ],
    scene: { name: "解释预测下调", level: 2, turns: [
      { ask: "Why have you revised the quarterly forecast?", facts: ["新店延迟一个月", "预计少八万元销售额"], sample: "The opening is a month behind schedule. We expect eighty thousand dollars less in sales." },
      { ask: "What if the opening slips again?", facts: ["再做一个保守情景", "周三前汇报"], sample: "I'll run a more conservative scenario and report back by Wednesday." },
    ] },
  },
  {
    id: "audit", name: "审计取证", title: "Audit evidence",
    focus: "先回答拿得出什么证据，再说明缺什么、何时补。",
    short: `Please {select a sample}. | 请抽取一组样本。
Can we {trace the payment}? | 我们能追查这笔付款吗？
Do you need {further evidence}? | 还需要其他证据吗？
We have {written approval}. | 我们有书面批准。
Should we {flag an exception}? | 我们要把它标为异常吗？
Let's review the {outstanding items}. | 我们过一下未完成事项。`,
    full: `Could you send the {sample} list before the site visit? | 现场审计前能发来抽样清单吗？
Let's {trace} this sale back to the original order. | 我们从这笔销售追溯到原始订单吧。
Would a signed delivery note be sufficient {evidence} of receipt? | 签收的送货单足以证明收货吗？
I'll show you where the system records each {approval}. | 我来演示系统在哪里记录每次审批。
Only one {exception} came up in the second round of testing. | 第二轮测试只发现一项异常。
Which documents are still {outstanding} after yesterday's call? | 昨天通话后还缺哪些文件？`,
    briefing: `We've {worked through} all twenty purchases in your sample. | 你们抽查的二十笔采购我们都已逐笔核对。
Nineteen have both an order and a signed delivery note. | 其中十九笔都有订单和签收的送货单。
For the {remaining purchase}, the signature is missing. | 剩下的一笔缺少签名。
The warehouse has a log showing when the goods arrived. | 仓库有记录显示货物何时到达。
I'll {send you a copy} and ask the supplier for confirmation. | 我会发一份给你，并请供应商确认。
Please let me know if you need anything else to close this item. | 如需其他资料才能结清这项审计事项，请告诉我。`,
    terms: [
      ["sample", "select a sample", "抽取样本"],
      ["trace", "trace the payment", "追查这笔付款"],
      ["evidence", "further evidence", "进一步的证据"],
      ["approval", "written approval", "书面批准"],
      ["exception", "flag an exception", "标出异常"],
      ["outstanding", "outstanding items", "未完成事项"],
    ],
    scene: { name: "审计师要求补充证据", level: 2, turns: [
      { ask: "Did you find support for all twenty purchases?", facts: ["十九笔资料完整", "一笔缺签名"], sample: "We've got complete records for nineteen purchases. One delivery note is missing a signature." },
      { ask: "How else can you show that the goods arrived?", facts: ["提供仓库收货记录", "向供应商确认"], sample: "I can share the warehouse log and ask the supplier to confirm delivery." },
    ] },
  },
  {
    id: "collection", name: "催收与现金流", title: "Collecting payments",
    focus: "催款时分清争议金额和可立即支付的部分。",
    short: `I'm calling about an {overdue payment}. | 我来电是想谈一笔逾期款项。
Here's the {latest statement}. | 这是最新的对账单。
Which amount is {in dispute}? | 哪笔金额存在争议？
Can you {settle the bill} today? | 今天能结清账款吗？
We'll make a {bank transfer}. | 我们会通过银行转账。
Please quote the {payment reference}. | 请提供付款参考编号。`,
    full: `Your payment is now two weeks {overdue} according to our records. | 根据记录，你们的款项已逾期两周。
Can you check the {statement} against your payment records? | 你能用付款记录核对一下对账单吗？
Is the delivery fee the only item you {dispute}? | 你们只对送货费有异议吗？
Would you be able to {settle} the undisputed amount first? | 能否先付没有争议的部分？
Please include the customer number when you {transfer} the funds. | 转账时请附上客户编号。
We can't match the deposit without a {reference} number. | 没有参考编号，我们无法核对这笔入账。`,
    briefing: `The customer owes us {thirty thousand dollars}. | 这名客户欠我们三万元。
They've queried a delivery charge of two thousand dollars. | 他们对两千元送货费提出了异议。
They've agreed to {pay the rest} on Friday. | 他们同意周五支付其余款项。
That gives us twenty-eight thousand dollars for next week's payroll. | 这样下周就有两万八千元可用于发工资。
I've {left the disputed amount out} of the cash forecast. | 我已把争议款项从现金流预测中剔除。
I'll follow up once the sales team checks the contract. | 销售团队核对合同后，我会继续跟进。`,
    terms: [
      ["overdue", "overdue payment", "逾期款项"],
      ["statement", "latest statement", "最新对账单"],
      ["dispute", "in dispute", "存在争议"],
      ["settle", "settle the bill", "结清账款"],
      ["transfer", "bank transfer", "银行转账"],
      ["reference", "payment reference", "付款参考编号"],
    ],
    scene: { name: "客户只愿意支付部分货款", level: 2, turns: [
      { ask: "Can we hold the entire payment until you check the delivery fee?", facts: ["请先付两万八千元", "争议费用另行核对"], sample: "Could you pay twenty-eight thousand dollars first? We'll check the disputed fee separately." },
      { ask: "When will I hear back about the charge?", facts: ["明天核对合同", "周五前书面回复"], sample: "I'll review the contract tomorrow and reply in writing by Friday." },
    ] },
  },
  {
    id: "bank", name: "银行贷款议价", title: "Negotiating loan terms",
    focus: "把利差、手续费和提前还款条款分开谈，重读让步条件。",
    short: `Could you {reduce the spread}? | 能降低利差吗？
Can you {waive the fee}? | 能免掉这笔费用吗？
What's the {loan tenure}? | 贷款期限多长？
Is there a {prepayment penalty}? | 提前还款有罚金吗？
Do you require {additional security}? | 你们需要额外担保吗？
Please send your {revised offer}. | 请发来修订后的报价。`,
    full: `Another bank has offered a narrower {spread} over the same benchmark. | 另一家银行在相同基准利率上给出的利差更低。
Does the arrangement {fee} apply to the full facility amount? | 安排费按全部授信额度收取吗？
A longer {tenure} would bring down our monthly instalments. | 期限延长能降低我们的月供。
Can we repay part of the loan without a {penalty}? | 我们能否免罚金提前偿还部分贷款？
Which assets would you accept as {security} for this facility? | 这笔授信可以用哪些资产作为担保？
How long can you keep this {offer} open for us? | 这个报价能为我们保留多久？`,
    briefing: `We've compared both proposals {on the same basis}. | 我们按同一口径比较了两份方案。
Your spread is {ten basis points higher}. | 你们的利差高出十个基点。
On a constant balance of five million dollars, that adds up. | 按五百万元的固定贷款余额算，这笔差额不小。
We'd pay {five thousand dollars more} each year in interest. | 我们每年要多付五千元利息。
Could you match the other quote and waive the upfront fee? | 你们能匹配另一家的报价并免掉前期费用吗？
If so, I'll take the revised terms to our committee on Friday. | 如果可以，我会在周五把修订条款提交委员会讨论。`,
    terms: [
      ["spread", "reduce the spread", "降低利差"],
      ["fee", "waive the fee", "免收费用"],
      ["tenure", "loan tenure", "贷款期限"],
      ["penalty", "prepayment penalty", "提前还款罚金"],
      ["security", "additional security", "额外担保"],
      ["offer", "revised offer", "修订后的报价"],
    ],
    scene: { name: "银行要求立即接受报价", level: 3, turns: [
      { ask: "If we waive the fee, can you sign today?", facts: ["还要缩小利差", "需要委员会批准"], sample: "We'd still need a narrower spread. Any decision is subject to committee approval." },
      { ask: "How much of a reduction are you looking for?", facts: ["降低十个基点", "周四前收到书面报价"], sample: "We're looking for a reduction of ten basis points. Can we have that in writing by Thursday?" },
    ] },
  },
  {
    id: "lease", name: "商铺租约谈判", title: "Negotiating a shop lease",
    focus: "说明可接受的条件，再提出交换方案，注意租金起算日。",
    short: `Let's discuss the {lease renewal}. | 我们谈谈续租吧。
How much is the {security deposit}? | 保证金是多少？
Can we fix the {handover date}? | 能定下交铺日期吗？
We need a {rent-free period}. | 我们需要一段免租期。
Who pays for {major repairs}? | 重大维修由谁买单？
We'll need {written consent}. | 我们需要书面同意。`,
    full: `We need the {renewal} terms before we finalise next year's budget. | 编定明年预算前，我们需要知道续租条件。
Could we carry the existing {deposit} over to the new lease? | 现有保证金能转到新租约吗？
Our contractors need two weeks' notice before the {handover}. | 交铺前要提前两周通知施工方。
Could you extend the fitting-out {period} by two weeks? | 装修期能延长两周吗？
We'd like the landlord to cover {repairs} to the roof. | 我们希望业主承担屋顶维修费用。
Does changing the shopfront require the landlord's {consent}? | 更改店面外观需要业主同意吗？`,
    briefing: `The landlord has offered {three years} at the current rent. | 业主提出按现有租金续租三年。
In return, we'd have to replace the kitchen equipment ourselves. | 作为交换，我们得自行更换厨房设备。
The work will take {about four weeks}. | 工程大约需要四周。
We won't be able to trade during that time. | 这段时间我们无法营业。
I'd ask for {a month free of rent} to cover the closure. | 我建议争取一个月免租，弥补停业影响。
If they agree, we can bring the proposal back for approval. | 如果对方同意，我们就可以把方案提交审批。`,
    terms: [
      ["renewal", "lease renewal", "续租"],
      ["deposit", "security deposit", "保证金"],
      ["handover", "handover date", "交铺日期"],
      ["period", "rent-free period", "免租期"],
      ["repairs", "major repairs", "重大维修"],
      ["consent", "written consent", "书面同意"],
    ],
    scene: { name: "争取装修免租期", level: 2, turns: [
      { ask: "We can give you two weeks free of rent. Will that work?", facts: ["装修需四周", "争取整月免租"], sample: "The work will take four weeks. Could you give us a full month free of rent?" },
      { ask: "What can you offer in return?", facts: ["愿意租三年", "租金维持不变"], sample: "We'd be willing to take a three-year lease if the rent stays the same." },
    ] },
  },
  {
    id: "deal", name: "收购尽调", title: "Acquisition review",
    focus: "汇报时区分卖方说法、已证实事实和待查事项。",
    short: `Let's {ask the seller}. | 我们问一下卖方吧。
What's the {scope of work}? | 工作范围是什么？
Who holds the {operating licence}? | 经营执照在谁名下？
When's the {site inspection}? | 什么时候现场检查？
Let's get an {independent valuation}. | 我们找人做独立估值吧。
Can we {proceed with the deal}? | 我们可以推进交易吗？`,
    full: `Has the {seller} provided the original tenancy agreements? | 卖方提供租约原件了吗？
Does the {scope} include a review of service contracts? | 工作范围包括审阅服务合同吗？
We need to see a copy of the current {licence}. | 我们需要查看现有执照的副本。
The {inspection} revealed signs of water damage upstairs. | 检查发现楼上有水渍。
Does the {valuation} reflect the cost of replacing the lifts? | 估值考虑了更换电梯的费用吗？
I'd only {proceed} once the key risks have been addressed. | 关键风险得到处理后，我才会建议继续。`,
    briefing: `We've {completed our first review} of the property. | 我们已完成对该物业的初步审查。
The seller says the tenant has renewed for five years. | 卖方说租户已续租五年。
So far, we've only seen {an unsigned draft}. | 目前我们只看到了未签字的草稿。
Our valuation assumes the tenant stays for the full term. | 我们的估值假定租户将租满整个租期。
Without that income, the proposed price is {hard to justify}. | 如果没有这笔收入，拟议价格就很难说得通。
I'd request the signed agreement before making a binding offer. | 我建议在作出有约束力的报价前索取已签署的协议。`,
    terms: [
      ["seller", "ask the seller", "询问卖方"],
      ["scope", "scope of work", "工作范围"],
      ["licence", "operating licence", "经营执照"],
      ["inspection", "site inspection", "现场检查"],
      ["valuation", "independent valuation", "独立估值"],
      ["proceed", "proceed with the deal", "推进交易"],
    ],
    scene: { name: "回应卖方催签", level: 3, turns: [
      { ask: "Can you make a binding offer this week?", facts: ["只看过租约草稿", "先要签字版本"], sample: "We've only seen a draft lease. We'd need a signed copy before making a binding offer." },
      { ask: "What if the tenant decides to leave?", facts: ["重新评估租金收入", "可能调整报价"], sample: "We'd reassess the rental income and might have to revise our offer." },
    ] },
  },
  {
    id: "operations", name: "门店经营分析", title: "Outlet performance",
    focus: "分清客单价和客流量，再用门店对照解释建议。",
    short: `Which is our {busiest outlet}? | 哪家门店最忙？
What's the {average spend}? | 人均消费是多少？
Can we {shorten the queue}? | 能让队伍短一点吗？
How much {food waste} is there? | 食物浪费有多少？
Who's on the {lunch shift}? | 午餐班谁值班？
Let's run {a short trial}. | 我们短期试行一下吧。`,
    full: `The station {outlet} serves twice as many customers at lunchtime. | 车站店午餐时段接待的顾客人数是原来的两倍。
The {average} bill went up after we changed the menu. | 我们调整菜单后，平均每单金额上涨了。
Customers leave when the {queue} reaches the entrance. | 排队排到门口时，顾客就会离开。
Smaller batches could reduce {waste} during quiet periods. | 在清闲时段少量多次制作可以减少浪费。
Could we move one person from the evening {shift} to lunch? | 可以从晚班调一人到午餐班吗？
We saw more repeat customers during the {trial}. | 试行期间回头客增加了。`,
    briefing: `Lunch sales {fell by six percent} last month. | 上个月午餐销售额下降了百分之六。
The average spend per customer {barely changed}. | 人均消费几乎没变。
The problem is that fewer people are completing their orders. | 问题在于完成下单的人变少了。
We saw customers walk away during the midday rush. | 我们看到午间高峰有顾客离开。
Let's {open a second till} for an hour each day. | 我们每天加开一个收银台一小时吧。
After two weeks, we'll compare extra sales with staffing costs. | 两周后，我们会对比新增销售额与人力成本。`,
    terms: [
      ["outlet", "busiest outlet", "最繁忙的门店"],
      ["average", "average spend", "人均消费"],
      ["queue", "shorten the queue", "缩短排队队伍"],
      ["waste", "food waste", "食物浪费"],
      ["shift", "lunch shift", "午餐班次"],
      ["trial", "a short trial", "短期试行"],
    ],
    scene: { name: "午餐销售下滑如何应对", level: 2, turns: [
      { ask: "Should we cut prices to bring customers back?", facts: ["人均消费稳定", "顾客因排队离开"], sample: "Average spend is stable. We're losing customers because the queue is too long." },
      { ask: "What would you test first?", facts: ["午餐加开一个收银台", "两周后看结果"], sample: "I'd open another till at lunch and review the results in two weeks." },
    ] },
  },
  {
    id: "controls", name: "付款内控", title: "Payment controls",
    focus: "说明风险时语气保持中立，给出核查动作和解除条件。",
    short: `Who sent the {payment request}? | 谁发来的付款申请？
Let's {verify the details}. | 我们核实一下资料吧。
Call our {usual contact}. | 打给我们平时的联系人。
Put the payment {on hold}. | 先暂停这笔付款。
Can we {release the funds}? | 我们可以放款了吗？
Please {keep a record}. | 请保留记录。`,
    full: `This {request} came from an address we don't recognise. | 这份申请来自我们不认识的邮箱。
Can you {verify} the new bank details with the supplier directly? | 你能直接向供应商核实新的银行资料吗？
Use the {contact} number we already have on file. | 请用我们原先留档的联系电话。
We'll {hold} the transfer until the second reviewer signs off. | 第二位复核人批准前，我们会暂缓转账。
Only the authorised signatories can {release} this payment. | 只有获授权的签字人才能放行这笔付款。
Where do we {record} the outcome of the call? | 我们在哪里记录通话结果？`,
    briefing: `A supplier has asked us to {change its bank details}. | 一家供应商要求我们更改它的银行资料。
The request arrived just before today's payment run. | 申请在今天批量付款前不久送达。
We've {paused this transfer} while we check the details. | 核查期间，我们已暂停这笔转账。
The rest of the payments can go ahead as planned. | 其他款项可以按计划支付。
Our team will call the supplier on the number already on file. | 团队会用原先留档的号码联系供应商。
I'll {report back} once both reviewers have signed off. | 等两位复核人都批准后，我会再汇报。`,
    terms: [
      ["request", "payment request", "付款申请"],
      ["verify", "verify the details", "核实资料"],
      ["contact", "usual contact", "日常联系人"],
      ["hold", "on hold", "暂缓处理"],
      ["release", "release the funds", "放款"],
      ["record", "keep a record", "保留记录"],
    ],
    scene: { name: "紧急付款遇到收款账户变更", level: 2, turns: [
      { ask: "Can you release the payment now? It's urgent.", facts: ["收款资料有变", "需要先电话核实"], sample: "The bank details have changed. We need to verify them by phone first." },
      { ask: "Does that delay the whole batch?", facts: ["只暂停一笔", "其余照常支付"], sample: "We've put just one transfer on hold. The rest can go ahead as planned." },
    ] },
  },
  {
    id: "board", name: "董事会决策汇报", title: "Board recommendations",
    focus: "开头给建议，中间讲代价和风险，结尾说清希望董事决定什么。",
    short: `Would you {recommend a delay}? | 你会建议推迟吗？
Please {review the proposal}. | 请审阅提案。
What's the {payback period}? | 投资回收期多长？
What's the {main downside}? | 主要的不利因素是什么？
Let's set a {spending cap}. | 我们设个开支上限吧。
Should we {defer the decision}? | 我们要推迟决定吗？`,
    full: `I'd {recommend} starting with one site before expanding further. | 我建议先从一个地点开始，再考虑扩大。
The revised {proposal} includes a cheaper alternative for comparison. | 修订提案加入了一个成本更低的备选方案供比较。
The {payback period} depends on how much time the new system saves. | 投资回收期取决于新系统能节省多少时间。
The {downside} is that we'd have to close for a week. | 不利之处是我们得停业一周。
Can we {cap} the first phase at sixty thousand dollars? | 我们能把第一阶段开支控制在六万元以内吗？
We need a {decision} today to secure the quoted price. | 要锁定这个报价，我们今天就得作决定。`,
    briefing: `I'm {seeking approval} for a new ordering system at one outlet. | 我想申请批准在一家门店使用新点餐系统。
The initial cost is {sixty thousand dollars}. | 初期投入为六万元。
We expect to save twenty thousand dollars a year after maintenance. | 扣除维护费后，预计每年节省两万元。
That gives us {a simple payback period} of three years. | 这样算下来，简单投资回收期是三年。
If the savings are only half that, it takes six years. | 如果节省金额只有一半，回收期就是六年。
I'd {review the actual savings} before expanding to other outlets. | 我建议先复核实际节省金额，再推广到其他门店。`,
    terms: [
      ["recommend", "recommend a delay", "建议推迟"],
      ["proposal", "review the proposal", "审阅提案"],
      ["payback", "payback period", "投资回收期"],
      ["downside", "main downside", "主要不利因素"],
      ["cap", "spending cap", "开支上限"],
      ["decision", "defer the decision", "推迟决定"],
    ],
    scene: { name: "董事质疑项目回报", level: 3, turns: [
      { ask: "Why should we approve this investment now?", facts: ["初期投入六万元", "预计每年净节省两万元"], sample: "The initial cost is sixty thousand dollars. We expect annual savings of twenty thousand dollars after maintenance." },
      { ask: "What if we only save half as much?", facts: ["回收期延长至六年", "暂不推广到其他店"], sample: "Payback would take six years. I'd hold off on expanding to other outlets." },
    ] },
  },
];

export const workSeries: ContentText[] = [];
export const workCards: Card[] = [];
export const workScenes: Situation[] = [];
for (const t of workTopics) {
  const prefix = "workshop-" + t.id;
  const lesson = prefix + "-2";
  const stages = [
    [1, "短句", t.short], [2, "完整句", t.full], [3, "汇报", t.briefing],
  ] as const;
  for (const [stage, label, lines] of stages) {
    workSeries.push({ id: prefix + "-" + stage, title: t.name + " · " + label + " · " + t.title,
      stage, lines, focus: t.focus });
  }
  workScenes.push({ ...t.scene, lesson });
  const examples = (lines: string) => parseLines(lines).map(({ en, zh }) => ({ en, zh: zh! }));
  const short = examples(t.short), full = examples(t.full);
  t.terms.forEach(([word, phrase, meaning], i) => {
    workCards.push({ word, phrase, meaning, lesson, examples: [short[i], full[i]] });
  });
}
