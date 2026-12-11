import type { ContentText } from "./types";

/**
 * Fluency and coherence: the "glue" that keeps you talking — buying time, linking ideas,
 * telling what happened, giving reasons — then short monologues to read in one go.
 */
export const FLUENCY: ContentText[] = [
  {
    id: "f1-time",
    title: "争取思考时间 · Buying time",
    stage: 1,
    focus: "想不出词时用这些句子填空，比沉默或 \"emmm\" 自然得多。",
    lines: `{Let me think about that} for a second. | 让我想一下。
{That's a good question.} | 这个问题问得好。
{How can I put this?} | 怎么说呢？
{Well, it's hard to say.} | 嗯，这很难说。
{Off the top of my head,} about fifty. | 我随口一说的话，大概五十。
{I'd have to check, but} I think so. | 我得查一下，不过我想是的。
{Give me a moment} to find the file. | 给我一点时间找一下文件。
{Where was I?} Oh yes, the budget. | 我说到哪了？哦对，预算。`,
  },
  {
    id: "f1-linkers",
    title: "连接顺序 · Linking ideas",
    stage: 1,
    focus: "连接词后面稍停一下，听的人就跟得上你的思路。",
    lines: `{First of all,} let me explain the background. | 首先，我说明一下背景。
{On top of that,} prices went up. | 除此之外，价格也涨了。
{After that,} we called the bank. | 之后我们给银行打了电话。
{In the end,} it worked out fine. | 最后结果还不错。
{Another thing is} the timing. | 另一点是时间。
{The thing is,} we don't have enough staff. | 问题是，我们人手不够。
{As I said,} it's only an estimate. | 我说过，这只是估计。
{To sum up,} we're on track. | 总结一下，我们进度正常。`,
  },
  {
    id: "f1-reasons",
    title: "原因和例子 · Reasons and examples",
    stage: 1,
    focus: "说观点一定跟一个理由或例子，话就自然变长了。",
    lines: `{The main reason is} the cost. | 主要原因是成本。
{That's why} we changed suppliers. | 所以我们换了供应商。
{For example,} rent went up ten percent. | 比如，租金涨了百分之十。
{Because of that,} we were late. | 因为那个，我们晚了。
{Mainly because} it's closer to home. | 主要是因为离家近。
{Which means} we need more time. | 也就是说我们需要更多时间。
{Take last month, for instance.} | 就拿上个月来说。
{So in short,} it's worth it. | 简单说，值得。`,
  },
  {
    id: "f1-rephrase",
    title: "换个说法 · Rephrasing",
    stage: 1,
    focus: "说错了不要停下来，直接改口接着说。",
    lines: `{What I mean is,} we need more time. | 我的意思是，我们需要更多时间。
{In other words,} it's too expensive. | 换句话说，太贵了。
{Let me put it another way.} | 我换个说法。
{Sorry, I mean} Tuesday, not Thursday. | 抱歉，我是说周二，不是周四。
{Or rather,} most of it is done. | 或者说，大部分已经做完了。
{Let me start again.} | 我重新说一遍。
{Does that make sense?} | 这样说清楚吗？
{Did that answer your question?} | 回答了你的问题吗？`,
  },
  {
    id: "f1-opinion",
    title: "表达看法 · Giving your view",
    stage: 1,
    focus: "开头先给一个看法句框，后面就好接了。",
    lines: `{In my opinion,} it's a good deal. | 我认为这是笔划算的交易。
{Personally, I think} we should wait. | 我个人认为我们应该等等。
{I'd say} it's about right. | 我觉得差不多。
{To be honest,} I'm not convinced. | 说实话，我不太信服。
{As far as I know,} it's still open. | 据我所知，还开着。
{I'm not sure, but} I think so. | 我不确定，不过我想是的。
{It seems to me that} prices are rising. | 在我看来价格在上涨。
{If you ask me,} it's too risky. | 要我说，风险太大。`,
  },
  {
    id: "f1-listening",
    title: "回应对方 · Keeping a conversation going",
    stage: 1,
    focus: "听别人说话时及时回应，对话就不会冷场。",
    lines: `{Right, I see.} | 嗯，我明白了。
{Exactly.} That's what I thought. | 没错，我也是这么想的。
{Oh, really? How come?} | 哦，真的吗？为什么？
{That makes sense.} | 有道理。
{And then what happened?} | 然后呢？
{So what did you do?} | 那你怎么办的？
{I didn't know that.} | 我之前不知道。
{Sorry, go on.} | 抱歉，你接着说。`,
  },
  {
    id: "f2-routine",
    title: "讲日常习惯 · Routines",
    stage: 2,
    focus: "一般现在时 + 频率词（usually, often, hardly ever）。注意第三人称 -s 要读出来。",
    lines: `{I usually get up} before the rest of the family. | 我通常比家里其他人起得早。
{On weekdays,} my partner takes our daughter to the centre. | 工作日我爱人送女儿去托儿所。
{Most mornings,} I read the news on the train. | 大部分早上我在地铁上看新闻。
{I hardly ever} eat lunch at my desk. | 我很少在办公桌前吃午饭。
{Every Friday,} the team has a short catch-up. | 每周五团队开个简短的碰头会。
{Once a month,} we have dinner with our relatives. | 我们每月和亲戚吃一次饭。
{She always asks for} the same story at bedtime. | 她睡前总要听同一个故事。
{It's not exciting,} but it works for us. | 不刺激，但适合我们。`,
  },
  {
    id: "f2-story",
    title: "讲经过 · Telling what happened",
    stage: 2,
    focus: "过去时 -ed 结尾要读出来：walked /t/, called /d/, waited /ɪd/。",
    lines: `{It happened while} I was waiting for the bus. | 事情发生在我等公交车的时候。
{All of a sudden,} it started to pour. | 突然下起了大雨。
{I didn't have an umbrella,} so I ran into a shop. | 我没带伞，所以跑进了一家店。
{The owner offered me} a cup of hot tea. | 店主给了我一杯热茶。
{We started chatting} about the weather. | 我们开始聊天气。
{It turned out that} she was from my hometown. | 原来她和我是同乡。
{By the time the rain stopped,} I had missed three buses. | 等雨停的时候，我已经错过了三班车。
{But I made a new friend,} so it was worth it. | 但我交了个新朋友，值了。`,
  },
  {
    id: "f2-compare",
    title: "比较两个选择 · Comparing options",
    stage: 2,
    focus: "比较级 + 让步：X is cheaper, but Y is more convenient.",
    lines: `{The first flat is bigger,} but it's further from the MRT. | 第一套房子更大，但离地铁更远。
{The second one is smaller,} but it's much more convenient. | 第二套小一些，但方便得多。
{In terms of price,} they're about the same. | 价格方面差不多。
{The main difference is} the location. | 主要的区别是位置。
{On the one hand,} more space would be nice. | 一方面，大一点会很好。
{On the other hand,} a long commute is tiring. | 另一方面，通勤时间长很累。
{If I had to choose,} I'd go for the second one. | 如果非要选，我会选第二套。
{It's not perfect,} but it suits us better. | 不完美，但更适合我们。`,
  },
  {
    id: "f2-process",
    title: "讲做法 · Explaining how to do something",
    stage: 2,
    focus: "讲步骤：first, next, then, once, finally，每步一句。",
    lines: `{Making kopi at home is easier than you think.} | 在家做本地咖啡比你想的简单。
{First,} put two spoons of coffee powder into a cloth filter. | 首先，在布滤袋里放两勺咖啡粉。
{Next,} pour boiling water over it slowly. | 接着，慢慢倒入开水。
{Then} let it sit for about three minutes. | 然后静置大约三分钟。
{Once it's ready,} pour it into a cup with condensed milk. | 好了以后，倒进加了炼乳的杯子里。
{Stir it well} until the colour is even. | 搅拌均匀，直到颜色一致。
{Finally,} taste it and add a little more water if it's too strong. | 最后尝一下，太浓就加点水。
{That's it.} It takes less than five minutes. | 就这样，不到五分钟。`,
  },
  {
    id: "f2-prep",
    title: "有理有据 · Point, reason, example",
    stage: 2,
    focus: "PREP 结构：观点 → 理由 → 例子 → 回到观点。这是最高效的即兴表达框架。",
    lines: `{I think working from home one day a week is a good idea.} | 我认为每周在家办公一天是个好主意。
{The main reason is that} it saves a lot of travel time. | 主要原因是它能省下很多通勤时间。
{For example,} I spend almost two hours a day on the train. | 比如，我每天在地铁上花将近两个小时。
{On those days,} I can use that time to focus on reports. | 在家那天，我可以用这些时间专心写报告。
{It also helps people with young children.} | 这对有小孩的人也有帮助。
{Of course,} some meetings are better in person. | 当然，有些会面对面开更好。
{That's why} one day a week feels about right. | 所以每周一天感觉刚好。
{So overall,} I'm in favour of it. | 所以总的来说，我是赞成的。`,
  },
  {
    id: "f2-plans",
    title: "讲计划 · Talking about plans",
    stage: 2,
    focus: "be going to（已决定）、will（临时决定）、might（不确定）。",
    lines: `{Next year, I'm going to} take an English course. | 明年我打算上一个英语课程。
{I might also} try for a professional certificate. | 我也可能去考一个专业证书。
{We're thinking about} moving closer to her school. | 我们在考虑搬到离她学校近一点。
{If everything goes well,} we'll move in July. | 如果一切顺利，我们七月搬。
{I'll probably} take a week off in December. | 我十二月大概会休一周假。
{I haven't decided yet} whether to travel or stay home. | 我还没决定是出去玩还是待在家。
{My goal for this year is} to speak more in meetings. | 我今年的目标是在会上多发言。
{Hopefully,} by then I'll feel more confident. | 希望到那时我会更自信。`,
  },
  {
    id: "f2-problem",
    title: "问题与解决 · Problem and solution",
    stage: 2,
    focus: "讲问题时用过去时，讲结果时用现在完成时：it has worked well.",
    lines: `{We had a problem with} late invoices from suppliers. | 我们遇到了供应商发票迟交的问题。
{It meant that} we couldn't close the books on time. | 这意味着我们不能按时关账。
{At first, we tried} sending reminders, but it didn't help much. | 一开始我们试着发提醒，但用处不大。
{So we decided to} set a clear cut-off date. | 所以我们决定设一个明确的截止日。
{Anything received after that} goes into the next month. | 之后收到的都计入下个月。
{We also explained the reason} to each supplier. | 我们也向每个供应商解释了原因。
{Since then,} it has worked really well. | 从那以后效果很好。
{We now close} two days earlier than before. | 我们现在比以前早两天关账。`,
  },
  {
    id: "f3-job",
    title: "介绍我的工作 · What I do",
    stage: 3,
    focus: "60 秒独白。先逐句跟读，再整篇连读；熟了以后可以换成自己的版本。",
    lines: `{I work in the finance team} of a food and beverage group in Singapore. | 我在新加坡一家餐饮集团的财务部工作。
{The group runs} food centres and stalls across the island. | 集团在全岛经营美食中心和摊位。
{My main job is} to prepare financial reports for management and investors. | 我的主要工作是为管理层和投资者准备财务报告。
{Because the company is listed in Hong Kong,} we have to follow strict rules. | 因为公司在香港上市，我们要遵守严格的规定。
{A big part of my time goes into} working with auditors and lawyers. | 我很大一部分时间是和审计师、律师打交道。
{I also help with} new projects, like acquisitions. | 我也参与新项目，比如收购。
{What I like most is} that no two weeks are the same. | 我最喜欢的是每周都不一样。
{It can be stressful,} but I learn something new all the time. | 有时压力大，但我一直在学新东西。`,
  },
  {
    id: "f3-singapore",
    title: "在新加坡生活 · Living in Singapore",
    stage: 3,
    focus: "表达感受和比较：compared with, what I miss is…",
    lines: `{We moved to Singapore a few years ago,} and it already feels like home. | 我们几年前搬来新加坡，现在已经有家的感觉了。
{The first thing I noticed was} how clean and safe it is. | 我注意到的第一件事是这里多么干净安全。
{Getting around is easy,} thanks to the MRT. | 有地铁，出行很方便。
{The food is another big plus,} especially the hawker centres. | 美食是另一大好处，尤其是小贩中心。
{Of course, there are challenges too.} | 当然也有挑战。
{The weather is hot all year,} and housing is expensive. | 天气一年到头都热，房子也贵。
{What I miss most is} my family and friends back home. | 我最想念的是家乡的家人和朋友。
{But for our daughter,} I think it's a wonderful place to grow up. | 但对我们的女儿来说，我觉得这是成长的好地方。`,
  },
  {
    id: "f3-project",
    title: "一个有挑战的项目 · A challenging project",
    stage: 3,
    focus: "STAR 结构：情况 → 任务 → 行动 → 结果。面试和汇报都好用。",
    lines: `{One of the most challenging projects I worked on} was our first interim report. | 我做过最有挑战的项目之一，是我们第一份中期报告。
{The deadline was very tight,} and the team was small. | 时间非常紧，团队也很小。
{My task was to} pull together the numbers from twenty companies. | 我的任务是汇总二十家公司的数字。
{To make it work,} I created a simple checklist for each company. | 为此，我给每家公司做了一个简单的检查清单。
{I also set up} short daily calls to catch problems early. | 我还安排了每天的简短电话，及早发现问题。
{There were some late nights,} but we kept everyone informed. | 有几天熬到很晚，但我们让大家随时知道进展。
{In the end,} we published the report two days early. | 最后，我们提前两天发布了报告。
{The checklist is now} part of our standard process. | 那份清单现在成了我们的标准流程。`,
  },
  {
    id: "f3-habit",
    title: "一个好习惯 · A useful habit",
    stage: 3,
    focus: "讲习惯的好处，用 since / it helps me / I've noticed that。",
    lines: `{A habit that has really helped me is} writing a to-do list every evening. | 一个对我很有帮助的习惯是每天晚上写待办清单。
{Before I go to bed,} I write down the three most important tasks for tomorrow. | 睡前我写下第二天最重要的三件事。
{It only takes five minutes,} but it makes a big difference. | 只需要五分钟，但效果很大。
{When I get to the office,} I know exactly where to start. | 到办公室时，我清楚地知道从哪里开始。
{I don't waste time} checking emails over and over. | 我不会浪费时间一遍遍看邮件。
{I've also noticed that} I sleep better. | 我还发现我睡得更好了。
{I'm not worrying about} what I might forget. | 我不再担心会忘记什么。
{If you're always busy,} I'd really recommend trying it. | 如果你总是很忙，我很推荐你试试。`,
  },
  {
    id: "f3-english",
    title: "我学英语 · Learning English",
    stage: 3,
    focus: "讲自己的进步：used to / now / I've started to。",
    lines: `{I can read English quite well,} but speaking has always been harder. | 我英文阅读还不错，但口语一直更难。
{In meetings,} I used to understand everything but say very little. | 以前开会我什么都听得懂，却说得很少。
{I was worried about} making mistakes in front of others. | 我担心在别人面前出错。
{So now I practise every day,} for about half an hour. | 所以现在我每天练习半小时左右。
{I listen to a sentence,} repeat it, and record myself. | 我听一句，跟读，然后给自己录音。
{It feels strange at first,} but it really works. | 开始感觉很怪，但真的有效。
{I've started to speak up more} at work. | 我在工作中开始更多地发言了。
{My goal is to feel relaxed} when I speak English. | 我的目标是说英语时感到放松。`,
  },
  {
    id: "f3-decision",
    title: "一个艰难的决定 · A difficult decision",
    stage: 3,
    focus: "讲权衡：on one hand… / in the end I decided… because…",
    lines: `{A few years ago,} I had to make a difficult decision. | 几年前，我必须做一个艰难的决定。
{I was offered a job} in another country. | 有人给了我一份国外的工作。
{On one hand,} it was a great chance to grow my career. | 一方面，这是职业发展的好机会。
{On the other hand,} it meant leaving my family and friends. | 另一方面，这意味着要离开家人和朋友。
{I talked it over with} the people closest to me. | 我和最亲近的人商量了。
{In the end, I decided to go,} because I didn't want any regrets. | 最后我决定去，因为我不想留下遗憾。
{It wasn't easy at the start,} but I'm glad I did it. | 一开始不容易，但我很高兴这样做了。
{Looking back,} it was one of the best decisions I've made. | 回头看，这是我做过最好的决定之一。`,
  },
  {
    id: "flu-weekly",
    title: "每周录音 · Weekly check",
    stage: 3,
    focus: "固定段落，每周用「整篇连读」录一次并保存，对比几周前的自己。包含英语里几乎所有的音。",
    lines: `Every Thursday, Ruth walks her three young children to the zoo near the river. | 每周四，露丝带她的三个孩子走路去河边的动物园。
They usually bring fresh fruit, some vegetables and cheese sandwiches. | 他们通常会带新鲜水果、一些蔬菜和奶酪三明治。
They also pack two bottles of cold water in a big blue bag. | 他们还会在一个蓝色大包里装两瓶冰水。
On the way, the kids enjoy looking for yellow birds, green frogs and tiny snakes. | 路上，孩子们喜欢找黄色的鸟、绿色的青蛙和小蛇。
Ruth thinks this short weekly trip is the best part of her job as a mother. | 露丝觉得这个每周一次的短途出行是做妈妈最美好的部分。
Later, they share stories over a warm drink at home. | 之后，他们在家喝着热饮分享故事。`,
  },
];
