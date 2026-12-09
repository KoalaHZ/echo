/**
 * Scenario packs: everyday English for work, life in Singapore and talking with a toddler.
 * Each line is "English | 中文". All original, except the nursery rhymes, which are
 * traditional and in the public domain (all first published before 1900).
 */
export interface PackText {
  id: string;
  title: string;
  lines: string;
}

export interface Pack {
  id: string;
  name: string;
  desc: string;
  texts: PackText[];
}

export const PACKS: Pack[] = [
  {
    id: "work",
    name: "职场沟通",
    desc: "汇报、开会、打电话、讲数字、同事闲聊",
    texts: [
      {
        id: "work-update",
        title: "晨会汇报 · Status update",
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
        lines: `How was your weekend? Did you do anything fun? | 周末过得怎么样？做了什么好玩的吗？
Not much. We took our daughter to the park on Sunday. | 没做什么，周日带女儿去了公园。
Are you going for lunch? Mind if I join you? | 你去吃午饭吗？介意我一起吗？
Shall we try the new place near the MRT station? | 要不要试试地铁站旁边那家新店？
It's been a crazy week with all the year-end work. | 这周年底的工作太多，忙疯了。
Hang in there. The holidays are coming soon. | 坚持住，假期快到了。
Do you have any plans for the long weekend? | 长周末有什么计划吗？
Let's grab a coffee sometime next week. | 下周找时间一起喝杯咖啡吧。`,
      },
    ],
  },
  {
    id: "sg",
    name: "新加坡生活",
    desc: "小贩中心、诊所、维修、打车、办事、邻居",
    texts: [
      {
        id: "sg-hawker",
        title: "小贩中心 · At the hawker centre",
        lines: `Hi, can I have one chicken rice, please? | 你好，要一份鸡饭。
Less rice, and no cucumber, thanks. | 饭少一点，不要黄瓜，谢谢。
Takeaway, please. Can I have a plastic bag? | 打包，可以给我一个塑料袋吗？
How much is it? Can I pay by QR code? | 多少钱？可以扫码付款吗？
Excuse me, is this seat taken? | 请问这个位子有人吗？
One iced coffee with less sugar, please. | 一杯少糖冰咖啡。
Sorry, I ordered the fish soup, not the noodles. | 不好意思，我点的是鱼汤，不是面。
It's really crowded at lunchtime. Let's come back later. | 午饭时间人太多了，我们晚点再来吧。`,
      },
      {
        id: "sg-clinic",
        title: "诊所看病 · At the clinic",
        lines: `Hi, I'd like to register to see a doctor. | 你好，我想挂号看医生。
It's for my daughter. She's almost two. | 是给我女儿看，她快两岁了。
She has had a fever since last night. | 她从昨晚开始发烧。
Her temperature was 38.5 degrees this morning. | 她今天早上体温三十八度五。
She is eating less, but she's still drinking water. | 她吃得少了，但还在喝水。
Does she need to take this medicine after food? | 这个药要饭后吃吗？
How many times a day should I give it to her? | 一天要给她吃几次？
Should we come back if the fever doesn't go down? | 如果烧不退，我们需要再来吗？`,
      },
      {
        id: "sg-home",
        title: "家里维修 · Home repairs",
        lines: `Hi, the aircon in the bedroom is leaking water. | 你好，卧室的空调在漏水。
Could someone come to check it this week? | 这周能派人来看一下吗？
I'm free on Saturday morning, between nine and twelve. | 我周六上午九点到十二点有空。
How much will the servicing cost? | 保养要多少钱？
The kitchen tap is dripping and won't turn off fully. | 厨房的水龙头在滴水，关不紧。
Please call me when you're downstairs. | 到楼下了请给我打电话。
Is there an extra charge for parts? | 零件要另外收费吗？
Thank you. It's working perfectly now. | 谢谢，现在完全好了。`,
      },
      {
        id: "sg-transport",
        title: "出行 · Getting around",
        lines: `Could you take me to Changi Airport, Terminal 3? | 麻烦送我去樟宜机场三号航站楼。
Please drop me at the main entrance. | 请在正门放我下车。
Is there a lot of traffic on the expressway now? | 现在高速公路上堵吗？
Excuse me, which exit should I take for the bus interchange? | 请问去巴士转换站走哪个出口？
Does this bus go to the Botanic Gardens? | 这班巴士去植物园吗？
I think I left my bag in the car. Can you help me? | 我好像把包落在车上了，能帮帮我吗？
How long does it take to walk from here? | 从这里走过去要多久？
You can stop here. Thank you very much. | 停这里就好，非常感谢。`,
      },
      {
        id: "sg-services",
        title: "银行与办事 · Banks and services",
        lines: `I'd like to update my mailing address. | 我想更新我的邮寄地址。
My card was declined, but I have enough money in the account. | 我的卡被拒了，但账户里的钱是够的。
Could you explain this charge on my bill? | 能解释一下账单上的这笔费用吗？
I want to change to a cheaper mobile plan. | 我想换一个便宜点的手机套餐。
How long will it take to process? | 办理需要多长时间？
Do I need to bring my passport? | 我需要带护照吗？
Can I do this online instead? | 我可以改成在网上办吗？
Could you send me a confirmation by email? | 能用邮件发一份确认给我吗？`,
      },
      {
        id: "sg-neighbours",
        title: "邻居与朋友 · Neighbours and friends",
        lines: `Morning! Off to work already? | 早！这么早就去上班了？
Your daughter is so cute. How old is she now? | 你女儿好可爱，现在几岁了？
We just moved in last month, on the tenth floor. | 我们上个月刚搬来，住十楼。
Is there a good playground around here? | 这附近有好的游乐场吗？
The swimming pool is closed for cleaning today. | 泳池今天关闭清洁。
Do you know any good preschools nearby? | 你知道附近有好的幼儿园吗？
Let's have a playdate this weekend if you're free. | 这周末有空的话，让孩子们一起玩吧。
Have a good evening. See you around! | 晚上愉快，回头见！`,
      },
    ],
  },
  {
    id: "kids",
    name: "亲子英语",
    desc: "日常照顾、玩耍、情绪、共读、幼儿园主题、儿歌",
    texts: [
      {
        id: "kids-morning",
        title: "起床穿衣 · Morning routine",
        lines: `Good morning, sweetheart! Did you sleep well? | 早上好，宝贝！睡得好吗？
Let's open the curtains. Look, it's sunny today! | 我们拉开窗帘。看，今天出太阳了！
Time to change your diaper. | 该换尿布了。
Arms up! Let's take off your pyjamas. | 举手！我们把睡衣脱掉。
Which shirt do you want, the red one or the blue one? | 你想穿哪件，红的还是蓝的？
Can you put on your shoes by yourself? | 你能自己穿鞋吗？
Let's brush your teeth. Open wide! | 我们刷牙吧，嘴巴张大！
Say bye-bye to Grandma. We're going to school. | 跟奶奶说拜拜，我们去上学了。`,
      },
      {
        id: "kids-meals",
        title: "吃饭 · Mealtime",
        lines: `Are you hungry? It's time for lunch. | 饿了吗？吃午饭了。
Let's wash our hands before we eat. | 吃饭前我们先洗手。
Sit down in your chair, please. | 请坐到你的椅子上。
Do you want more rice or more soup? | 你还要饭还是汤？
Blow on it first. It's hot! | 先吹一吹，很烫！
Use your spoon, like this. | 用勺子，像这样。
Wow, you finished everything! Good job! | 哇，全吃完了！真棒！
All done? Let's wipe your mouth. | 吃完了吗？我们擦擦嘴。`,
      },
      {
        id: "kids-bedtime",
        title: "洗澡睡觉 · Bath time and bedtime",
        lines: `It's bath time! Let's take off your clothes. | 洗澡时间到！我们把衣服脱掉。
Is the water too hot, or just right? | 水太烫吗，还是刚刚好？
Let's wash your hair. Close your eyes. | 我们洗头发，闭上眼睛。
Splash, splash! Where is your little duck? | 哗啦哗啦！你的小鸭子在哪儿？
Let's get you dry with the big towel. | 用大毛巾把你擦干。
Which book shall we read tonight? | 今晚我们读哪本书？
It's time to sleep. Give me a big hug. | 该睡觉了，给我一个大大的拥抱。
Good night, sleep tight. I love you. | 晚安，好好睡，我爱你。`,
      },
      {
        id: "kids-play",
        title: "玩耍与夸奖 · Playtime and praise",
        lines: `Let's build a tall tower with the blocks. | 我们用积木搭一座高塔。
Uh-oh, it fell down! Let's try again. | 哎呀，倒了！我们再试一次。
Can you find the yellow ball? | 你能找到黄色的球吗？
Your turn now. Then it's my turn. | 现在轮到你，然后轮到我。
You did it all by yourself! | 你全靠自己做到了！
Thank you for sharing your toys. | 谢谢你分享玩具。
Let's put the toys back in the box. | 我们把玩具放回箱子里。
Great tidying up! You are a big helper. | 收拾得真好！你是个大帮手。`,
      },
      {
        id: "kids-feelings",
        title: "情绪安抚 · Feelings",
        lines: `You look sad. Do you want a hug? | 你看起来很难过，要抱抱吗？
I know you're angry because playtime is over. | 我知道你生气，因为玩的时间结束了。
It's okay to cry. I'm right here with you. | 想哭就哭吧，我就在你身边。
Let's take a deep breath together. | 我们一起深呼吸。
Use your words. Tell me what you want. | 用话说出来，告诉我你想要什么。
We don't hit. Hitting hurts. | 我们不打人，打人会疼。
Are you feeling better now? | 现在感觉好点了吗？
You were very brave at the doctor today. | 今天看医生你非常勇敢。`,
      },
      {
        id: "kids-out",
        title: "外出 · Going out",
        lines: `Let's go to the playground! Get your hat. | 我们去游乐场！戴上帽子。
Hold my hand when we cross the road. | 过马路要牵着我的手。
Look, the bus is coming! | 看，巴士来了！
Can you press the button for the lift? | 你能按电梯按钮吗？
Be careful on the slide. Go slowly! | 滑滑梯要小心，慢慢来！
Do you want to go on the swing? | 你想荡秋千吗？
Look at the big tree. Can you see the bird? | 看那棵大树，你看到小鸟了吗？
It's getting late. Time to go home. | 天快黑了，该回家了。`,
      },
      {
        id: "kids-reading",
        title: "亲子共读 · Reading together",
        lines: `Let's read a story together. | 我们一起读个故事吧。
What's on the cover? Can you point to it? | 封面上有什么？你能指出来吗？
Who is this? Is that a cat or a dog? | 这是谁？是猫还是狗？
What do you think will happen next? | 你觉得接下来会发生什么？
Can you turn the page for me? | 你能帮我翻页吗？
The bear is sleepy. He's going to bed, just like you. | 小熊困了，要去睡觉了，跟你一样。
Let's count the apples: one, two, three. | 我们数数苹果：一、二、三。
The end! Shall we read it again? | 讲完了！要再读一遍吗？`,
      },
      {
        id: "kids-themes",
        title: "幼儿园主题 · Colours, shapes, animals",
        lines: `The sky is blue, and the grass is green. | 天空是蓝色的，草是绿色的。
This is a circle, and this is a square. | 这是圆形，这是正方形。
The cow says moo, and the duck says quack. | 牛叫哞哞，鸭子叫嘎嘎。
Touch your nose. Now touch your ears. | 摸摸鼻子，再摸摸耳朵。
It's raining outside. Let's take an umbrella. | 外面在下雨，我们带把伞。
How many fingers do you have? | 你有几根手指？
The elephant is big, and the mouse is small. | 大象很大，老鼠很小。
Apples are red, and bananas are yellow. | 苹果是红色的，香蕉是黄色的。`,
      },
      {
        id: "kids-teacher",
        title: "和老师沟通 · Talking with teachers",
        lines: `Good morning, teacher. She slept late last night, so she might be tired. | 老师早上好，她昨晚睡得晚，可能会有点累。
She had a light breakfast, so she may get hungry early. | 她早餐吃得少，可能会早点饿。
Could you remind her to drink water? | 能提醒她多喝水吗？
How was she today? Did she eat and nap well? | 她今天怎么样？吃饭午睡都好吗？
She seems to be learning a lot of new words. | 她好像学了很多新词。
What theme are you doing this month? | 这个月的主题是什么？
Is there anything we can practise at home? | 有什么我们可以在家练习的吗？
Thank you for taking such good care of her. | 谢谢你们这么用心照顾她。`,
      },
      {
        id: "kids-rhymes",
        title: "经典儿歌 · Nursery rhymes",
        lines: `Twinkle, twinkle, little star, how I wonder what you are! | 一闪一闪小星星，我多想知道你是什么！
Up above the world so high, like a diamond in the sky. | 高高挂在天空上，好像钻石放光芒。
Baa, baa, black sheep, have you any wool? | 咩咩小黑羊，你有羊毛吗？
Yes sir, yes sir, three bags full! | 有的先生，有的先生，满满三袋！
Humpty Dumpty sat on a wall. Humpty Dumpty had a great fall. | 矮胖子坐在墙头上，矮胖子摔了一大跤。
Row, row, row your boat, gently down the stream. | 划呀划呀划小船，顺着小河慢慢划。
Merrily, merrily, merrily, merrily, life is but a dream. | 快快乐乐，快快乐乐，人生就像一场梦。
Mary had a little lamb. Its fleece was white as snow. | 玛丽有只小羊羔，羊毛白得像雪一样。
Hickory, dickory, dock. The mouse ran up the clock. | 嘀嗒嘀嗒钟声响，小老鼠爬上大钟。`,
      },
    ],
  },
];

export function packItems(lines: string): { en: string; zh?: string }[] {
  return lines
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      const [en, zh] = l.split(" | ");
      return { en: en.trim(), zh: zh?.trim() };
    });
}

/** Which pack a built-in text belongs to, by text id. */
export const PACK_OF: Record<string, string> = Object.fromEntries(
  PACKS.flatMap((p) => p.texts.map((t) => [t.id, p.id])),
);
