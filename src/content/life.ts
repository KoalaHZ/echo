import type { ContentText } from "./types";

/** Life in Singapore, stage 1: short chunks you can use today. */
export const LIFE_1: ContentText[] = [
  {
    id: "l1-order",
    title: "点餐点饮料 · Ordering food",
    stage: 1,
    focus: "点单句要短、清楚、带 please。",
    lines: `{Can I have} a kopi C, please? | 请给我一杯加淡奶加糖的咖啡。
{One chicken rice,} to take away. | 一份鸡饭，打包。
{Less sugar, please.} | 请少糖。
{No ice, thanks.} | 不要冰，谢谢。
{Is it spicy?} | 辣吗？
{What do you recommend?} | 你推荐什么？
{That's all, thanks.} | 就这些，谢谢。
{Can I pay by card?} | 能刷卡吗？`,
  },
  {
    id: "l1-shopping",
    title: "购物付款 · Shopping and paying",
    stage: 1,
    focus: "价格和尺码问句，句尾上扬。",
    lines: `{How much is this?} | 这个多少钱？
{Do you have this in} a bigger size? | 这个有大一号的吗？
{I'm just looking, thanks.} | 我只是看看，谢谢。
{Can I try it on?} | 我能试穿一下吗？
{Is there a discount?} | 有折扣吗？
{I'll take it.} | 我要了。
{Can I get a receipt?} | 能给我一张收据吗？
{Could I get a bag, please?} | 能给我一个袋子吗？`,
  },
  {
    id: "l1-directions",
    title: "问路 · Asking for directions",
    stage: 1,
    focus: "Excuse me 开头，问句结尾上扬。",
    lines: `{Excuse me, where's} the nearest MRT station? | 请问最近的地铁站在哪里？
{Is it far from here?} | 离这里远吗？
{Is it within walking distance?} | 走路能到吗？
{Go straight and turn left.} | 直走然后左转。
{It's just around the corner.} | 就在拐角处。
{Which exit should I take?} | 我应该走哪个出口？
{Sorry, I'm not from around here.} | 不好意思，我不是这附近的人。
{Thanks, that's really helpful.} | 谢谢，帮了大忙。`,
  },
  {
    id: "l1-ride",
    title: "打车 · Taking a taxi",
    stage: 1,
    focus: "和司机沟通的高频句。",
    lines: `{Hi, I'm going to} Changi Airport. | 你好，我去樟宜机场。
{Could you drop me at} the main entrance? | 能在正门放我下车吗？
{Here is fine, thanks.} | 在这里停就行，谢谢。
{Could you turn on the air-con?} | 能开一下空调吗？
{How long will it take?} | 要多久？
{Is there a lot of traffic?} | 堵车吗？
{Could you wait a moment?} | 能等一下吗？
{Keep the change.} | 不用找了。`,
  },
  {
    id: "l1-appointments",
    title: "预约 · Making appointments",
    stage: 1,
    focus: "电话预约，日期时间说清楚。",
    lines: `{I'd like to make an appointment.} | 我想预约一下。
{Do you have anything on} Saturday morning? | 周六上午有空位吗？
{Is ten o'clock okay?} | 十点可以吗？
{That works for me.} | 那个时间我可以。
{Could I reschedule} my appointment? | 我能改一下预约吗？
{I need to cancel} my booking. | 我需要取消预约。
{Under the name} Zhang. | 用张这个名字预约的。
{See you then.} | 到时见。`,
  },
  {
    id: "l1-smalltalk",
    title: "闲聊天气周末 · Small talk",
    stage: 1,
    focus: "闲聊重在语调自然、反应快。",
    lines: `{Hot today, isn't it?} | 今天好热，是吧？
{Looks like it's going to rain.} | 看样子要下雨了。
{Any plans for the weekend?} | 周末有什么安排吗？
{Nothing much, just relaxing.} | 没什么，就是休息一下。
{How was your weekend?} | 你周末过得怎么样？
{It was nice and quiet.} | 很好，很清静。
{Long time no see!} | 好久不见！
{You look well.} | 你看起来气色不错。`,
  },
  {
    id: "l1-supermarket",
    title: "超市 · At the supermarket",
    stage: 1,
    focus: "找东西、问价格、结账。",
    lines: `{Where can I find} the eggs? | 鸡蛋在哪里？
{Which aisle is} the rice in? | 米在哪个货架？
{Is this on offer?} | 这个在打折吗？
{Do you have any more of these?} | 这个还有吗？
{Is this the queue?} | 这是排队的地方吗？
{I've got my own bag.} | 我自己带了袋子。
{Do you have a membership card?} No, I don't. | 你有会员卡吗？没有。
{Could you check the price?} | 能帮我查一下价格吗？`,
  },
  {
    id: "l1-condo",
    title: "公寓物业 · Building management",
    stage: 1,
    focus: "向物业反映问题，礼貌又清楚。",
    lines: `{I'd like to book} the barbecue pit. | 我想预订烧烤炉。
{The lift isn't working.} | 电梯坏了。
{There's a leak in} the bathroom. | 浴室漏水了。
{Could someone take a look?} | 能派人来看一下吗？
{When can someone come?} | 什么时候能有人来？
{I'll be home after six.} | 我六点后在家。
{Is there a parcel for me?} | 有我的包裹吗？
{Thanks for fixing it so quickly.} | 谢谢修得这么快。`,
  },
  {
    id: "l1-reactions",
    title: "回应与感受 · Reactions",
    stage: 1,
    focus: "回应要快，语气要真。一句话带出情绪。",
    lines: `{That's great news!} | 太好了！
{Oh no, that's too bad.} | 哎呀，太可惜了。
{No worries at all.} | 一点都没关系。
{I know what you mean.} | 我明白你的意思。
{Really? I had no idea.} | 真的吗？我完全不知道。
{That sounds like fun.} | 听起来很好玩。
{Good for you!} | 真为你高兴！
{Take care of yourself.} | 照顾好自己。`,
  },
  {
    id: "l1-plans",
    title: "约朋友 · Making plans",
    stage: 1,
    focus: "提议、答应、改时间。",
    lines: `{Are you free on} Saturday? | 你周六有空吗？
{How about} lunch at twelve? | 十二点吃午饭怎么样？
{Sounds good to me.} | 好啊。
{Let's meet at} the station. | 我们在车站见。
{Can we make it} a bit later? | 能晚一点吗？
{Sorry, I can't make it.} | 抱歉，我去不了。
{Maybe another time.} | 下次吧。
{I'll text you when I arrive.} | 我到了给你发信息。`,
  },
  {
    id: "l1-restaurant",
    title: "餐厅 · At a restaurant",
    stage: 1,
    focus: "订位、点菜、买单一条龙。",
    lines: `{A table for three, please.} | 三位，谢谢。
{Do you have a reservation?} No, we don't. | 有预订吗？没有。
{Could we see the menu?} | 能看一下菜单吗？
{We're ready to order.} | 我们可以点菜了。
{Could we have some water?} | 能给我们一些水吗？
{This isn't what I ordered.} | 这不是我点的。
{Could we have the bill, please?} | 买单，谢谢。
{Can we split the bill?} | 能分开付吗？`,
  },
  {
    id: "l1-help",
    title: "求助 · Asking for help",
    stage: 1,
    focus: "遇到问题时第一句话。",
    lines: `{Could you help me, please?} | 能帮我一下吗？
{I think I'm lost.} | 我好像迷路了。
{I've lost my wallet.} | 我丢了钱包。
{My card isn't working.} | 我的卡用不了。
{The machine ate my card.} | 机器把我的卡吞了。
{Who should I talk to?} | 我应该找谁？
{Is there a phone number I can call?} | 有电话号码可以打吗？
{Thank you so much for your help.} | 非常感谢你的帮助。`,
  },
];

