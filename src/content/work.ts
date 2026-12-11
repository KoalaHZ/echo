import type { ContentText } from "./types";

/** Work, stage 1: short ready-made chunks (3–8 words). Learn them whole, say them fast. */
export const WORK_1: ContentText[] = [
  {
    id: "w1-openers",
    title: "开场寒暄 · Openers",
    stage: 1,
    focus: "整块说出，不要一个词一个词地蹦。语调先升后落。",
    lines: `{Morning! How's it going?} | 早！最近怎么样？
{Not bad, thanks. And you?} | 还不错，谢谢。你呢？
{Busy week so far?} | 这周到目前为止忙吗？
{Pretty busy, but manageable.} | 挺忙的，不过还应付得来。
{Do you have a minute?} | 你有一分钟吗？
{Sorry to bother you.} | 不好意思打扰一下。
{Is now a good time?} | 现在方便吗？
{I won't take long.} | 我不会占用太久。`,
  },
  {
    id: "w1-meetings",
    title: "开会推进 · Running a meeting",
    stage: 1,
    focus: "会议里最常用的推进句，练到不用想就能说。",
    lines: `{Shall we get started?} | 我们开始吧？
{Let's go through the agenda.} | 我们过一下议程。
{First on the list is} the budget. | 第一项是预算。
{Let's move on to} the next item. | 我们进入下一项。
{Does anyone have any questions?} | 大家有问题吗？
{Let's come back to that later.} | 这个我们稍后再说。
{We're running out of time.} | 我们时间不多了。
{Let's wrap up here.} | 我们就到这里吧。`,
  },
  {
    id: "w1-clarify",
    title: "听不懂时 · Asking to clarify",
    stage: 1,
    focus: "没听懂就马上问，这几句能救场。注意 Could you 连读成 /kʊdʒu/。",
    lines: `{Sorry, could you repeat that?} | 不好意思，能再说一遍吗？
{Could you speak a bit slower?} | 能说慢一点吗？
{What do you mean by} that? | 你这么说是什么意思？
{Do you mean} this month or next month? | 你是说这个月还是下个月？
{Just to confirm,} it's due Friday? | 确认一下，是周五截止？
{Let me make sure I got this right.} | 我确认一下我理解得对不对。
{Could you give me an example?} | 能举个例子吗？
{That makes sense now.} | 现在明白了。`,
  },
  {
    id: "w1-views",
    title: "表态 · Agreeing and disagreeing",
    stage: 1,
    focus: "不同意时先缓冲：I see your point, but…",
    lines: `{I totally agree.} | 我完全同意。
{That's a good point.} | 这一点说得好。
{I see your point, but} the cost is high. | 我明白你的意思，但是成本很高。
{I'm not so sure about that.} | 这个我不太确定。
{I'd go with} option B. | 我会选方案 B。
{It depends on} the timeline. | 这要看时间安排。
{Fair enough.} | 有道理。
{Let's agree to} review it next week. | 我们说好下周再看一下。`,
  },
  {
    id: "w1-followup",
    title: "跟进 · Following up",
    stage: 1,
    focus: "邮件里常写的话，口头说一样好用。",
    lines: `{I'm just following up on} the invoice. | 我想跟进一下那张发票。
{Any update on} the contract? | 合同有进展吗？
{I'll get back to you} by Friday. | 我周五前回复你。
{I'll keep you posted.} | 有进展我会告诉你。
{Please find the file attached.} | 文件在附件里。
{Let me know if you need anything else.} | 还需要什么请告诉我。
{Thanks for the quick reply.} | 谢谢你回复得这么快。
{Sorry, I missed your email.} | 不好意思，我漏看了你的邮件。`,
  },
  {
    id: "w1-phone",
    title: "电话基本句 · Phone basics",
    stage: 1,
    focus: "电话里没有表情，语调要更清楚，结尾礼貌上扬。",
    lines: `{Hi, this is} HZ from finance. | 你好，我是财务部的 HZ。
{May I speak to} Mr Tan, please? | 请问谭先生在吗？
{Could you put me through to} accounts? | 能帮我转一下会计部吗？
{I'm calling about} the payment. | 我打电话是关于付款的事。
{Could I leave a message?} | 我能留个言吗？
{Could you ask him to call me back?} | 能请他给我回个电话吗？
{You're breaking up a little.} | 你那边声音断断续续的。
{Thanks for calling.} | 谢谢来电。`,
  },
  {
    id: "w1-time",
    title: "时间与截止 · Time and deadlines",
    stage: 1,
    focus: "数字和时间要说得清清楚楚，重音落在数字上。",
    lines: `{The deadline is} next Friday. | 截止日期是下周五。
{We're on track.} | 我们进度正常。
{We're a bit behind schedule.} | 我们进度有点落后。
{It should be ready by} Monday. | 周一应该能准备好。
{Can we push it to} Thursday? | 能推到周四吗？
{As soon as possible.} | 越快越好。
{By the end of the day.} | 今天下班前。
{At the latest.} | 最晚。`,
  },
  {
    id: "w1-money",
    title: "钱和数字 · Money words",
    stage: 1,
    focus: "大数字先练熟：thousand, million, percent。",
    lines: `{It comes to} about ten thousand dollars. | 总共大约一万元。
{Up five percent} from last year. | 比去年增长百分之五。
{Down slightly} this quarter. | 这个季度略有下降。
{Over budget} by two thousand. | 超预算两千。
{Under budget} this month. | 这个月低于预算。
{Roughly half} of the total. | 大约占总数的一半。
{The figures don't add up.} | 这些数对不上。
{Let me double-check the numbers.} | 我再核对一下数字。`,
  },
  {
    id: "w1-help",
    title: "求助与帮忙 · Asking for help",
    stage: 1,
    focus: "请求句末尾语调轻轻上扬，听起来更客气。",
    lines: `{Could you give me a hand?} | 能帮我一下吗？
{Would you mind} checking this? | 你介意帮我看一下吗？
{I'd really appreciate it.} | 非常感谢。
{Let me know how I can help.} | 需要我怎么帮忙就说。
{I can take care of that.} | 这个我来处理。
{Leave it with me.} | 交给我吧。
{No problem at all.} | 完全没问题。
{Happy to help.} | 很乐意帮忙。`,
  },
  {
    id: "w1-sorry",
    title: "道歉与延误 · Apologies and delays",
    stage: 1,
    focus: "道歉简短真诚，马上给出解决办法。",
    lines: `{Sorry for the delay.} | 抱歉耽误了。
{My apologies for the confusion.} | 抱歉造成了混乱。
{That was my mistake.} | 那是我的错。
{I'll fix it right away.} | 我马上改。
{It won't happen again.} | 不会再发生了。
{Thanks for your patience.} | 谢谢你的耐心。
{Something came up.} | 临时有点事。
{I'm running a bit late.} | 我会晚到一点。`,
  },
  {
    id: "w1-status",
    title: "进度汇报 · Quick status",
    stage: 1,
    focus: "汇报先说结论：done / almost done / stuck。",
    lines: `{It's all done.} | 全部做完了。
{It's almost done.} | 快做完了。
{I'm still working on it.} | 我还在做。
{I'm waiting for} the bank statement. | 我在等银行对账单。
{We're stuck on} one issue. | 我们卡在一个问题上。
{The main issue is} the timing. | 主要问题是时间。
{So far, so good.} | 到目前为止一切顺利。
{I'll send it over shortly.} | 我马上发过去。`,
  },
  {
    id: "w1-closing",
    title: "结束对话 · Wrapping up",
    stage: 1,
    focus: "自然地收尾，下次见面也能用。",
    lines: `{Anyway, I'd better get going.} | 好了，我得走了。
{Let's catch up later.} | 我们回头再聊。
{Talk to you soon.} | 回头聊。
{Have a good weekend.} | 周末愉快。
{Enjoy the rest of your day.} | 祝你今天剩下的时间愉快。
{Thanks for your time.} | 谢谢你抽时间。
{Let's keep in touch.} | 保持联系。
{See you at the meeting.} | 会上见。`,
  },
];

