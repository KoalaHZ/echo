import type { ContentText } from "./types";

/** Migrated from the first version (stage 2: full sentences). Ids are kept so progress carries over. */
export const WORK_CORE: ContentText[] = [
      {
        id: "work-update",
        title: "晨会汇报 · Status update",
        stage: 2,
        lines: `Good morning, everyone. Here's a quick update from the finance team. | 大家早上好，我简单汇报一下财务部的进展。
We closed the November books on Tuesday, one day ahead of schedule. | 我们周二完成了十一月的关账，比计划提前一天。
The bank reconciliations are done for all entities except two. | 除了两家公司，所有主体的银行对账都做完了。
I'm still waiting for the statements from one of the banks. | 我还在等其中一家银行的对账单。
I expect to finish those by Thursday. | 我预计周四前能完成。
The main risk this week is the long list of audit requests. | 这周主要的风险是审计要的资料清单很长。
If you need anything from me, just drop me a message. | 如果需要我提供什么，直接给我发消息。
That's all from me. Thank you. | 我这边就这些，谢谢。`,
      },
      {
        id: "work-meeting",
        title: "会议表态 · Agree, disagree, clarify",
        stage: 2,
        lines: `I agree with you on the timeline. | 时间安排上我同意你的看法。
I see your point, but I have a slightly different view. | 我明白你的意思，不过我的看法稍有不同。
Could you walk me through how you got that number? | 你能给我讲讲这个数字是怎么算出来的吗？
Just to make sure I understand, are we talking about this year or next year? | 我确认一下，我们说的是今年还是明年？
That's a fair question. Let me check and get back to you. | 这个问题问得好，我查一下再回复你。
I'm not sure that's the best approach, because the cost is quite high. | 我不太确定这是最好的做法，因为成本比较高。
Can we take this offline and discuss it after the meeting? | 这个我们会后单独讨论可以吗？
So, to sum up, we will go with option two. | 那总结一下，我们就选第二个方案。`,
      },
      {
        id: "work-calls",
        title: "打电话 · Auditors, lawyers, banks",
        stage: 2,
        lines: `Hi, I'm calling from the finance department. Is now a good time to talk? | 你好，我是财务部的。现在方便说话吗？
I'm following up on the email I sent on Monday. | 我想跟进一下我周一发的那封邮件。
Could you confirm when we can expect the draft? | 你能确认一下我们什么时候能收到草稿吗？
Sorry, the line is a bit unclear. Could you say that again? | 不好意思，信号不太好，你能再说一遍吗？
Let me repeat that to make sure I got it right. | 我重复一遍，确认我没听错。
We need the signed copy before the board meeting next Friday. | 我们需要在下周五董事会之前拿到签好的文件。
Would it help if I sent you the supporting documents today? | 我今天把证明文件发给你，会不会有帮助？
Thanks for your help. I'll send a short summary by email. | 谢谢你的帮忙，我会发邮件做个简短总结。`,
      },
      {
        id: "work-numbers",
        title: "讲数字 · Talking about numbers",
        stage: 2,
        lines: `Revenue for the quarter was $12.4 million, up 6% from last year. | 本季度收入一千二百四十万元，比去年增长百分之六。
Our costs went up faster than our sales. | 我们的成本比销售涨得更快。
Gross margin dropped from 32% to 29%. | 毛利率从百分之三十二降到百分之二十九。
Most of the increase came from higher rental and staff costs. | 增加的部分主要来自租金和员工成本上涨。
Cash on hand is about $8 million, which covers roughly six months of expenses. | 手头现金大约八百万，够支付差不多六个月的开支。
The loan interest rate resets every three months. | 贷款利率每三个月重新定价一次。
If rates rise by 1%, our annual interest cost goes up by about $300,000. | 利率每上升百分之一，我们每年的利息成本增加大约三十万。
These numbers are still unaudited, so please treat them as preliminary. | 这些数字还没审计，请当作初步数据看待。`,
      },
      {
        id: "work-requests",
        title: "请求与跟进 · Asking and following up",
        stage: 2,
        lines: `Could you send me the latest version when you have a moment? | 你有空的时候能把最新版本发给我吗？
Just a gentle reminder that the deadline is this Friday. | 温馨提醒一下，截止日期是这周五。
Sorry for the delay. I'll get it to you by the end of the day. | 抱歉晚了，我今天下班前发给你。
Would it be possible to extend the deadline to Monday? | 截止日期能不能延到周一？
Thanks for flagging this. I'll look into it right away. | 谢谢提醒，我马上看一下。
I've attached the file. Let me know if anything is missing. | 文件已附上，缺什么告诉我。
Can we set up a quick call tomorrow morning? | 我们明天上午约个简短的电话可以吗？
Noted with thanks. I'll update the team. | 收到，谢谢。我会告诉团队。`,
      },
      {
        id: "work-intro",
        title: "自我介绍 · Introducing yourself",
        stage: 2,
        lines: `Hi, nice to meet you. I work in the finance team. | 你好，很高兴认识你，我在财务部工作。
I look after reporting and compliance for the group. | 我负责集团的报告和合规工作。
Our group has companies in Singapore and Hong Kong. | 我们集团在新加坡和香港都有公司。
I've been with the company for a few years now. | 我在公司已经待了几年了。
Most of my work is about making sure the numbers are right and on time. | 我的工作主要是确保数字准确、按时交付。
I also work closely with our auditors and lawyers. | 我也和审计师、律师紧密合作。
Feel free to reach out if you have any questions about the budget. | 关于预算有任何问题，随时找我。
It was great talking to you. Let's keep in touch. | 跟你聊得很愉快，保持联系。`,
      },
      {
        id: "work-smalltalk",
        title: "同事闲聊 · Small talk at work",
        stage: 2,
        lines: `How was your weekend? Did you do anything fun? | 周末过得怎么样？做了什么好玩的吗？
Not much. We took our daughter to the park on Sunday. | 没做什么，周日带女儿去了公园。
Are you going for lunch? Mind if I join you? | 你去吃午饭吗？介意我一起吗？
Shall we try the new place near the MRT station? | 要不要试试地铁站旁边那家新店？
It's been a crazy week with all the year-end work. | 这周年底的工作太多，忙疯了。
Hang in there. The holidays are coming soon. | 坚持住，假期快到了。
Do you have any plans for the long weekend? | 长周末有什么计划吗？
Let's grab a coffee sometime next week. | 下周找时间一起喝杯咖啡吧。`,
      },
];