/** Life, stage 2: full sentences in everyday situations. */
export const LIFE_2: ContentText[] = [
  {
    id: "l2-pharmacy",
    title: "药房 · At the pharmacy",
    stage: 2,
    focus: "描述症状：I've had … since …",
    lines: `{I've had a sore throat since} yesterday. | 我从昨天开始喉咙痛。
{Do you have anything for} a blocked nose? | 有治鼻塞的药吗？
{Is it okay to take this} with my other medicine? | 这个和我的其他药一起吃可以吗？
{How many times a day} should I take it? | 一天吃几次？
{Should I take it} before or after meals? | 饭前吃还是饭后吃？
{Does it make you} sleepy? | 吃了会犯困吗？
{Is there one that's suitable for} young children? | 有适合小孩的吗？
{If it doesn't get better,} I'll go and see a doctor. | 如果不好转，我就去看医生。`,
  },
  {
    id: "l2-delivery",
    title: "网购与送货 · Deliveries",
    stage: 2,
    focus: "投诉要具体：哪天、什么问题、想怎样解决。",
    lines: `{My parcel was supposed to arrive} on Tuesday, but it hasn't come. | 我的包裹本应周二到，但还没到。
{The tracking says} it was delivered, but I didn't get it. | 物流显示已送达，但我没收到。
{Could you check} where it was left? | 能查一下放在哪里了吗？
{The item arrived damaged,} so I'd like to return it. | 东西到的时候坏了，我想退货。
{I'd prefer a refund} rather than a replacement. | 我更想要退款而不是换货。
{How long does the refund usually take?} | 退款一般要多久？
{Could you leave it with} the security guard next time? | 下次能交给保安吗？
{Thanks for sorting this out} so quickly. | 谢谢这么快就处理好了。`,
  },
  {
    id: "l2-landlord",
    title: "租房与房东 · Renting a flat",
    stage: 2,
    focus: "租房谈条件，语气客气但明确。",
    lines: `{We're looking for} a two-bedroom flat near a school. | 我们在找学校附近的两居室。
{What's included in} the rent? | 租金包含哪些？
{Is the air-con servicing} covered by the landlord? | 空调保养是房东负责吗？
{Would the landlord be open to} a slightly lower rent? | 房东愿意稍微降一点租金吗？
{We'd like to} move in at the start of next month. | 我们想下个月初入住。
{The washing machine has stopped working,} could you arrange a repair? | 洗衣机坏了，能安排维修吗？
{We'd like to renew} the lease for another year. | 我们想再续租一年。
{When will we get} the deposit back? | 押金什么时候退给我们？`,
  },
  {
    id: "l2-telco",
    title: "手机套餐 · Phone plans",
    stage: 2,
    focus: "比较、询问、做决定。",
    lines: `{I'd like to change} my mobile plan. | 我想换手机套餐。
{I'm using more data than} my current plan allows. | 我用的流量超过了现在套餐的额度。
{What's the difference between} these two plans? | 这两个套餐有什么区别？
{Is there a contract,} or can I cancel any time? | 有合约期吗，还是随时可以取消？
{Does it include} roaming in Malaysia? | 包括马来西亚漫游吗？
{My bill this month seems} higher than usual. | 我这个月的账单好像比平时高。
{Could you explain} this extra charge? | 能解释一下这笔额外费用吗？
{I'll go with} the cheaper one, thanks. | 我选便宜的那个，谢谢。`,
  },
  {
    id: "l2-haircut",
    title: "理发 · At the hairdresser",
    stage: 2,
    focus: "描述想要的效果，用 a bit / not too 控制程度。",
    lines: `{Just a trim, please,} not too short. | 修一下就好，不要太短。
{Could you take about two centimetres off} the back? | 后面能剪掉大约两厘米吗？
{Keep it a bit longer} on the top. | 上面留长一点。
{I'd like to try} something different this time. | 这次我想换个造型。
{That looks great,} thank you. | 看起来很好，谢谢。
{How much do I owe you?} | 多少钱？
{Do I need to book} next time, or can I just walk in? | 下次需要预约吗，还是直接来就行？
{I'll see you again} in a month. | 一个月后再见。`,
  },
  {
    id: "l2-gym",
    title: "运动健身 · Keeping fit",
    stage: 2,
    focus: "谈习惯用一般现在时：I usually / I try to。",
    lines: `{I try to go for a run} three times a week. | 我尽量一周跑三次步。
{I usually go early in the morning} before it gets too hot. | 我通常一大早去，趁还没太热。
{There's a nice park connector} near my place. | 我家附近有一条不错的公园连道。
{I've just signed up for} a gym near the office. | 我刚在办公室附近办了健身卡。
{Is there a class for beginners?} | 有给初学者的课吗？
{I'm a bit out of shape,} so I'm starting slowly. | 我体能有点差，所以慢慢开始。
{Would you like to join me} for a walk this weekend? | 这周末想和我一起去散步吗？
{It really helps me} clear my head after work. | 这真的能帮我下班后放空。`,
  },
  {
    id: "l2-outing",
    title: "周末出游 · A day out",
    stage: 2,
    focus: "讲计划用 be going to，讲建议用 we could。",
    lines: `{We're thinking of going to} Gardens by the Bay this Sunday. | 我们打算这周日去滨海湾花园。
{Have you been to} the Cloud Forest? | 你去过云雾林吗？
{It's best to go} in the late afternoon when it's cooler. | 最好傍晚去，比较凉快。
{We could have dinner at} the hawker centre nearby. | 我们可以在附近的小贩中心吃晚饭。
{Do we need to buy tickets} in advance? | 需要提前买票吗？
{It might get crowded,} so let's leave early. | 可能会很挤，我们早点出发吧。
{Don't forget to bring} an umbrella, just in case. | 别忘了带伞，以防万一。
{It was a lovely day out,} we should do it again. | 今天玩得很开心，我们应该再来一次。`,
  },
  {
    id: "l2-hosting",
    title: "请朋友来家里 · Having friends over",
    stage: 2,
    focus: "招待客人的热情语气，句尾下降显得真诚。",
    lines: `{Come in, make yourselves at home.} | 进来吧，别客气。
{Can I get you something to drink?} | 想喝点什么？
{Dinner will be ready in about ten minutes.} | 晚饭大概十分钟后好。
{Please help yourselves} to some more. | 请再多吃点。
{I hope you like} spicy food. | 希望你们喜欢吃辣。
{Thanks so much for the flowers,} you didn't have to. | 非常感谢你们带花来，太客气了。
{It's getting late,} let me call you a taxi. | 不早了，我帮你们叫车。
{Thanks for coming,} let's do this again soon. | 谢谢你们来，下次再聚。`,
  },
  {
    id: "l2-airport",
    title: "机场出行 · At the airport",
    stage: 2,
    focus: "值机、安检、登机广播里的常用说法。",
    lines: `{I'd like to check in} for the flight to Hong Kong. | 我要办理去香港的航班值机。
{Could I have} a window seat, please? | 能给我一个靠窗的座位吗？
{Is this bag okay} as hand luggage? | 这个包能作为手提行李吗？
{What time does boarding start?} | 几点开始登机？
{Which gate is it?} | 在几号登机口？
{The flight has been delayed} by forty minutes. | 航班延误了四十分钟。
{My suitcase didn't come out,} where should I report it? | 我的行李箱没出来，应该去哪里报告？
{Could you tell me where} the taxi stand is? | 能告诉我出租车站在哪里吗？`,
  },
  {
    id: "l2-weather-health",
    title: "天气与身体 · Weather and health",
    stage: 2,
    focus: "关心别人的常用句，语调要温和。",
    lines: `{It's been raining non-stop} all week. | 整个星期一直在下雨。
{The haze is getting worse,} so I'm staying indoors. | 雾霾越来越严重了，所以我待在室内。
{I think I'm coming down with} a cold. | 我好像要感冒了。
{You should get some rest} and drink lots of water. | 你应该好好休息，多喝水。
{I hope you feel better soon.} | 希望你早日康复。
{I've been sleeping badly} because of the heat. | 因为太热，我一直睡不好。
{Make sure you stay out of} the sun at noon. | 中午一定要避开太阳。
{Let me know if} there's anything I can do. | 有什么我能帮忙的就告诉我。`,
  },
  {
    id: "l2-services",
    title: "政府与办事 · Getting things done",
    stage: 2,
    focus: "办事时把需求一句说清。",
    lines: `{I'm here to} collect a document. | 我来取一份文件。
{Do I need to make an appointment,} or can I just walk in? | 需要预约吗，还是直接来就行？
{Which documents do I need to bring?} | 我需要带哪些文件？
{I filled in the form online,} but I didn't get a confirmation. | 我在网上填了表，但没收到确认。
{Could you tell me} how long it usually takes? | 能告诉我一般要多久吗？
{Is there a fee for this?} | 这个要收费吗？
{I'm not sure I understand} this part of the form. | 表格这一部分我不太明白。
{Thanks for explaining it so clearly.} | 谢谢你解释得这么清楚。`,
  },
  {
    id: "l2-school",
    title: "托儿所沟通 · At the childcare centre",
    stage: 2,
    focus: "生活里和老师沟通的句子（亲子日常见「亲子英语」）。",
    lines: `{She didn't sleep well last night,} so she might be tired today. | 她昨晚没睡好，今天可能会累。
{Could you let me know} how she eats at lunch? | 能告诉我她午饭吃得怎么样吗？
{Her grandmother will pick her up} today at five. | 今天五点她奶奶来接她。
{She's been a bit} shy with new people lately. | 她最近见生人有点害羞。
{Is there anything we should} practise with her at home? | 有什么我们在家应该和她一起练的吗？
{We'll be away} next Thursday and Friday. | 我们下周四周五不来。
{Thank you for taking such good care of her.} | 谢谢你们把她照顾得这么好。
{She talks about you} all the time at home. | 她在家总是提起你。`,
  },
];