/** Work, stage 2: full sentences in real situations (8–15 words). */
export const WORK_2: ContentText[] = [
  {
    id: "w2-closing",
    title: "月结关账 · Month-end closing",
    stage: 2,
    focus: "先听整篇，再逐句跟读。注意 accruals、reconciliation 的重音。",
    lines: `{We're in the middle of} month-end closing this week. | 这周我们正在做月结。
Could you send me your expense claims {by Wednesday at the latest}? | 你的报销单最晚周三前发给我好吗？
We still need two invoices from the cleaning contractor. | 我们还差清洁承包商的两张发票。
{I'll accrue} the electricity bill based on last month's usage. | 电费我按上个月的用量先预提。
The bank reconciliation shows a small difference of fifty dollars. | 银行对账显示有五十元的小差额。
{It turns out} the bank charged a fee we didn't record. | 原来是银行收了一笔我们没记的手续费。
Once the adjustments are in, I'll lock the period. | 调整分录做完后，我就锁定这个期间。
{The management accounts should be ready by} the tenth. | 管理报表应该在十号前准备好。`,
  },
  {
    id: "w2-auditors",
    title: "配合审计 · Working with auditors",
    stage: 2,
    focus: "和审计沟通要清楚、有条理。注意 schedule 美音 /ˈskedʒuːl/、英音 /ˈʃedjuːl/。",
    lines: `{Thanks for sending over} the list of audit requests. | 谢谢你发来审计资料清单。
We've uploaded most of the documents to the shared folder. | 大部分文件我们已经上传到共享文件夹了。
{The rest should be ready by} the end of next week. | 剩下的应该在下周末前准备好。
Could you let us know which samples you'd like to test? | 你能告诉我们你想抽查哪些样本吗？
{To clarify,} the lease was renewed in March, not April. | 说明一下，租约是三月续签的，不是四月。
{I'll walk you through} how we calculate the provision. | 我给你讲一下我们的准备金是怎么算的。
If anything is unclear, {feel free to} call me directly. | 有什么不清楚的，随时直接给我打电话。
{We're aiming to} sign off the accounts before the deadline. | 我们争取在截止日期前完成签字。`,
  },
  {
    id: "w2-variance",
    title: "解释差异 · Explaining a variance",
    stage: 2,
    focus: "解释原因用 mainly because / partly due to，把原因说在重音上。",
    lines: `{Compared with} the budget, our costs were higher this month. | 和预算相比，这个月的成本比较高。
{The variance is mainly due to} higher utility costs. | 差异主要是因为水电费上涨了。
{Partly because} two stalls had equipment repairs. | 部分原因是两个摊位有设备维修。
Revenue was {slightly below} target, by about three percent. | 收入略低于目标，大约低百分之三。
{On the positive side,} staff costs came in under budget. | 好的方面是，员工成本低于预算。
{Most of this is} a timing difference, not a real increase. | 这大部分是时间差，不是真正的增加。
{We expect it to} reverse next month. | 我们预计下个月会转回来。
{I'll add a short note} to the report to explain it. | 我会在报告里加一段简短说明。`,
  },
  {
    id: "w2-cash",
    title: "现金与贷款 · Cash and bank loans",
    stage: 2,
    focus: "数字和利率的读法：three point five percent。",
    lines: `{Our cash position} is healthy at the moment. | 我们目前的现金状况良好。
We have three bank loans, {all on floating rates}. | 我们有三笔银行贷款，都是浮动利率。
The rate is SORA plus one point two percent. | 利率是 SORA 加百分之一点二。
{If rates go up}, our interest cost will rise as well. | 如果利率上升，我们的利息成本也会上升。
{We ran a stress test} with rates two percent higher. | 我们按利率高出百分之二做了压力测试。
{Even in that case,} we can still cover the repayments. | 即使那样，我们仍然能够偿还贷款。
{It might be worth} fixing part of the loan. | 也许值得把部分贷款转为固定利率。
{I'll check with the bank} on the current fixed rates. | 我会向银行问一下现在的固定利率。`,
  },
  {
    id: "w2-present",
    title: "向管理层汇报 · Presenting to leadership",
    stage: 2,
    focus: "先结论，后细节。每句话的重点词说重、说慢一点。",
    lines: `{I'll keep this brief.} There are three key points. | 我简短说一下，有三个要点。
{First,} revenue grew eight percent year on year. | 第一，收入同比增长百分之八。
{Second,} margins were squeezed by higher food costs. | 第二，利润率被更高的食材成本压缩了。
{Third,} we need to decide on the new lease by June. | 第三，我们需要在六月前决定新租约。
{If you look at this chart,} the trend is quite clear. | 大家看这张图，趋势很明显。
{My recommendation is to} renew for three years, not five. | 我的建议是续租三年，而不是五年。
{That gives us} more flexibility if the market changes. | 如果市场变化，这样我们更灵活。
{I'm happy to take any questions.} | 有问题请随时提。`,
  },
  {
    id: "w2-negotiate",
    title: "和供应商谈 · Negotiating with suppliers",
    stage: 2,
    focus: "谈判语气要平稳、礼貌、坚定。句尾下降，不要上扬。",
    lines: `{We've been working with you for} over five years now. | 我们和你们合作已经五年多了。
{To be honest,} the new price is higher than we expected. | 说实话，新价格比我们预期的高。
{Is there any room} to bring it down a little? | 价格还有下调的空间吗？
{If we commit to} a twelve-month contract, could you do better? | 如果我们签十二个月的合同，能再优惠点吗？
{We'd also like} to extend the payment terms to sixty days. | 我们也希望把付款期延长到六十天。
{I understand} your costs have gone up too. | 我理解你们的成本也涨了。
{Let's meet halfway} on the increase. | 涨价的部分我们各让一步吧。
{I'll need to run this by} my manager first. | 我得先跟我的经理确认一下。`,
  },
  {
    id: "w2-mistake",
    title: "处理失误 · Handling a mistake",
    stage: 2,
    focus: "承认、说明影响、给方案——三步。",
    lines: `{I'm afraid} there was an error in last month's report. | 恐怕上个月的报告里有一个错误。
One invoice was {recorded twice} by mistake. | 有一张发票被误记了两次。
{The impact is} about four thousand dollars on expenses. | 对费用的影响大约四千元。
{The good news is} it doesn't affect our cash. | 好在不影响我们的现金。
{I've already corrected it} in the system. | 我已经在系统里更正了。
{To prevent this from happening again,} we'll add a duplicate check. | 为防止再次发生，我们会加一道重复检查。
{I'll send out} a revised report this afternoon. | 我今天下午会发出修订后的报告。
{Sorry for any inconvenience} this may have caused. | 由此带来的不便，非常抱歉。`,
  },
  {
    id: "w2-delegate",
    title: "分派工作 · Giving tasks",
    stage: 2,
    focus: "说清楚做什么、什么时候、为什么。",
    lines: `{Could you take care of} the supplier payments this week? | 这周的供应商付款你能负责一下吗？
{The priority is} the rental payments, which are due on the first. | 优先是租金，一号到期。
{Please double-check} the bank details before you submit. | 提交前请再核对一下银行信息。
{If anything looks unusual,} just flag it to me. | 如果有异常，直接告诉我。
{There's no rush on} the filing, it can wait until next week. | 归档不急，可以等到下周。
{Let me know if} the deadline is too tight. | 如果时间太紧就告诉我。
{I'll show you how to} run the report in the system. | 我教你怎么在系统里跑这个报表。
{Thanks, I really appreciate} your help on this. | 谢谢，这件事真的很感谢你的帮忙。`,
  },
  {
    id: "w2-video",
    title: "视频会议 · Video calls",
    stage: 2,
    focus: "线上会议的固定说法，说得自然就不慌。",
    lines: `{Can everyone hear me okay?} | 大家能听清我说话吗？
{I think you're on mute.} | 你好像静音了。
{Sorry, my connection is a bit unstable.} | 不好意思，我的网络有点不稳定。
{Let me share my screen.} Can you see the spreadsheet? | 我共享一下屏幕。你们能看到表格吗？
{Sorry, go ahead.} I didn't mean to cut you off. | 抱歉，你先说，我不是有意打断你。
{You froze for a second there.} Could you say that again? | 你刚才卡了一下，能再说一遍吗？
{I'll drop off now,} I have another call at three. | 我先下线了，三点还有一个会。
{I'll send the slides} to everyone after the call. | 会后我把幻灯片发给大家。`,
  },
  {
    id: "w2-experience",
    title: "讲自己的经历 · Talking about your experience",
    stage: 2,
    focus: "面试、认识新同事都用得上。用过去时讲经历，现在完成时讲积累。",
    lines: `{I've been working in} finance for over ten years. | 我在财务领域工作了十多年。
{Most of my experience is in} reporting and audit. | 我的经验主要在报告和审计方面。
{In my current role,} I handle reporting for the whole group. | 在现在的岗位上，我负责整个集团的报告。
{I'm responsible for} preparing the interim and annual results. | 我负责准备中期和年度业绩。
{One of my strengths is} keeping things organised under pressure. | 我的强项之一是在压力下也能把事情安排得有条理。
{I've also been involved in} several acquisitions. | 我也参与过几次收购。
{What I enjoy most is} solving problems with the numbers. | 我最喜欢的是用数字解决问题。
{I'm currently working on} improving my spoken English. | 我目前正在提高我的英语口语。`,
  },
  {
    id: "w2-feedback",
    title: "给反馈 · Giving feedback",
    stage: 2,
    focus: "先肯定，再建议，语气柔和。",
    lines: `{Overall, this is} a really solid piece of work. | 总的来说，这份做得很扎实。
{I like the way you} laid out the summary. | 我喜欢你写摘要的方式。
{One thing I'd suggest is} adding last year's figures for comparison. | 我建议加上去年的数字做对比。
{It might be clearer if} we put the totals at the top. | 如果把合计放在最上面可能更清楚。
{Could you double-check} the numbers in the third table? | 你能再核对一下第三张表的数字吗？
{Next time,} try to send it a day earlier. | 下次尽量提前一天发。
{That way,} we'll have time to review it properly. | 这样我们就有时间好好审阅。
{Great job,} thanks for all the effort. | 做得很好，辛苦了。`,
  },
  {
    id: "w2-requests-boss",
    title: "向上司请求 · Asking your manager",
    stage: 2,
    focus: "用 I was wondering if… 开头，最客气。",
    lines: `{I was wondering if} I could take Friday off. | 我想问一下周五能不能请假。
{I've already arranged for} Mei to cover my work. | 我已经安排好美来接手我的工作。
{Would it be okay if} I worked from home on Monday? | 周一我在家办公可以吗？
{I'd like to discuss} my workload when you have time. | 你有空时我想谈一下我的工作量。
{I'm finding it hard to} meet all three deadlines this week. | 这周三个截止日期我很难都赶上。
{Could we prioritise} the audit and move the budget review? | 我们能先做审计、把预算审阅往后挪吗？
{I'd be interested in} taking on the new project. | 我对接手新项目很感兴趣。
{Thanks for being so understanding.} | 谢谢你这么体谅。`,
  },
  {
    id: "w2-lease",
    title: "租约谈判 · Lease renewal",
    stage: 2,
    focus: "业务场景：续租。注意 lease /liːs/ 是长音。",
    lines: `{Our lease is due for renewal} at the end of June. | 我们的租约六月底到期续签。
The landlord {has proposed} a ten percent increase. | 房东提出涨租百分之十。
{Based on} the market data, that seems a bit high. | 根据市场数据，这有点高。
Similar units nearby {are going for} less than that. | 附近类似的单位租金比这低。
{We'd be willing to} sign a longer lease in return. | 作为交换，我们愿意签更长的租约。
{Could you also include} a rent-free period for renovation? | 能不能也给一段装修免租期？
{We'll need the final terms in writing} before we sign. | 签约前我们需要书面的最终条款。
{Let's aim to} close this by the end of the month. | 争取月底前谈完。`,
  },
];

