import { workshopExtras } from "./work-extra";
import { parseLines, type ContentText } from "./types";
import { toneNames, type Situation, versions } from "./tone";
import type { Card } from "../lib/vocabulary";

// Each topic reuses six words in two contexts before a short briefing and a role play.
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
    scene: { role: "会议主持人对部门主管", name: "会议时间不够怎么办", level: 1, turns: [
      { ask: "Can we fit everything in today?", facts: ["只剩十分钟", "先定周末排班"], sample: "We only have ten minutes left. Let's settle the weekend rota first.",
        tones: ["Could we use our last ten minutes to settle the weekend rota?", "We have ten minutes left, so we're settling the weekend rota first."] },
      { ask: "What about the training budget?", facts: ["下次会议再谈", "今天先传阅预算草案"], sample: "Let's discuss it at the next meeting. I'll circulate the draft budget today.",
        tones: ["Could we take the training budget next time if I send the draft today?", "The training budget will have to wait until the next meeting. I'll send the draft today."] },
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
    scene: { role: "交接工作给同事", name: "同事临时请假如何交接", level: 1, turns: [
      { ask: "Who can cover payroll while you're away?", facts: ["由你复核工资", "周五中午前交财务部"], sample: "Could you review payroll and send it to finance by noon on Friday?",
        tones: ["Would you mind reviewing payroll and sending it to finance by noon on Friday?", "Please review payroll and get it to finance by noon on Friday without delay."] },
      { ask: "I can't open the folder. What should I do?", facts: ["向系统管理员申请权限", "不要用私人邮箱"], sample: "Ask the administrator for access. Please don't use your personal email.",
        tones: ["Could you ask the administrator for access and keep the file off personal email?", "Get access from the administrator. Do not send this file to a personal email address."] },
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
    scene: { role: "财务负责人对营运主管", name: "处理月结遗漏", level: 1, turns: [
      { ask: "Why are we still working on the close?", facts: ["还差一家店", "正在核对刷卡销售"], sample: "One outlet is still open in the system. We're checking its card sales.",
        tones: ["We still have one outlet to finish. Could we have a little time to check its card sales?", "One outlet is still outstanding. We won't close it until we've checked its card sales."] },
      { ask: "Is any cash missing?", facts: ["银行周一才处理付款", "下午发对账表"], sample: "The bank processed those payments on Monday. I'll send the reconciliation this afternoon.",
        tones: ["The bank only processed the payments on Monday. Would it help if I sent the reconciliation this afternoon?", "The payments went through on Monday. I'll send the reconciliation this afternoon so we can settle this."] },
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
    scene: { role: "财务负责人向总经理汇报", name: "解释预测下调", level: 2, turns: [
      { ask: "Why have you revised the quarterly forecast?", facts: ["新店延迟一个月", "预计少八万元销售额"], sample: "The opening is a month behind schedule. We expect eighty thousand dollars less in sales.",
        tones: ["It looks as though the one-month delay will cost us around eighty thousand dollars in sales.", "The one-month delay cuts projected sales by eighty thousand dollars. We need to reflect that."] },
      { ask: "What if the opening slips again?", facts: ["再做一个保守情景", "周三前汇报"], sample: "I'll run a more conservative scenario and report back by Wednesday.",
        tones: ["Would it help if I modelled a more conservative case and reported back by Wednesday?", "I'll run a more conservative case. You'll have it by Wednesday at the latest."] },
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
    scene: { role: "财务负责人回复外部审计师", name: "审计师要求补充证据", level: 2, turns: [
      { ask: "Did you find support for all twenty purchases?", facts: ["十九笔资料完整", "一笔缺签名"], sample: "We've got complete records for nineteen purchases. One delivery note is missing a signature.",
        tones: ["We have complete records for nineteen purchases. Could we look at the one missing signature together?", "Nineteen purchases are fully supported. One signature is missing, and we need to address that."] },
      { ask: "How else can you show that the goods arrived?", facts: ["提供仓库收货记录", "向供应商确认"], sample: "I can share the warehouse log and ask the supplier to confirm delivery.",
        tones: ["Would the warehouse log help while I seek confirmation from the supplier?", "I'll provide the warehouse log and obtain confirmation from the supplier. We need both on file."] },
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
    scene: { role: "财务负责人致电客户", name: "客户只愿意支付部分货款", level: 2, turns: [
      { ask: "Can we hold the entire payment until you check the delivery fee?", facts: ["请先付两万八千元", "争议费用另行核对"], sample: "Could you pay twenty-eight thousand dollars first? We'll check the disputed fee separately.",
        tones: ["Would you be able to settle twenty-eight thousand dollars while we look into the disputed fee separately?", "Please settle the twenty-eight thousand dollars now. The disputed fee will be handled separately."] },
      { ask: "When will I hear back about the charge?", facts: ["明天核对合同", "周五前书面回复"], sample: "I'll review the contract tomorrow and reply in writing by Friday.",
        tones: ["If that works for you, I'll check the contract tomorrow and reply in writing by Friday.", "I'll check the contract tomorrow. You'll have a written answer no later than Friday."] },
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
    scene: { role: "借款方与银行客户经理谈判", name: "银行要求立即接受报价", level: 3, turns: [
      { ask: "If we waive the fee, can you sign today?", facts: ["还要缩小利差", "需要委员会批准"], sample: "We'd still need a narrower spread. Any decision is subject to committee approval.",
        tones: ["We'd appreciate a narrower spread, and we'd still need to put the proposal to our committee.", "We need a narrower spread. We won't sign without committee approval."] },
      { ask: "How much of a reduction are you looking for?", facts: ["降低十个基点", "周四前收到书面报价"], sample: "We're looking for a reduction of ten basis points. Can we have that in writing by Thursday?",
        tones: ["Would you consider cutting the spread by ten basis points and sending a written offer by Thursday?", "We need a ten-basis-point reduction and a written offer by Thursday."] },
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
    scene: { role: "承租方与业主谈判", name: "争取装修免租期", level: 2, turns: [
      { ask: "We can give you two weeks free of rent. Will that work?", facts: ["装修需四周", "争取整月免租"], sample: "The work will take four weeks. Could you give us a full month free of rent?",
        tones: ["The work will take four weeks. Would you be open to a full month free of rent?", "The work takes four weeks. We need a full month free of rent for this to work."] },
      { ask: "What can you offer in return?", facts: ["愿意租三年", "租金维持不变"], sample: "We'd be willing to take a three-year lease if the rent stays the same.",
        tones: ["We could consider three years if you were able to keep the rent unchanged.", "We'll commit to three years only if the rent stays exactly where it is."] },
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
    scene: { role: "收购方回复卖方", name: "回应卖方催签", level: 3, turns: [
      { ask: "Can you make a binding offer this week?", facts: ["只看过租约草稿", "先要签字版本"], sample: "We've only seen a draft lease. We'd need a signed copy before making a binding offer.",
        tones: ["We've only seen a draft. Could you share the signed lease before we make a binding offer?", "We have only a draft. There will be no binding offer until we receive the signed lease."] },
      { ask: "What if the tenant decides to leave?", facts: ["重新评估租金收入", "可能调整报价"], sample: "We'd reassess the rental income and might have to revise our offer.",
        tones: ["We'd need to take another look at the rental income, which might affect our offer.", "We'll reassess the rental income. Until then, we can't guarantee the current offer."] },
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
    scene: { role: "营运负责人向管理层提议", name: "午餐销售下滑如何应对", level: 2, turns: [
      { ask: "Should we cut prices to bring customers back?", facts: ["人均消费稳定", "顾客因排队离开"], sample: "Average spend is stable. We're losing customers because the queue is too long.",
        tones: ["Average spend seems steady. Could we look at how many people leave the queue before changing prices?", "Average spend is stable. The queue is costing us customers, and that's what we need to fix."] },
      { ask: "What would you test first?", facts: ["午餐加开一个收银台", "两周后看结果"], sample: "I'd open another till at lunch and review the results in two weeks.",
        tones: ["Could we try a second till at lunchtime and see how things look in two weeks?", "Open a second till at lunch. I want the results reviewed in two weeks."] },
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
    scene: { role: "财务负责人回复催款的同事", name: "紧急付款遇到收款账户变更", level: 2, turns: [
      { ask: "Can you release the payment now? It's urgent.", facts: ["收款资料有变", "需要先电话核实"], sample: "The bank details have changed. We need to verify them by phone first.",
        tones: ["As the bank details have changed, could we verify them by phone before releasing the funds?", "The bank details have changed. Do not release the payment until we've verified them by phone."] },
      { ask: "Does that delay the whole batch?", facts: ["只暂停一笔", "其余照常支付"], sample: "We've put just one transfer on hold. The rest can go ahead as planned.",
        tones: ["Could we hold just this transfer and let the other payments go ahead as planned?", "Hold this transfer only. The rest of the batch must go ahead as scheduled."] },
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
    scene: { role: "项目负责人回答董事提问", name: "董事质疑项目回报", level: 3, turns: [
      { ask: "Why should we approve this investment now?", facts: ["初期投入六万元", "预计每年净节省两万元"], sample: "The initial cost is sixty thousand dollars. We expect annual savings of twenty thousand dollars after maintenance.",
        tones: ["Perhaps it would help to weigh the sixty thousand dollar outlay against annual net savings of twenty thousand dollars.", "The outlay is sixty thousand dollars. Judge it against the projected annual net savings of twenty thousand."] },
      { ask: "What if we only save half as much?", facts: ["回收期延长至六年", "暂不推广到其他店"], sample: "Payback would take six years. I'd hold off on expanding to other outlets.",
        tones: ["Payback would take six years. I'd be inclined to hold off on expanding to other outlets.", "At six years to pay back the investment, I won't support a rollout to other outlets."] },
    ] },
  },
  {
    id: "position", name: "战略定位", title: "Choosing where to compete",
    focus: "先说明要赢得哪类客户，再说愿意放弃什么。",
    short: `Which {customer segment} comes first? | 优先服务哪类客户？
Must we {compete on price}? | 我们一定要拼价格吗？
Where does {our advantage} lie? | 我们的优势在哪里？
How do we {build loyalty}? | 怎样留住顾客？
What's our {top priority}? | 我们的首要任务是什么？
How will we {measure success}? | 怎么衡量成效？`,
    full: `The lunch {segment} is growing faster than the dinner business. | 午餐市场比晚餐业务增长得快。
We can {compete} on speed without cutting every price. | 我们可以靠速度竞争，不必全面降价。
Our biggest {advantage} is how quickly we serve office workers. | 我们最大的优势是能快速服务上班族。
A reliable pickup time could {build loyalty} among regular customers. | 稳定的取餐时间能提高老顾客的忠诚度。
Reducing waiting times takes {priority} over adding new dishes. | 缩短等候时间比增加新菜品更优先。
Let's {measure} how often first-time customers come back. | 我们看看新顾客回头消费的频率。`,
    briefing: `Our rival has cut prices {across the board}. | 对手已经全面降价。
Matching them would eat into the profit on every order. | 跟进降价会侵蚀每一单的利润。
Our regulars tell us they have {very little time} for lunch. | 常客告诉我们，他们午餐时间很短。
I'd focus on serving them in {under five minutes}. | 我建议把重点放在五分钟内出餐。
That means putting the menu expansion on hold. | 这意味着暂缓扩充菜单。
Let's compare repeat visits and profit per order after six weeks. | 六周后我们再比较回头客到店次数和每单利润。`,
    terms: [
      ["segment", "customer segment", "客户群体"],
      ["compete", "compete on price", "打价格战"],
      ["advantage", "our advantage", "我们的优势"],
      ["loyalty", "build loyalty", "培养忠诚度"],
      ["priority", "top priority", "首要任务"],
      ["measure", "measure success", "衡量成效"],
    ],
    scene: { role: "策略负责人回应董事对价格战的质疑", name: "同行降价，要不要跟进", level: 3, turns: [
      { ask: "Our competitors have cut prices. Why aren't we following them?", facts: ["目标是午休时间有限的上班族", "用出餐速度竞争"], sample: "Our core customers are office workers on short lunch breaks. We can win on speed.",
        tones: ["Could we win over office workers on short lunch breaks by serving them faster?", "Our priority is office workers with limited time. We'll compete on speed."] },
      { ask: "So what are you prepared to give up?", facts: ["暂缓扩充菜单", "集中人手加快出餐"], sample: "I'd put the menu expansion on hold and move staff to the pickup counter.",
        tones: ["Could we pause the menu expansion and put more people on the pickup counter?", "Put the menu expansion on hold and move staff to the pickup counter."] },
      { ask: "What would convince you that the strategy is wrong?", facts: ["六周后回头率没升", "届时测试定向优惠"], sample: "If repeat visits haven't picked up in six weeks, I'd test a targeted offer.",
        tones: ["If repeat visits stay flat for six weeks, perhaps we could try a targeted offer.", "If repeat visits haven't improved in six weeks, we'll test a targeted offer."] },
    ] },
  },
  {
    id: "allocate", name: "资本配置", title: "Allocating capital",
    focus: "比较两个互斥方案，说明机会成本和改变决定的条件。",
    short: `Where should we {allocate capital}? | 资金该投向哪里？
What's the {projected return}? | 预期回报是多少？
What's our {best alternative}? | 最佳替代方案是什么？
Do we have {spare capacity}? | 我们还有闲置产能吗？
What's the {binding constraint}? | 最关键的限制因素是什么？
Should we {defer expansion}? | 要暂缓扩张吗？`,
    full: `We only have enough {capital} for one of the two projects. | 我们的资金只能支持两个项目中的一个。
The {projected return} looks attractive until we factor in downtime. | 把停业时间算进去之前，预计回报看起来很吸引人。
A smaller refurbishment gives us an {alternative} to opening another site. | 小规模翻新可以作为另开新店的替代方案。
The existing kitchen is operating at full {capacity} during lunch. | 现有厨房在午餐时段已满负荷运作。
The real {constraint} is the shortage of experienced supervisors. | 真正的制约是缺少有经验的主管。
I'd {defer} the second project until we see actual cash returns. | 我会等看到实际现金回报再启动第二个项目。`,
    briefing: `We can fund {one project this year}. | 今年我们只能为一个项目提供资金。
A new outlet offers more upside but needs a full management team. | 新店潜在收益更大，但需要完整的管理团队。
Upgrading the existing kitchen would {remove a bottleneck} at lunch. | 改造现有厨房能解决午市出餐瓶颈。
We already turn away orders because we lack capacity. | 我们已经因为产能不足而不得不拒单。
I'd fund the upgrade and {keep the new site in reserve}. | 我建议先投厨房改造，把新址作为备选。
We can reconsider once a store manager is ready to take over. | 等店长能接手时，我们可以重新考虑。`,
    terms: [
      ["capital", "allocate capital", "配置资本"],
      ["projected", "projected return", "预期回报"],
      ["alternative", "best alternative", "最佳替代方案"],
      ["capacity", "spare capacity", "闲置产能"],
      ["constraint", "binding constraint", "决定性的制约因素"],
      ["defer", "defer expansion", "暂缓扩张"],
    ],
    scene: { role: "财务负责人向投资委员会争取预算", name: "开新店还是改造老店", level: 3, turns: [
      { ask: "Why back the kitchen upgrade if the new site offers a higher return?", facts: ["现有门店已拒单", "新店还缺管理团队"], sample: "We're already turning orders away at lunch. We don't have a team ready for another opening.",
        tones: ["We're already turning orders away. Would it be wiser to address that while we lack a team for another site?", "We're turning away orders now. We don't have a management team for a new site."] },
      { ask: "What are we giving up by waiting?", facts: ["可能错失新址", "要求短期保留权"], sample: "We could lose the site. I'd ask the landlord for a short option to hold it.",
        tones: ["We might lose the site. Could we ask the landlord for a short option to hold it?", "We risk losing the site. Ask the landlord for a short option to hold it."] },
      { ask: "What would change your recommendation?", facts: ["找到合适店长", "新址客流得到验证"], sample: "I'd reconsider if we had a manager in place and reliable footfall data for the new site.",
        tones: ["I'd be happy to reconsider once we have a manager and firmer evidence of foot traffic.", "I won't reconsider until a manager is in place and the footfall figures are verified."] },
    ] },
  },
  {
    id: "partner", name: "自建还是合作", title: "Build or partner",
    focus: "先比较速度与控制权，再提出试点范围和退出安排。",
    short: `Do we need a {local partner}? | 我们需要当地合作伙伴吗？
When can we {launch the service}? | 我们什么时候可以推出服务？
Can we {retain control}? | 我们能保留控制权吗？
Are they asking for {exclusive rights}? | 他们要求独家权利吗？
Who sets the {service standards}? | 谁制定服务标准？
What's our {exit plan}? | 我们的退出计划是什么？`,
    full: `A {local partner} could help us reach customers outside our network. | 当地合作伙伴能帮我们接触现有渠道以外的客户。
We could {launch} in June if we use their delivery network. | 如果用他们的配送网络，我们六月就能上线。
We need to keep {control} of pricing and customer service. | 我们需要掌握定价权和客户服务。
I wouldn't give them {exclusive} access to all our stores. | 我不会让他们独家覆盖我们的所有门店。
We need agreed {standards} for late orders and refunds. | 我们需要就订单延误和退款的处理标准达成一致。
The agreement should let us {exit} if service deteriorates. | 协议应允许我们在服务恶化时退出。`,
    briefing: `Building our own delivery team would {take six months}. | 自建配送团队需要六个月。
A partner could get us started in four weeks. | 找合作伙伴四周就能启动。
The trade-off is {less control over the customer experience}. | 代价是我们对顾客体验的控制会减弱。
I'd start with a three-month trial at two outlets. | 我建议先在两家门店试行三个月。
We'll retain pricing authority and {handle complaints ourselves}. | 我们会保留定价权并自行处理投诉。
We can decide whether to expand once we see the delivery data. | 看到配送数据后，我们再决定是否扩大合作。`,
    terms: [
      ["partner", "local partner", "当地合作伙伴"],
      ["launch", "launch the service", "推出服务"],
      ["control", "retain control", "保留控制权"],
      ["exclusive", "exclusive rights", "独家权利"],
      ["standards", "service standards", "服务标准"],
      ["exit", "exit plan", "退出计划"],
    ],
    scene: { role: "总经理与董事讨论合作边界", name: "合作方要求长期独家", level: 3, turns: [
      { ask: "Why pay a partner when we could build our own team?", facts: ["四周就能上线", "自建要六个月"], sample: "A partner can get us started in four weeks. Building our own team would take six months.",
        tones: ["Could we use a partner to launch in four weeks rather than spend six months building our own team?", "A partner can launch in four weeks. Building our own team takes six months, and that's too long."] },
      { ask: "They want exclusivity across all outlets. Is that acceptable?", facts: ["拒绝全面独家", "只试两家门店"], sample: "I wouldn't agree to exclusivity across the network. I'd limit the trial to two outlets.",
        tones: ["Could we keep the trial to two outlets and leave network exclusivity off the table?", "We won't grant network-wide exclusivity. The trial is limited to two outlets."] },
      { ask: "What protection do we have if service slips?", facts: ["约定准时交付标准", "不达标可退出"], sample: "We'd agree on a target for on-time deliveries and reserve the right to exit if they miss it.",
        tones: ["Could we agree on a punctuality target and an exit clause in case they miss it?", "We need a clear on-time delivery target and the right to exit if they miss it."] },
    ] },
  },
  {
    id: "challenge", name: "董事会异议", title: "Challenging a proposal",
    focus: "认可目标，质疑关键假设，给出成本更低的验证方式。",
    short: `Can we {test the premise}? | 能先验证这个前提吗？
How strong is {underlying demand}? | 真实需求有多强？
May I {challenge that assumption}? | 我能质疑一下这个假设吗？
What's the {minimum threshold}? | 最低门槛是多少？
That's a {long-term commitment}. | 这是一项长期承诺。
Let's {revisit the decision}. | 我们重新审议一下这个决定吧。`,
    full: `The whole plan rests on the {premise} that demand will double. | 整个计划以需求翻倍为前提。
The promotion makes it hard to judge normal {demand}. | 促销让我们难以判断正常需求。
I'd like to {challenge} the assumption behind the growth figure. | 我想探讨一下增长数字背后的假设是否站得住脚。
We should agree on a sales {threshold} before signing another lease. | 签下一份租约前，我们应先商定销售门槛。
The proposed lease would lock us into a five-year {commitment}. | 拟议租约会把我们锁定五年。
We can {revisit} expansion when we have a full quarter of data. | 拿到完整一季的数据后，我们可以重新讨论扩张。`,
    briefing: `I {share the ambition} to grow faster. | 加快增长这个目标我认同。
My concern is how much weight we're giving the first month. | 我担心我们过于看重第一个月的表现。
Most of those sales came {during a promotion}. | 大部分销售来自促销期。
We don't yet know what customers will pay at full price. | 我们仍不清楚顾客愿意按原价购买多少。
I'd {approve one opening now} and hold the other two. | 我建议现在批准一家新店，另外两家先缓一缓。
Let's review eight weeks of full-price sales before we commit further. | 先看八周原价销售表现，再决定是否增加投入。`,
    terms: [
      ["premise", "test the premise", "验证前提"],
      ["demand", "underlying demand", "真实需求"],
      ["challenge", "challenge that assumption", "质疑这个假设"],
      ["threshold", "minimum threshold", "最低门槛"],
      ["commitment", "long-term commitment", "长期承诺"],
      ["revisit", "revisit the decision", "重新审议决定"],
    ],
    scene: { role: "管理层向董事长提出不同意见", name: "董事长坚持立即扩张", level: 3, turns: [
      { ask: "The first month was excellent. Why not approve all three sites?", facts: ["肯定增长目标", "首月受促销影响"], sample: "I support faster growth. My concern is that the promotion inflated our first month's sales.",
        tones: ["I share your ambition for growth. Could the promotion have made the first month look stronger than usual?", "I support growth, but we can't base this decision on sales inflated by a promotion."] },
      { ask: "Are you asking the board to delay the entire plan?", facts: ["现在批准一家", "另外两家暂缓"], sample: "I'd approve one site today and hold the other two until we have better evidence.",
        tones: ["Could we approve one site now and keep the other two under review?", "I'm prepared to support one site today. The other two must wait."] },
      { ask: "What evidence would be enough for you?", facts: ["观察八周原价销售", "与盈亏平衡点比较"], sample: "I'd compare eight weeks of full-price sales with the break-even level for each site.",
        tones: ["Would eight weeks of full-price sales against each site's break-even level give us a fair test?", "I need eight weeks of full-price sales compared with each site's break-even level before we proceed."] },
    ] },
  },
  {
    id: "price", name: "收购估值博弈", title: "Bridging a valuation gap",
    focus: "把已实现业绩和未来增长分开定价，谈清交付条件。",
    short: `What's the {asking price}? | 卖方要价多少？
Let's look at {normalised earnings}. | 我们看看经调整的常态盈利吧。
What {earnings multiple} did you use? | 你们用了多少倍盈利估值？
Why {pay a premium}? | 为什么要付溢价？
How much would we {pay upfront}? | 我们要先付多少？
Let's agree on a {performance milestone}. | 我们约定一个业绩里程碑吧。`,
    full: `How much of the {price} reflects growth that hasn't happened yet? | 价格中有多少反映的是尚未实现的增长？
Last year's {earnings} included a gain on the sale of land. | 去年的盈利包含一笔出售土地的收益。
I'd apply the same {multiple} to a more conservative profit figure. | 我会用同样的倍数乘以更保守的利润数字。
We could justify a {premium} if the contracts were renewed. | 如果合同续签，支付溢价就有理由了。
We can increase the total price without increasing the {upfront} payment. | 我们可以提高总价，同时保持首付款不变。
The final payment would depend on meeting a profit {milestone}. | 最后一笔款项将取决于是否达到约定的利润目标。`,
    briefing: `The seller wants {eight million dollars} for the business. | 卖方对这门生意要价八百万元。
Our base case supports a price of seven million. | 按我们的基准情景，合理价格是七百万元。
The difference comes down to {one major contract}. | 差价的关键是一份重要合同。
It expires next year, and renewal is still uncertain. | 合同明年到期，能否续签还不确定。
I'd offer seven million now and {tie the rest to renewal}. | 我会提出现在付七百万元，余款与续约挂钩。
Both sides would need to agree on the minimum contract value. | 双方需要就续约的最低合同金额达成一致。`,
    terms: [
      ["price", "asking price", "卖方要价"],
      ["earnings", "normalised earnings", "经调整的常态盈利"],
      ["multiple", "earnings multiple", "盈利倍数"],
      ["premium", "pay a premium", "支付溢价"],
      ["upfront", "pay upfront", "预先支付"],
      ["milestone", "performance milestone", "业绩里程碑"],
    ],
    scene: { role: "买方与卖方谈价格和付款条件", name: "卖方坚持按明年利润定价", level: 3, turns: [
      { ask: "We won't sell for less than eight million. Can you meet that price?", facts: ["首付七百万元", "余下一百万元以续约为条件"], sample: "We can pay seven million upfront and another million if the contract is renewed.",
        tones: ["Would you consider seven million upfront and another million on renewal of the contract?", "Seven million upfront is our limit. The remaining million is conditional on renewal."] },
      { ask: "What if the customer renews at a much lower price?", facts: ["续约金额需设下限", "签约前约定"], sample: "We'd need a minimum renewal value. Let's agree on that before we sign.",
        tones: ["Could we agree on a minimum renewal value before signing?", "We won't sign until we've agreed on a minimum renewal value."] },
      { ask: "Then why should we accept your offer today?", facts: ["保留八百万元总价的可能", "不要求现在作决定"], sample: "The full eight million is still on the table. You don't have to decide today.",
        tones: ["The full eight million remains possible. Please feel free to take some time to think it over.", "Eight million remains possible on those terms. We're not asking for a decision today."] },
    ] },
  },
  {
    id: "trade", name: "商务谈判与让步", title: "Trading concessions",
    focus: "先问对方看重什么，再把每项让步和对方的承诺绑定。",
    short: `Could we discuss a {volume discount}? | 我们能谈谈批量折扣吗？
Can you guarantee a {minimum volume}? | 你们能保证最低采购量吗？
What are your {payment terms}? | 你们的付款条件是什么？
Do we have {some flexibility}? | 我们有商量的余地吗？
That's {another concession}. | 这又是一项让步。
Let's review {the whole package}. | 我们看一下整套条件吧。`,
    full: `We can offer a {discount} if you guarantee a monthly order volume. | 如果你们保证每月订货量，我们可以给折扣。
The unit price depends on the {volume} you can commit to. | 单价取决于你们能承诺的采购量。
We could improve the price in exchange for shorter {payment terms}. | 如果缩短账期，我们可以在价格上让步。
We have more {flexibility} on delivery dates than on price. | 交货日期比价格有更大的商量空间。
What would we get in exchange for that {concession}? | 我们作这项让步能换来什么？
I can support this {package} if it includes a minimum order. | 如果包含最低订购量，我可以支持这套方案。`,
    briefing: `You've asked for {five percent off} our standard price. | 你们要求在标准价上打九五折。
I understand that keeping costs down matters to you. | 我理解控制成本对你们很重要。
For us, the key issue is {predictable demand}. | 对我们而言，关键是需求可预测。
With a firm monthly order, we could offer three percent off. | 有确定的月订单，我们可以优惠百分之三。
For five percent, we'd also need {payment within fifteen days}. | 若要优惠百分之五，还需要在十五天内付款。
Which of those arrangements works better for you? | 这两种安排哪一种更适合你们？`,
    terms: [
      ["discount", "volume discount", "批量折扣"],
      ["volume", "minimum volume", "最低采购量"],
      ["terms", "payment terms", "付款条件"],
      ["flexibility", "some flexibility", "一定的灵活性"],
      ["concession", "another concession", "进一步让步"],
      ["package", "the whole package", "整套条件"],
    ],
    scene: { role: "供应商面对大客户压价", name: "大客户要求无条件降价", level: 3, turns: [
      { ask: "We need five percent off. What can you do?", facts: ["保证每月订单量", "十五天内付款"], sample: "We can offer five percent off with a guaranteed monthly volume and payment within fifteen days.",
        tones: ["Could we make five percent work if you guarantee monthly volume and pay within fifteen days?", "Five percent requires both a monthly volume guarantee and payment within fifteen days."] },
      { ask: "Our payment cycle is fixed. Can you still give us a discount?", facts: ["维持原有账期", "承诺月采购量可优惠百分之三"], sample: "With your current payment terms, we can offer three percent off for a firm monthly order.",
        tones: ["If your payment terms stay as they are, could we agree on three percent off for a firm monthly order?", "With the current payment terms, three percent is our limit, and it requires a firm monthly order."] },
      { ask: "Just give us the lower price now and we'll discuss volume later.", facts: ["先确认订量再折扣", "可保留报价到周五"], sample: "The discount depends on confirmed volume. I can hold the offer until Friday.",
        tones: ["Could you confirm the volume first? I'd be happy to keep the discount open until Friday.", "No discount without confirmed volume. The offer expires on Friday."] },
    ] },
  },
  {
    id: "impasse", name: "谈判僵局与退出", title: "Handling an impasse",
    focus: "重申共同目标，划清授权边界，给出替代方案和截止时间。",
    short: `Who has {signing authority}? | 谁有签约权限？
What's our {upper limit}? | 我们的上限是多少？
Is there {a workable compromise}? | 有可行的折中方案吗？
Could you {extend the deadline}? | 能延长期限吗？
Are we prepared to {walk away}? | 我们准备好退出谈判了吗？
When can we {resume talks}? | 我们何时能恢复谈判？`,
    full: `A contract of this size falls outside my {authority}. | 这个金额的合同超出了我的权限。
The proposed increase exceeds the {limit} approved by our board. | 拟议涨幅超过了董事会批准的上限。
A shorter contract might give us room for {compromise}. | 缩短合同期限或许能让双方有妥协的空间。
We can {extend} the current arrangement for one more month. | 我们可以把现有安排再延长一个月。
I'd {walk away} if they insist on unlimited liability. | 如果他们坚持无限责任，我会退出谈判。
We'd be happy to {resume} discussions once the scope is clear. | 范围明确后，我们很乐意恢复商谈。`,
    briefing: `We both want to {avoid a break in service}. | 我们都希望服务不中断。
The current proposal would tie us in for five years. | 现有方案会把我们绑定五年。
I have authority to approve {up to two years}. | 我的审批权限最多为两年。
We could start with two years and review the terms after eighteen months. | 可以先签两年，十八个月后检讨条款。
If that doesn't work, we'll {explore other suppliers}. | 如果行不通，我们会接洽其他供应商。
I'd be happy to talk again if your position changes. | 如果你们的立场有变，我很愿意再谈。`,
    terms: [
      ["authority", "signing authority", "签约权限"],
      ["limit", "upper limit", "上限"],
      ["compromise", "a workable compromise", "可行的折中方案"],
      ["extend", "extend the deadline", "延长期限"],
      ["walk", "walk away", "退出谈判"],
      ["resume", "resume talks", "恢复谈判"],
    ],
    scene: { role: "采购负责人面对供应商最后通牒", name: "供应商逼你当场签约", level: 3, turns: [
      { ask: "This offer expires today. Can you sign for five years?", facts: ["无权签五年", "授权上限两年"], sample: "I can't sign a five-year agreement. My authority is limited to two years.",
        tones: ["I'm afraid I can only approve two years. Could we work within that limit instead of five?", "I have authority for two years only. I will not sign for five."] },
      { ask: "We need a longer commitment. How do you propose we proceed?", facts: ["先签两年", "十八个月后复议"], sample: "Let's start with two years and review the terms after eighteen months.",
        tones: ["Would you be open to a two-year term with a review after eighteen months?", "Our position is a two-year term with a review after eighteen months."] },
      { ask: "Five years or nothing. What's your final answer?", facts: ["拒绝现有条件", "条件有变可恢复商谈"], sample: "We'll pass on the current terms. We're open to resuming talks if those terms change.",
        tones: ["I'm afraid we can't proceed on these terms. We'd be happy to talk again if they change.", "We reject the current terms. We'll reopen discussions only if those terms change."] },
    ] },
  },
  {
    id: "risk", name: "风险情景与止损", title: "Setting risk limits",
    focus: "先量化最坏情景，指定触发行动的信号和责任人。",
    short: `What's our {downside scenario}? | 我们的下行情景是什么？
How large is our {cash buffer}? | 我们有多少现金缓冲？
What would {trigger a review}? | 什么情况会触发复核？
Should we {freeze hiring}? | 要冻结招聘吗？
How do we {protect cash flow}? | 我们如何保障现金流？
When should we {escalate the issue}? | 什么时候应该上报这个问题？`,
    full: `The {downside scenario} assumes sales fall for three consecutive months. | 下行情景假设销售额连续三个月下降。
A larger {buffer} would give us time to renegotiate supplier terms. | 更大的现金缓冲能给我们时间重谈供应商条款。
A second missed payment would {trigger a review} of the credit limit. | 再次逾期付款会触发信用额度复核。
We could {freeze} nonessential spending without affecting daily operations. | 我们可以暂停非必要开支而不影响日常营运。
We should {protect} payroll even if customers pay us late. | 即使客户延迟付款，我们也应保障工资发放。
Please {escalate} any breach of the limit to the finance director. | 任何超出限额的情况请上报财务总监。`,
    briefing: `Our base case leaves us with {three months of cash}. | 基准情景下我们的现金够用三个月。
That falls to six weeks if two major customers pay late. | 如果两家大客户延迟付款，现金就只够用六周。
I'd set {eight weeks} as our minimum cash buffer. | 我建议把八周设为最低现金缓冲。
Below that level, we'd pause new store openings. | 低于这条线，我们就暂停开新店。
Payroll and essential supplies would {remain protected}. | 工资和必要物资的资金仍会得到保障。
Finance will update the board every Friday until the buffer recovers. | 现金缓冲恢复前，财务部每周五向董事会汇报。`,
    terms: [
      ["scenario", "downside scenario", "下行情景"],
      ["buffer", "cash buffer", "现金缓冲"],
      ["trigger", "trigger a review", "触发复核"],
      ["freeze", "freeze hiring", "冻结招聘"],
      ["protect", "protect cash flow", "保障现金流"],
      ["escalate", "escalate the issue", "向上级报告问题"],
    ],
    scene: { role: "财务负责人向董事会说明现金底线", name: "现金压力下还要扩张吗", level: 3, turns: [
      { ask: "Can the business afford another opening if our customers pay late?", facts: ["两家大客户延付只剩六周现金", "低于八周底线"], sample: "If both major customers pay late, we'd have six weeks of cash. That's below our eight-week minimum.",
        tones: ["If both major customers pay late, we'd have six weeks of cash. Could we consider what that means for our eight-week minimum?", "Late payments from both major customers would leave six weeks of cash. That breaches our eight-week minimum."] },
      { ask: "What exactly would you stop, and what would you protect?", facts: ["暂停开新店", "保障工资和必要物资"], sample: "We'd pause new openings and protect payroll and essential supplies.",
        tones: ["Could we pause new openings so we can protect payroll and essential supplies?", "Freeze new openings. Payroll and essential supplies must be protected."] },
      { ask: "Who will tell us when it's safe to restart?", facts: ["财务部每周五汇报", "恢复至八周后重新评估"], sample: "Finance will report every Friday. We'll reassess once the buffer is back to eight weeks.",
        tones: ["Could finance update us every Friday so we can reassess when the buffer reaches eight weeks?", "Finance must report every Friday. We won't reassess until the buffer is back to eight weeks."] },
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
      stage, lines: lines + "\n" + workshopExtras.get(t.id)![stage-1], focus: t.focus });
  }
  const toneLesson = prefix + "-tone";
  const variants = t.scene.turns.flatMap(turn => versions(turn).map((en, i) =>
    en + " | " + toneNames[i] + " · " + turn.facts.join("，") + "。"));
  workSeries.push({ id: toneLesson, title: t.name + " · 语气对照", stage: 2,
    focus: t.scene.role + "。同一立场，试着用三种方式表达。", lines: variants.join("\n") + "\n" + workshopExtras.get(t.id)![3] });
  workScenes.push({ ...t.scene, lesson, toneLesson });
  const examples = (lines: string) => parseLines(lines).map(({ en, zh }) => ({ en, zh: zh! }));
  const short = examples(t.short), full = examples(t.full);
  t.terms.forEach(([word, phrase, meaning], i) => {
    workCards.push({ word, phrase, meaning, lesson, examples: [short[i], full[i]] });
  });
}
