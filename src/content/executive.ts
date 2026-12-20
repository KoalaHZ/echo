import { followups } from "./followups";
import type { ContentText } from "./types";

export const executiveTones = ["委婉", "日常", "正式", "坚定", "严厉"];
export const executiveTips = [
  "先留出讨论空间，适合初次沟通或向上建议。",
  "熟悉的同事之间，直接提出需要。",
  "正式会议或对外沟通，明确请求与条件。",
  "清楚说明底线，适合对方再次试探时。",
  "仅在反复违约或风险升级时使用，注意权限和关系。",
];

// Each row is a distinct intent, audience and five ways to express it.
// The Chinese prompt stays constant so learners can recall the same intent in different registers.
const material = `
#strategy|企业战略
pilot|先试点再扩张|管理团队|先在一家门店试行，再考虑全面推广。
Could we try this at one outlet before going any further?
Let's test it at one store before we roll it out.
I propose a single-site pilot before any wider rollout.
I want one store to test this before we expand.
Stop the rollout until we've tested this at one site.
exit|明确退出条件|投资委员会|投资前先约定什么情况下退出。
Might it help to agree on an exit plan before we invest?
Let's decide when we'd walk away before we put money in.
I recommend setting exit criteria before committing capital.
We need clear exit triggers before we invest.
Do not commit any funds until the exit conditions are agreed.
edge|说清竞争优势|业务负责人|说明客户为什么会选我们而非竞争者。
Could you help me understand why customers might choose us over the competition?
What makes customers pick us over our rivals?
Please identify our competitive advantage from the customer's perspective.
I need a clear reason for customers to choose us over the alternatives.
Drop the slogans and tell me why customers would pick us over a competitor.
focus|聚焦核心业务|业务部门|暂停非核心项目，集中资源保住主营业务。
Would it make sense to pause side projects and focus on our core business?
Let's put the extras on hold and protect the main business.
I propose suspending noncore projects to safeguard our primary operations.
We need to freeze secondary projects and focus on the core business.
Stop all nonessential projects now and redirect resources to our main business.
build|自建还是外包|技术负责人|在决定前比较自建和外包的总成本。
Could we look at the full cost of both options before deciding whether to outsource?
Let's compare the total cost of building it ourselves with outsourcing it before we decide.
Please submit a full cost comparison of internal development and outsourcing before approval.
I need both options fully costed before we choose a supplier or build in-house.
Do not commit either way until you've compared the full costs of building and outsourcing.
channel|验证新渠道|销售负责人|验证线上销售是否带来新增客户。
Could we check whether online sales are bringing in new customers?
Are we getting new customers from the website?
Please verify whether our online channel is attracting additional customers.
I need evidence that online sales are bringing in new customers.
Stop counting repeat buyers as new customers and verify who the website actually attracts.
#board|董事会沟通
defer|暂缓表决|董事会|建议等估值报告出来再表决。
Would the board be open to waiting for the valuation before voting?
Let's vote once we have the valuation report.
I move that we defer the vote pending receipt of the valuation report.
I cannot support a vote without the valuation report.
I formally object to proceeding with a vote before we receive the valuation.
dissent|记录不同意见|会议主席|请把我对方案的反对意见记入会议纪要。
Would you mind noting my objection to the proposal in the minutes?
Please put my objection to the proposal in the minutes.
I request that my dissent on this proposal be formally recorded.
My objection to this proposal must appear in the minutes.
I cannot accept minutes that omit my objection to the proposal.
agenda|拆分两个议案|会议主席|要求把两项议案分开表决。
Could we perhaps take the two proposals separately?
Can we vote on each proposal separately?
I request a separate vote on each of the two resolutions.
We need two distinct votes on these proposals.
I object to bundling these resolutions into a single vote.
conflict|披露潜在利益冲突|项目成员|讨论前请申报与供应商的任何利益关系。
Before we start, could you mention any ties you might have to the supplier?
Please flag any links to the supplier before we discuss this.
Please disclose any interest in the supplier before deliberations begin.
I need all supplier relationships declared before this discussion starts.
Do not take part in the discussion until you've disclosed any ties to the supplier.
mandate|限定授权范围|管理层|本次授权只涵盖谈判，不包括签约。
May I clarify that we're only authorising negotiations at this stage?
You can negotiate the deal, but you can't sign it.
The mandate covers negotiations only and excludes execution of the agreement.
You have authority to negotiate, not to sign.
Do not sign anything under this mandate. It only permits negotiations.
papers|提前发会议材料|公司秘书团队|请至少提前三天发送董事会材料。
Could we aim to circulate the board papers at least three days in advance?
Please send the board pack at least three days before the meeting.
Kindly distribute the board papers no fewer than three days before the meeting.
I need the board pack at least three days ahead of every meeting.
Late papers are unacceptable. Send the pack at least three days in advance.
#finance|财务管理
cash|更新现金流预测|财务经理|今天更新未来十三周的现金流预测。
Would you be able to refresh the thirteen-week cash forecast today?
Can you update the thirteen-week cash forecast today?
Please provide an updated thirteen-week cash flow projection today.
I need the revised thirteen-week cash forecast by the end of today.
The thirteen-week forecast is overdue. Update the cash figures today without fail.
margin|解释毛利率下降|营运总监|把毛利率下滑分解为价格及成本影响。
Could you walk us through how pricing and costs affected the margin decline?
How much of the margin drop came from prices and how much from costs?
Please quantify the separate effects of pricing and costs on the decline in gross margin.
I need the margin decline split into price and cost effects.
A single figure won't do. Break the margin loss down by price and cost.
budget|冻结非必要支出|部门负责人|暂停可酌情决定的开支，直到预算获批。
Could we hold off on discretionary spending until the budget is approved?
Let's pause optional spending until we get budget approval.
Please suspend discretionary expenditure pending budget approval.
No discretionary purchases can go ahead until the budget is approved.
Stop all discretionary spending immediately and wait for budget approval.
collection|追回逾期款项|应收账款主管|今天向客户确认具体的还款日期。
Could you see if the customer can confirm a payment date today?
Get a firm payment date from the customer today, please.
Please obtain confirmation of the settlement date from the customer today.
I need the customer to commit to a specific payment date today.
No more vague promises. Get a definite payment date from the customer today.
profit|区分经常性利润|财务团队|把一次性收益与经常性利润分开列示。
Could we show the one-off gains separately from recurring earnings?
Let's split out the one-off gains from recurring profit.
Please present nonrecurring gains separately from recurring earnings.
I need a clear separation between recurring profit and one-off gains.
Do not include one-off gains in recurring profit. Show them separately.
buffer|保留现金储备|财资主管|保留至少两个月的营运开支作为现金缓冲。
Could we keep at least two months of operating expenses in reserve?
Let's hold enough cash to cover at least two months of running costs.
Please maintain a cash reserve equivalent to at least two months of operating expenses.
We must keep at least two months of operating costs in cash.
Do not let cash reserves fall below two months of operating expenses.
#funding|银行与融资
spread|下调贷款利差|银行客户经理|要求把贷款利差再降低十个基点。
Would there be any room to trim the spread by another ten basis points?
Can you take another ten basis points off the margin?
We request a further reduction of ten basis points in the lending spread.
We need another ten basis points off the spread to proceed.
Unless you cut the spread by another ten basis points, we'll walk away.
lock|缩短锁定期|银行客户经理|要求把锁定期缩短到一年。
Would your team consider a shorter lock-in period of one year?
Can we bring the lock-in down to one year?
We propose reducing the lock-in period to twelve months.
We can only accept a lock-in of one year or less.
Take out the longer lock-in. One year is our absolute limit.
fee|免收提前还款费用|银行信贷团队|要求豁免提前还款手续费。
Is there any flexibility on waiving the early repayment fee?
Could you waive the prepayment fee?
We formally request a waiver of the early repayment charge.
We'll need the prepayment fee waived before we sign.
Remove the early repayment charge or we'll take our business elsewhere.
security|拒绝追加抵押|银行客户经理|现有抵押已经足够，拒绝追加抵押品。
Could we stay with the existing security package?
We'd like to keep the current collateral as it stands.
We consider the existing security sufficient and decline the request for additional collateral.
We won't pledge any assets beyond the existing collateral.
Stop requesting further security. The existing collateral is our final offer.
covenant|争取更大财务余量|贷款方|希望财务契约能为季节性波动预留空间。
Could we allow a little more headroom for seasonal swings in the covenant?
Can we build a seasonal buffer into the covenant?
We request additional covenant headroom to accommodate seasonal fluctuations.
The covenant must leave enough room for seasonal volatility.
We reject any covenant that leaves no room for seasonal fluctuations.
offer|要求书面报价|银行客户经理|要求银行在周五前提供书面融资条款。
Would you be able to put the financing terms in writing by Friday?
Can you send the loan terms in writing by Friday?
Please provide a written financing proposal by Friday.
We need the facility terms in writing by Friday to proceed.
If we don't have written terms by Friday, we'll drop your bank from the shortlist.
#deals|投资与并购
value|质疑估值依据|卖方顾问|请用近期可比交易支持估值。
Could you share some recent deals that might support this valuation?
Which recent transactions back up your valuation?
Please substantiate the valuation with recent comparable transactions.
We need recent comparable deals to justify this valuation.
We won't entertain this valuation without evidence from recent comparable sales.
access|开放尽调资料|卖方团队|要求在报价前查阅全部租约。
Would it be possible to review all the leases before we make an offer?
Can we see every lease before we put in a bid?
We request access to all leases before submitting an offer.
We need to review every lease before we bid.
There will be no offer until we have seen all the leases.
deposit|坚持退还订金|交易对手|尽调未通过时，订金必须全额退还。
Could we agree on a full refund of the deposit if due diligence is unsatisfactory?
Can we get the whole deposit back if the checks don't work out?
We require a full deposit refund if the due diligence findings are unsatisfactory.
The entire deposit must be refundable if we are not satisfied with due diligence.
We will not pay a deposit unless failed due diligence triggers a full refund.
repair|扣减维修成本|卖方|从购买价中扣除已核实的维修费用。
Could we reflect the verified repair costs in a lower purchase price?
Let's take the confirmed repair costs off the price.
We propose deducting the verified cost of repairs from the purchase consideration.
We need the price reduced by the full amount of the verified repairs.
Deduct the confirmed repair costs in full or we won't proceed at this price.
return|检验投资回报|投资分析师|在入住率降至七成时重新测算回报。
Could you show us what returns might look like at seventy percent occupancy?
Can you rerun the numbers at seventy percent occupancy?
Please recalculate the investment return assuming an occupancy rate of seventy percent.
I need the return modelled at seventy percent occupancy before I decide.
Do not present another forecast without showing the return at seventy percent occupancy.
permit|核实经营许可|尽调团队|在签约前独立核实许可证能否转让。
Could we get independent confirmation that the licence is transferable before we sign?
Let's have someone independent check the licence transfer before signing.
Please obtain independent verification of licence transferability before execution.
We need independent confirmation that the licence can be transferred before we sign.
Do not sign until an independent party has verified that the licence is transferable.
#bargain|商务谈判
volume|以采购量换折扣|采购方|只有承诺年度采购量，才提供折扣。
Could we link the discount to an annual volume commitment?
We can offer a discount if you commit to an annual volume.
The discount is conditional upon a firm annual purchase commitment.
We need a yearly volume commitment before we can reduce the price.
No annual volume commitment means no discount. That's final.
scope|拒绝免费加项|客户|额外工作需另行收费。
Would you be open to a separate quote for the extra work?
That extra work will cost more.
Additional work will be subject to a separate charge.
We cannot take on the extra work without an additional fee.
Stop adding unpaid work to the scope. Any extras will be billed separately.
floor|守住报价底线|采购方|当前报价已是最低价。
I'm afraid we have very little room here. This is our best price.
That's as low as we can go.
The quoted amount represents our final and lowest offer.
We won't reduce the price any further.
This is our floor. Further demands for a price cut will end the discussion.
trade|换取更长账期|供应商|接受新价格的前提是账期延长至六十天。
Could we make the new price work with sixty-day payment terms?
We can take that price if you give us sixty days to pay.
Acceptance of the revised price is subject to a sixty-day payment period.
We need sixty days to pay or the new price won't work.
We're rejecting the price increase unless you extend payment terms to sixty days.
pause|打破谈判僵局|谈判对手|先休会，等双方有新方案再谈。
Would a short break help us both come back with fresh ideas?
Let's pause and meet again when we both have new proposals.
I suggest adjourning until both sides have prepared revised proposals.
We should only reconvene once both parties have something new to offer.
This discussion is going nowhere. We won't resume until both sides bring new proposals.
summary|锁定已谈妥条件|交易对手|要求书面确认已谈妥的条件，避免重开讨论。
Could we put the agreed points in writing so we don't have to revisit them?
Let's write down what we've settled and move on.
Please confirm the agreed terms in writing to avoid reopening settled matters.
We need written confirmation now. The agreed terms must stand.
Confirm the agreed terms in writing. We will not renegotiate them.
#audit|审计与内控
evidence|要求审计证据|审计项目组|请用原始凭证支持这笔调整。
Could you help me trace this adjustment back to the source documents?
Can you show me the original records behind this adjustment?
Please provide the source documentation supporting the proposed adjustment.
I need original documents to support this adjustment before I accept it.
I won't accept an unsupported adjustment. Produce the original records.
cutoff|复核跨期收入|财务经理|按交货日期复核年末收入截止。
Could we double-check the year-end sales cutoff against the delivery dates?
Let's check year-end sales against the actual delivery dates.
Please review the year-end revenue cutoff using the delivery records.
I need every year-end sales entry checked against its delivery date.
Do not sign off on the year-end cutoff until you've verified the delivery dates.
approval|分离付款审批|付款团队|付款的制单人不能同时审批同一笔付款。
Could we have someone other than the preparer approve each payment?
Let's keep payment preparation and approval in separate hands.
The person preparing a payment must not approve the same transaction.
You cannot approve a payment you've prepared yourself.
Stop approving your own payment requests immediately.
exception|追踪内控整改|内控负责人|为每项未解决问题指定负责人及期限。
Could we agree on an owner and a deadline for each open issue?
Let's give every outstanding issue an owner and a due date.
Please assign responsibility and a completion date to each unresolved finding.
Every open finding needs a named owner and a firm deadline.
I will reject any action plan that leaves an open issue without an owner or deadline.
estimate|挑战会计估计|财务团队|请解释为何本年改变估计假设。
Could you talk us through what prompted the change in assumptions this year?
Why did we change the assumptions behind this year's estimate?
Please explain the rationale for revising the assumptions underlying this year's estimate.
I need a clear explanation of why the assumptions changed this year.
An unexplained change is unacceptable. Justify this year's revised assumptions.
release|核实披露数字|披露团队|公告发布之前核对所有数字与已批准报表。
Could we check the announcement figures against the approved accounts before release?
Let's match every number to the approved accounts before we publish.
Please reconcile all figures in the announcement to the approved statements prior to publication.
We need every figure checked against the approved accounts before release.
Do not publish until every figure has been verified against the approved statements.
#team|团队管理
report|催交财务报告|财务经理|今天下午交财务报告。
Would it be possible to send me the financial report this afternoon?
Can you get the financial report to me this afternoon?
Please ensure the financial report is submitted this afternoon.
I need the financial report on my desk this afternoon.
We've already missed the deadline. Deliver the financial report this afternoon without fail.
owner|明确项目责任|项目经理|指定一人对项目交付负总责。
Could we ask one person to take overall responsibility for delivery?
Let's put one person in charge of delivering the project.
Please designate a single individual accountable for project delivery.
I need one named person responsible for delivery.
Stop passing responsibility around. Name one person accountable for delivery.
escalate|提前报告风险|项目团队|发现延期风险立即上报，不要等到周会。
Could you flag any risk of delay as soon as you spot it, ahead of our weekly meeting?
Let me know right away if we're slipping. Don't wait for the weekly meeting.
Please escalate any risk of delay immediately rather than waiting for the weekly review.
I expect immediate notice of any potential delay, even before our weekly meeting.
Do not sit on a delay until the weekly meeting. Escalate it immediately.
quality|纠正重复错误|分析师|提交前复核公式，防止再次出错。
Could you give the formulas another look before sending the file to avoid a repeat?
Check the formulas before you send it so we don't get the same error again.
Please verify the formulas before submission to prevent a recurrence.
I need every formula checked before submission. We cannot repeat that error.
This mistake has happened twice. Do not send another file with unchecked formulas.
capacity|调整工作优先级|部门主管|本周优先完成月结，培训改期。
Could we move the training so the team can focus on closing the books this week?
Let's reschedule training and get the month-end close done this week.
Please prioritise this week's month-end close and defer the training session.
The close comes first this week. Move the training to another date.
Cancel this week's training slot and reschedule it. The month-end close takes priority.
feedback|私下处理绩效问题|部门经理|个别员工的绩效问题应私下讨论。
Would it be better to discuss individual performance concerns in private?
Let's talk about that person's performance in private.
Please address individual performance matters in a confidential setting.
I expect performance concerns about individual employees to be discussed privately.
Stop discussing individual performance in public. Take it offline now.
#lease|物业与租赁
rent|拒绝租金涨幅|业主|不能接受百分之十的租金涨幅。
I'm afraid a ten percent rent increase would be difficult for us to accept.
We can't agree to a ten percent rent hike.
We are unable to accept the proposed ten percent increase in rent.
A ten percent increase in rent is off the table.
We reject the ten percent increase. Withdraw it or we'll end the renewal talks.
fitout|争取装修免租期|业主|装修期间要求两个月免租期。
Would you consider two months free of rent while we fit out the unit?
Can we have two rent-free months for the fit-out?
We request a two-month rent-free period for fitting out the premises.
We need a full two months rent-free for the fit-out.
Without two rent-free months for renovation, we won't take the unit.
renew|提前确认续租|租户|请在月底前书面确认是否续租。
Could you let us know in writing by month-end whether you'd like to renew?
Please email us your renewal decision by the end of the month.
We request written confirmation of your decision on renewal by month-end.
We need a written answer on renewal before the month ends.
A verbal answer is no longer enough. Confirm your renewal decision in writing by month-end.
leak|要求修复漏水|物业经理|要求今天修好屋顶漏水问题。
Is there any chance you could get the roof leak fixed today?
Can your team fix the leaking roof today?
Please arrange for the roof leak to be repaired today.
I need the leak in the roof fixed by the end of today.
We cannot tolerate another delay. Fix the roof leak today.
handover|交接前联合验收|承包商|交接前双方共同检查场地。
Could we walk through the site together before handover?
Let's inspect the site together before you hand it over.
We request a joint site inspection prior to handover.
We need both parties to inspect the site before handover.
We will refuse handover unless both sides inspect the premises together first.
footfall|核实实际客流|选址团队|把工作日和周末的客流分开统计。
Could we look at weekday and weekend foot traffic separately?
Let's split the footfall counts into weekdays and weekends.
Please provide separate footfall figures for weekdays and weekends.
I need distinct traffic counts for weekdays and weekends.
Stop using a single average. Break out weekday and weekend footfall.
#brief|高管日常沟通
headline|先给结论|汇报人|先说建议，再讲背景。
Could we start with your recommendation and come back to the background?
What's your recommendation? We can cover the background afterwards.
Please present your recommendation before outlining the background.
I need your recommendation first. The background can wait.
Stop going through the history. Give me your recommendation first.
repeat|澄清电话金额|电话会议参与者|请重复金额并确认币种。
Sorry, could you repeat the amount and confirm which currency you mean?
Can you say the amount again and tell me the currency?
Please restate the amount and specify the currency for the record.
I need the amount repeated with the currency clearly stated.
Do not proceed with an ambiguous figure. Repeat the amount and name the currency.
interrupt|制止打断发言|会议参与者|请让同事说完再回应。
Could we give her a moment to finish before we respond?
Let's hear her out first.
Please allow the speaker to finish before responding.
Let her finish her point before you come in.
Stop interrupting. Wait until she's finished speaking.
time|争取核实时间|业务伙伴|需要核实数字，明早再答复。
Would it be alright if I checked the figures and got back to you tomorrow morning?
I'll check the numbers and get back to you tomorrow morning.
I will respond tomorrow morning after verifying the figures.
I need to check the numbers first. You'll have my answer tomorrow morning.
I won't be pressured into guessing. I'll verify the figures and respond tomorrow morning.
private|保护保密信息|会议参与者|请勿在群聊中分享交易细节。
Could we keep the details of the deal out of the group chat?
Let's not share deal details in the group chat.
Please refrain from disclosing transaction details in the group chat.
No details of this deal are to appear in the group chat.
Stop posting confidential deal details in the group chat immediately.
recap|散会确认行动项|会议主持人|散会前确认每项任务的负责人和期限。
Could we take a minute to confirm owners and deadlines before we wrap up?
Let's check who's doing what and by when before we finish.
Before adjournment, please confirm the owner and deadline for each action item.
We need a name and a deadline for every task before we close.
We're not ending this meeting until every action has an owner and a deadline.
`;

export const executiveGroups: {id:string; name:string; lessons:ContentText[]}[] =
  material.trim().slice(1).split("\n#").map(block => {
    const [heading, ...lines] = block.split("\n");
    const [id, name] = heading.split("|");
    const lessons: ContentText[] = [];
    for (let i = 0; i < lines.length; i += 6) {
      const [slug, title, audience, intent] = lines[i].split("|");
      const [secondIntent, ...responses] = followups[id + "-" + slug].split("|");
      const round = (variants: string[], prompt: string) =>
        variants.map((en,n) => en + " | " + executiveTones[n] + " · " + prompt);
      lessons.push({
        id: "exec-" + id + "-" + slug,
        title: title + " · 五种语气",
        stage: 2,
        focus: name + " · 对" + audience + "说。 " + intent,
        lines: [...round(lines.slice(i+1,i+6), intent), ...round(responses, secondIntent)].join("\n"),
      });
    }
    return { id, name, lessons };
  });
export const executiveLessons = executiveGroups.flatMap(g => g.lessons);