/** Work, stage 3: short talks (30–60 s). Shadow sentence by sentence, then read the whole thing. */
export const WORK_3: ContentText[] = [
  {
    id: "w3-results",
    title: "月度业绩小结 · Monthly results",
    stage: 3,
    focus: "逐句练熟后，用「整篇连读」一口气读完，目标 60 秒内、中间不卡。",
    lines: `{Let me give you a quick overview of} last month's results. | 我简要介绍一下上个月的业绩。
Revenue was two point three million, {up four percent on} the same month last year. | 收入二百三十万，比去年同月增长百分之四。
{Most of the growth came from} our two new food centres. | 增长主要来自我们两个新的美食中心。
{On the cost side,} food and utilities both went up. | 成本方面，食材和水电都上涨了。
{As a result,} our profit margin dropped by about one percent. | 因此，我们的利润率下降了大约百分之一。
{Cash is still strong,} and all loan repayments were made on time. | 现金依然充足，所有贷款都按时偿还了。
{Looking ahead,} we expect a busier month because of the holidays. | 展望未来，因为假期，我们预计下个月会更忙。
{That's the summary.} Happy to go into more detail. | 这就是概况，可以再详细讲。`,
  },
  {
    id: "w3-stress",
    title: "利率压力测试 · Interest-rate stress test",
    stage: 3,
    focus: "把复杂的事讲简单：是什么、结果、建议。",
    lines: `{I'd like to walk you through} the interest-rate stress test. | 我想给大家讲一下利率压力测试。
{The idea is simple.} What happens to us if rates go up? | 思路很简单：如果利率上升，我们会怎样？
{We looked at three cases:} one, two and three percent higher. | 我们看了三种情况：高出百分之一、二、三。
{In the worst case,} our annual interest cost goes up by about six hundred thousand. | 最坏情况下，我们每年的利息成本增加大约六十万。
{That's significant,} but our cash flow can still cover it. | 这个数不小，但我们的现金流仍然能覆盖。
{The bigger risk is} if rates rise and sales drop at the same time. | 更大的风险是利率上升的同时销售下降。
{So my suggestion is} to fix the rate on part of the loans. | 所以我的建议是把部分贷款的利率固定下来。
{It costs a little more now,} but it gives us certainty. | 现在会多花一点，但能带来确定性。`,
  },
  {
    id: "w3-costs",
    title: "节省成本的建议 · A cost-saving proposal",
    stage: 3,
    focus: "提建议的结构：问题 → 方案 → 好处 → 下一步。",
    lines: `{I'd like to propose} a few ways to save on costs. | 我想提几个节省成本的办法。
{At the moment,} we buy cleaning supplies separately for each site. | 目前每个场地的清洁用品都是分开买的。
{If we combine our orders,} we can get a better price. | 如果合并订单，就能拿到更好的价格。
{Based on last year's spending,} that could save around eight percent. | 按去年的开支算，大约能省百分之八。
{We could also} switch to LED lighting in the older centres. | 我们也可以在老的中心换成 LED 灯。
{The upfront cost} would be paid back in about two years. | 前期投入大约两年就能回本。
{Neither change affects} our customers or our staff. | 这两项改变都不影响顾客和员工。
{If you're happy with this,} I'll get quotes from three suppliers. | 如果大家同意，我去找三家供应商报价。`,
  },
  {
    id: "w3-handover",
    title: "休假前交接 · Handover before leave",
    stage: 3,
    focus: "交接要清楚：时间、事项、联系人。",
    lines: `{Just a quick handover} before I go on leave next week. | 下周休假前简单交接一下。
{I'll be away from} Monday the third to Friday the seventh. | 我三号周一到七号周五不在。
{The most urgent thing is} the payroll, which needs to go out on the fifth. | 最紧急的是工资，五号要发。
{Everything is set up,} so you just need to approve it in the system. | 都已经设置好了，你只需要在系统里审批。
{If the auditors ask for anything,} the files are in the shared folder. | 如果审计要资料，文件都在共享文件夹里。
{For anything to do with} the bank, please contact Jason. | 和银行有关的事请联系 Jason。
{I'll check my email once a day,} so I can help if it's urgent. | 我每天会看一次邮件，紧急的话我可以帮忙。
{Thanks for covering for me.} I owe you one. | 谢谢你帮我顶班，欠你一个人情。`,
  },
  {
    id: "w3-process",
    title: "讲解新流程 · Explaining a new process",
    stage: 3,
    focus: "用 first / then / once / finally 串起来，每个连接词后面稍停。",
    lines: `{From next month,} we're changing the way we handle expense claims. | 从下个月起，我们改变报销的处理方式。
{First,} you take a photo of the receipt with the app. | 首先，用应用拍下收据。
{Then} you choose the category and add a short description. | 然后选择类别，加一句简短说明。
{Once you submit it,} your manager gets a notification to approve. | 提交后，你的经理会收到审批通知。
{After that,} finance checks it and schedules the payment. | 之后，财务审核并安排付款。
{Claims are paid} twice a month, on the fifteenth and the last day. | 报销每月付两次，十五号和最后一天。
{The main benefit is} that nobody needs to keep paper receipts anymore. | 最大的好处是再也不用保存纸质收据了。
{If you get stuck,} just send me a message and I'll help you. | 如果遇到问题，给我发消息，我来帮你。`,
  },
  {
    id: "w3-dispute",
    title: "电话处理争议 · A billing dispute call",
    stage: 3,
    focus: "保持冷静和礼貌，把事实说清楚，提出具体要求。",
    lines: `{I'm calling about} an invoice we received last week. | 我打电话是关于上周收到的一张发票。
{It looks like} we've been charged for twelve deliveries instead of ten. | 看起来你们收了十二次送货的钱，而不是十次。
{According to our records,} two of those deliveries were cancelled. | 根据我们的记录，其中两次送货取消了。
{I've sent you} the cancellation emails as proof. | 我已经把取消的邮件发给你作为证明了。
{Could you please check on your side} and issue a credit note? | 能请你们核查一下，开一张红字发票吗？
{In the meantime,} we'll pay the undisputed amount. | 同时，没有争议的金额我们会先付。
{I'd appreciate it if} we could sort this out by Friday. | 如果能在周五前解决，我会很感激。
{Thanks for your help,} I'll wait to hear from you. | 谢谢你的帮助，等你的消息。`,
  },
  {
    id: "w3-audit-plan",
    title: "年审时间表 · Year-end audit timeline",
    stage: 3,
    focus: "讲日程安排，日期要读得准：the twentieth of January。",
    lines: `{Here's the plan for} this year's audit. | 这是今年审计的安排。
{The auditors will start fieldwork on} the twentieth of January. | 审计师一月二十号开始现场工作。
{Before that,} we need to close the books and prepare the schedules. | 在那之前，我们要关账并准备好明细表。
{Each team will get} a list of what to prepare by the end of this week. | 每个组这周末前会收到一份要准备的清单。
{The busiest period will be} the first two weeks of February. | 最忙的是二月份前两周。
{Please try not to} take leave during that time. | 那段时间请尽量不要请假。
{Our target is} to sign the accounts by the end of March. | 我们的目标是三月底前签署账目。
{If we stay on schedule,} it should be a smooth year. | 如果按计划进行，今年应该会很顺利。`,
  },
  {
    id: "w3-intro-team",
    title: "向新团队介绍自己 · Introducing yourself to a team",
    stage: 3,
    focus: "第一印象：语速适中、微笑、重点词清楚。",
    lines: `{Hi everyone, it's great to finally meet you all.} | 大家好，终于见到大家了，很高兴。
{I'm HZ, and I look after} financial reporting for the group. | 我是 HZ，负责集团的财务报告。
{Before this,} I worked in audit for several years. | 在此之前，我做了几年审计。
{In this role,} I'll be working closely with each of your teams. | 在这个岗位上，我会和你们每个组紧密合作。
{My door is always open,} so please come and talk to me anytime. | 我随时欢迎大家来找我聊。
{Outside of work,} I enjoy cooking and spending time with my family. | 工作之外，我喜欢做饭和陪家人。
{I'm also working on} my English, so please be patient with me. | 我也在提高我的英语，请大家多包涵。
{I'm looking forward to} working with all of you. | 期待和大家一起工作。`,
  },
];