/** Life, stage 3: short talks (30–60 s). */
export const LIFE_3: ContentText[] = [
  {
    id: "l3-neighbourhood",
    title: "介绍我住的地方 · My neighbourhood",
    stage: 3,
    focus: "描述地点：there is / there are，加上自己的感受。",
    lines: `{I live in} a quiet neighbourhood in the east of Singapore. | 我住在新加坡东部一个安静的社区。
{It's about ten minutes' walk from} the MRT station. | 离地铁站走路大约十分钟。
{There's a hawker centre right next to} our block. | 我们楼旁边就有一个小贩中心。
{My favourite stall sells} fish soup, and the queue is always long. | 我最喜欢的摊位卖鱼汤，总是排长队。
{In the evenings,} lots of families go for walks in the park. | 晚上很多家庭去公园散步。
{The only downside is} that it can get noisy on weekends. | 唯一不好的是周末可能比较吵。
{But overall,} it's a great place to live with a young child. | 但总的来说，很适合带小孩住。
{I don't think we'll move} anytime soon. | 我想我们短期内不会搬家。`,
  },
  {
    id: "l3-weekend",
    title: "讲周末 · Last weekend",
    stage: 3,
    focus: "用过去时讲经过，first / then / after that 串起来。",
    lines: `{Last weekend was really relaxing.} | 上个周末很放松。
{On Saturday morning,} we took our daughter to the playground. | 周六上午，我们带女儿去游乐场。
{After that,} we had lunch at a new café near the river. | 之后我们在河边一家新开的咖啡馆吃了午饭。
{In the afternoon,} it started pouring, so we stayed home. | 下午下起了大雨，所以我们待在家里。
{On Sunday,} some friends came over for dinner. | 周日有几个朋友来家里吃晚饭。
{I cooked} my mother's recipe for braised pork. | 我做了我妈妈的红烧肉。
{Everyone loved it,} and there were no leftovers. | 大家都很喜欢，一点没剩。
{It was a simple weekend,} but exactly what we needed. | 周末很简单，但正是我们需要的。`,
  },
  {
    id: "l3-complaint",
    title: "礼貌投诉 · Complaining politely",
    stage: 3,
    focus: "投诉的结构：事情经过 → 影响 → 要求。语气平稳。",
    lines: `{I'm calling to make a complaint about} my internet service. | 我打电话来投诉我的网络服务。
{For the past week,} the connection has been dropping every evening. | 过去一周，每天晚上网络都会断。
{I work from home sometimes,} so this is a real problem for me. | 我有时在家办公，所以这对我影响很大。
{I've already restarted the router} several times. | 我已经重启过路由器好几次了。
{A technician came on Monday,} but nothing has changed. | 周一来了一位技术员，但情况没有变化。
{I'd like someone to look into this properly.} | 我希望有人认真查一下。
{I'd also like} a discount on this month's bill. | 我也希望这个月的账单能有折扣。
{Could you let me know} what the next steps are? | 能告诉我接下来怎么处理吗？`,
  },
  {
    id: "l3-doctor",
    title: "给医生讲病情 · Explaining to a doctor",
    stage: 3,
    focus: "症状、时间、做过什么，按顺序讲。",
    lines: `{I've had a bad cough for about a week.} | 我咳嗽得厉害，大约一个星期了。
{It started with} a sore throat and a runny nose. | 开始是喉咙痛和流鼻涕。
{The cough gets worse at night,} so I can't sleep well. | 咳嗽晚上更严重，所以我睡不好。
{I haven't had a fever,} but I feel tired all the time. | 我没有发烧，但总是觉得累。
{I've been taking} cough syrup from the pharmacy. | 我一直在吃药房买的止咳糖浆。
{It helped a little at first,} but not anymore. | 一开始有点用，现在没用了。
{I'm not allergic to} any medicine as far as I know. | 据我所知，我对任何药都不过敏。
{Should I take a few days off} work? | 我需要请几天假吗？`,
  },
  {
    id: "l3-trip",
    title: "计划家庭旅行 · Planning a family trip",
    stage: 3,
    focus: "讨论计划：用 we could / it might be better to 提方案。",
    lines: `{We're planning a short trip} during the school holidays. | 我们打算学校假期时去短途旅行。
{Since our daughter is still small,} we don't want a long flight. | 因为女儿还小，我们不想坐长途飞机。
{One option is} Penang, which is only an hour away. | 一个选择是槟城，只要一个小时。
{The food there is amazing,} and it's not too expensive. | 那里的美食很棒，而且不太贵。
{Another option is} a beach resort in Bintan. | 另一个选择是民丹岛的海滩度假村。
{It might be easier with a toddler,} because we can just relax. | 带小孩去可能更轻松，因为我们可以只是放松。
{We'll probably decide} after we check the prices this weekend. | 我们大概这周末查完价格再决定。
{Either way,} I'm really looking forward to a break. | 无论哪个，我都很期待休息一下。`,
  },
  {
    id: "l3-recommend",
    title: "推荐一家店 · Recommending a place",
    stage: 3,
    focus: "推荐时多用形容词和理由，语调热情。",
    lines: `{If you like noodles,} you have to try this place in Chinatown. | 如果你喜欢面，一定要试试牛车水的这家店。
{It's a small family business} that's been around for forty years. | 这是一家开了四十年的家庭小店。
{Their signature dish is} beef noodles in a rich, dark soup. | 招牌是浓郁的深色汤底牛肉面。
{The portions are generous,} and it's only six dollars. | 份量很足，而且只要六块钱。
{The best time to go is} before eleven, to avoid the queue. | 最好十一点前去，避开排队。
{It's cash only,} so bring some notes with you. | 只收现金，记得带些纸币。
{Honestly,} it's the best bowl of noodles I've had in Singapore. | 说实话，这是我在新加坡吃过最好吃的面。
{Let me know what you think} if you go. | 你去了告诉我感觉怎么样。`,
  },
  {
    id: "l3-routine",
    title: "我的一天 · A typical day",
    stage: 3,
    focus: "一般现在时讲日常，注意第三人称和时间词。",
    lines: `{On a typical weekday,} I wake up at around six thirty. | 平时工作日，我大约六点半起床。
{I make breakfast} while my daughter is still asleep. | 女儿还在睡的时候我做早饭。
{After dropping her off at the centre,} I take the MRT to work. | 送她去托儿所后，我坐地铁上班。
{The first thing I do at the office is} check my emails. | 到办公室第一件事是看邮件。
{Most of my day is spent on} reports and meetings. | 一天大部分时间用在报告和会议上。
{I try to leave by six,} so I can have dinner with my family. | 我尽量六点前下班，好和家人吃晚饭。
{After she goes to bed,} I practise English for half an hour. | 她睡了以后，我练半小时英语。
{It's a busy routine,} but I'm getting used to it. | 日程很满，但我越来越习惯了。`,
  },
  {
    id: "l3-breakdown",
    title: "讲一次意外 · An unexpected delay",
    stage: 3,
    focus: "讲故事：背景 → 意外 → 怎么解决 → 结果。",
    lines: `{Something annoying happened on my way to work yesterday.} | 昨天上班路上发生了一件烦心事。
{The train stopped between two stations} and didn't move for twenty minutes. | 地铁停在两站之间，二十分钟没动。
{There was an announcement} about a signal fault. | 广播说是信号故障。
{I had an important meeting at nine,} so I started to panic. | 我九点有个重要的会，所以开始着急。
{I sent a message to my manager} to let her know. | 我给经理发信息告诉她。
{When the train finally moved,} I took a taxi from the next station. | 地铁终于开了，我从下一站打车。
{In the end,} I was only ten minutes late. | 最后我只迟到了十分钟。
{Now I always leave} a little earlier, just in case. | 现在我总是早一点出门，以防万一。`,
  },
  {
    id: "l3-hobby",
    title: "聊爱好 · Talking about a hobby",
    stage: 3,
    focus: "说喜欢的原因：What I love about it is…",
    lines: `{One thing I really enjoy is} cooking for my family. | 我很喜欢的一件事是给家人做饭。
{I started cooking more} after we moved to Singapore. | 搬到新加坡后，我开始更多地做饭。
{At first,} I just made simple dishes from my hometown. | 一开始只做家乡的简单菜。
{Now I'm trying to learn} some local dishes as well. | 现在我也在学一些本地菜。
{Last month,} I made laksa from scratch for the first time. | 上个月我第一次从头做了叻沙。
{It took me all afternoon,} but it was worth it. | 花了我一整个下午，但很值得。
{What I love about cooking is} that it helps me switch off. | 我喜欢做饭，是因为它能让我放松下来。
{And of course,} it's nice when everyone enjoys the food. | 当然，大家吃得开心也很好。`,
  },
  {
    id: "l3-news",
    title: "和朋友分享近况 · Catching up with a friend",
    stage: 3,
    focus: "朋友聊天节奏快，用 so / anyway / actually 连接。",
    lines: `{So much has happened since we last met!} | 上次见面后发生了好多事！
{Actually,} work has been crazy because of the year-end audit. | 其实因为年审，工作忙疯了。
{But the good news is} we finally found a new flat. | 不过好消息是我们终于找到新房子了。
{It's closer to my office,} so I save almost an hour every day. | 离我办公室更近，每天几乎能省一个小时。
{Our daughter has also started} at a new infant care centre. | 我们女儿也开始去新的婴儿托儿所了。
{She cried for the first few days,} but now she loves it. | 头几天她哭，现在很喜欢那里。
{Anyway,} enough about me. How have you been? | 好了，不说我了。你最近怎么样？
{We should catch up more often.} | 我们应该多聚聚。`,
  },
];
