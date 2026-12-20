// Append only. The order of every original sentence is part of the saved progress format.
const material = `
w1-openers|How was the journey over?|过来一路顺利吗？|Have you met our new director?|你见过新董事吗？
w1-meetings|Who's next on the list?|接下来轮到谁？|Let's hear from the finance team.|听听财务团队的意见。
w1-clarify|Which figure did you mean?|你说的是哪个数字？|Could you spell that name for me?|能拼一下那个名字吗？
w1-views|I see it slightly differently.|我的看法稍有不同。|That's a fair compromise.|这个折中方案很公平。
w1-followup|Has anyone heard back yet?|有人收到回复了吗？|I'll chase it up after lunch.|午饭后我去催一下。
w1-phone|Can I put you on hold?|能请你稍等一下吗？|The line keeps cutting out.|电话一直断断续续。
w1-time|How much time is left?|还剩多少时间？|Can we bring it forward a day?|可以提前一天吗？
w1-money|Is that before or after tax?|那是税前还是税后？|Round it to the nearest dollar.|四舍五入到整元。
w1-help|Could you hold this for me?|帮我拿一下好吗？|I'll take it from here.|接下来交给我。
w1-sorry|I should have warned you earlier.|我本该早点通知你。|I'll make up for the delay.|我会补回耽误的时间。
w1-status|We're waiting for final clearance.|我们在等最后批准。|We're back on schedule now.|进度现在追上来了。
w1-closing|I'll let you get back to work.|我不耽误你工作了。|Thanks for making time today.|谢谢你今天抽空。
work-update|Two items still need your input.|还有两件事需要你的意见。|I'll flag anything that might slip.|有延期风险我会指出来。
work-meeting|Could we hear the other proposal first?|可以先听听另一个提议吗？|I support the plan with one reservation.|我支持方案，有一点保留意见。
work-calls|Who should I ask for when I call back?|我回电时找谁？|I'll text you my direct number.|我会把直线号码发给你。
work-numbers|The figures are in thousands of dollars.|这些数字以千元为单位。|That's roughly a third of our annual sales.|那大约是全年销售额的三分之一。
work-requests|Would tomorrow morning give you enough time?|明早之前时间够吗？|Please copy me on your reply.|请在回复时抄送我。
work-intro|I work closely with our operating teams.|我与营运团队密切合作。|Feel free to reach out after the meeting.|会后欢迎随时联系我。
work-smalltalk|Have you tried the new lunch place downstairs?|你试过楼下新开的午餐店吗？|Shall we grab a coffee on the way back?|回去路上喝杯咖啡吗？
w2-closing|Please lock the period once finance signs off.|财务签核后请锁定会计期间。|We'll post any approved adjustments in a separate batch.|获批的调整将单独分批入账。
w2-auditors|Let me check whether we can share an unredacted copy.|我先确认能否提供未遮盖的副本。|The supporting schedule is in the second tab.|明细表在第二个工作表里。
w2-variance|Higher freight charges account for most of the gap.|大部分差异来自运费上涨。|The remaining difference relates to exchange rates.|其余差额与汇率有关。
w2-cash|When does the next interest payment fall due?|下次付息是哪天？|Our unused facility can cover the shortfall.|未动用的贷款额度可以弥补缺口。
w2-present|I'd like to draw your attention to the bottom row.|请各位留意最下面一行。|The decision we need today concerns the second option.|今天要决定的是第二个方案。
w2-negotiate|Would a longer contract bring the unit price down?|签更长期的合同能降低单价吗？|We're prepared to share the shipping cost.|我们愿意分担运费。
w2-mistake|I've traced the error to a broken link in the spreadsheet.|我查到错误源于表格里的失效链接。|I'll send a corrected copy with the changes highlighted.|我会发送修正版并标出改动。
w2-delegate|You can approve routine requests within the agreed limit.|限额内的日常申请你可以批准。|Please bring any exceptions straight to me.|例外情况请直接交给我。
w2-video|The slides are visible but the audio is delayed.|看得见幻灯片，声音有延迟。|I'll reconnect using my phone if the call drops.|如果掉线我会用手机重新接入。
w2-experience|I joined the business just as it was expanding overseas.|我加入时公司正拓展海外业务。|That taught me to work across different time zones.|那段经历让我学会跨时区协作。
w2-feedback|Your summary makes the main issue easy to understand.|你的摘要让主要问题一目了然。|Next time, put the cost estimate beside each option.|下次把预计成本列在各个方案旁。
w2-requests-boss|May I bring our legal adviser into the discussion?|我能邀请法律顾问参与讨论吗？|I'd appreciate your guidance on how far we can negotiate.|希望您指点一下我们的谈判空间。
w2-lease|Does the quoted rent include the monthly service charge?|所报租金包含每月服务费吗？|We'd like the option to renew on similar terms.|我们想保留以类似条件续租的选择权。
w3-results|One question I often get is whether the growth will last.|大家常问增长能否持续。|We'll have a clearer picture after the holiday period.|假期过后会更明朗。
w3-stress|I'll compare the cost of fixing different portions of the debt.|我会比较不同比例债务锁定利率的成本。|We can then decide how much risk we're willing to keep.|之后便能决定保留多少风险。
w3-costs|I'll ask each supplier to include installation in the price.|我会要求各供应商把安装费计入报价。|That should make the offers easier to compare.|这样各份报价就容易比较了。
w3-handover|I've left a list of key contacts on my desk.|我在桌上留了一份重要联系人名单。|You'll also find a copy in our team folder.|团队文件夹里也有一份。
w3-process|There's a short guide on the staff portal.|员工平台上有一份简明指南。|It shows you how to correct a rejected claim.|里面演示了如何修改被退回的报销单。
w3-dispute|Let me give you my direct line before we hang up.|挂断前我给你我的直线号码。|Please quote the invoice number when you call back.|回电时请提供发票号码。
w3-audit-plan|I'll circulate a calendar with the key dates marked.|我会发出标明重要日期的日历。|Please flag any clashes by the end of this week.|本周结束前请告知任何时间冲突。
w3-intro-team|I'd like to meet each of you individually this week.|这周我想分别和各位聊一聊。|I'd love to hear what would make your work easier.|我想听听怎样才能让大家工作更顺利。
l1-order|Less ice, please.|请少放冰。|Could I get the sauce separately?|酱汁可以分开放吗？
l1-shopping|Can I try a smaller size?|能试小一号的吗？|Do I need the receipt for an exchange?|换货需要小票吗？
l1-directions|Which exit takes me to the mall?|去商场走哪个出口？|Is it just past the traffic lights?|过了红绿灯就到了吗？
l1-ride|I'll wait at the pickup point.|我在上车点等。|Could you drop me by the lift lobby?|能让我在电梯厅旁下车吗？
l1-appointments|Is there an earlier slot?|有更早的时段吗？|Please put me on the waiting list.|请把我加进候补名单。
l1-smalltalk|Did you get caught in the rain?|你淋到雨了吗？|Any plans for the long weekend?|长周末有什么安排？
l1-supermarket|Where can I weigh these apples?|这些苹果在哪里称重？|Is this offer still valid today?|今天还有这个优惠吗？
l1-condo|The side gate won't open.|侧门打不开。|Can I book the function room?|可以预订活动室吗？
l1-reactions|That must have been frustrating.|那一定很让人沮丧。|What a lovely surprise!|真是个惊喜！
l1-plans|Does Saturday evening suit you?|周六晚上方便吗？|I'll send you a map pin.|我把定位发给你。
l1-restaurant|Could we have a high chair?|可以给我们一把儿童餐椅吗？|May we split the bill?|可以分开结账吗？
l1-help|Could you watch my bag for a moment?|帮我看一下包好吗？|Thanks for pointing that out.|谢谢你提醒我。
sg-hawker|I'll save a seat while you order.|你去点餐，我来留座。|Where do I return the tray?|餐盘要放回哪里？
sg-clinic|How many patients are ahead of me?|前面还有几位病人？|Will the clinic send me the test results?|诊所会把检查结果发给我吗？
sg-home|The air conditioner is dripping again.|空调又在滴水了。|Can you quote the cost before starting work?|开工前可以先报价吗？
sg-transport|Do I need to change trains at City Hall?|我需要在政府大厦站换乘吗？|The bus stop is across the road.|公交站在马路对面。
sg-services|Can I update my address at this branch?|这家分行能更新住址吗？|Is a digital copy good enough?|电子版可以吗？
sg-neighbours|I think this parcel belongs to you.|我想这个包裹是你的。|Thanks for watering the plants while we were away.|谢谢你在我们外出时帮忙浇花。
l2-pharmacy|Does this come in a smaller pack?|这个有小包装吗？|Could you write the instructions on the label?|您可以把用法写在标签上吗？
l2-delivery|The tracking page says it was delivered yesterday.|物流页面显示昨天已送达。|Could you check the photo taken at the door?|能核实一下门口拍的照片吗？
l2-landlord|I'd like to arrange a viewing after work.|我想下班后看房。|Can we add the furniture list to the agreement?|家具清单能附在合同后吗？
l2-telco|How much data can I use when travelling overseas?|出国时可以用多少流量？|Will my number stay the same if I switch plans?|换套餐后号码不变吗？
l2-haircut|Could you leave a little more length on top?|上面可以留长一点吗？|I'd like to see the back in the mirror.|我想用镜子看看后面。
l2-gym|Are you still using these weights?|这些哑铃你还在用吗？|How do I adjust the height of this seat?|这个座位怎么调高度？
l2-outing|Is the walking trail suitable for a stroller?|这条步道适合推婴儿车吗？|Let's find somewhere shady for a picnic.|找个阴凉的地方野餐吧。
l2-hosting|Please let me know if there's anything you don't eat.|有忌口请告诉我。|There's visitor parking near the security desk.|保安岗亭附近有访客停车位。
l2-airport|Can I take the stroller right up to the gate?|婴儿车能推到登机口吗？|Will our bags go straight through to our final destination?|行李能直挂到目的地吗？
l2-weather-health|The humidity makes it hard to sleep at night.|湿度太高，晚上很难睡。|I'd rather walk after sunset when it's cooler.|我更愿意日落后凉快些再散步。
l2-services|Do I need to book a slot before coming down?|来之前需要预约吗？|Where can I check the status of my application?|在哪里可以查申请进度？
l2-school|Did she manage to finish her lunch today?|她今天把午饭吃完了吗？|Please let us know if she needs extra clothes.|如果她需要备用衣服请告诉我们。
l3-neighbourhood|My favourite spot is a quiet bench by the playground.|我最喜欢游乐场旁的一张安静长椅。|It's where we sit and watch the evening sky change colour.|我们坐在那里看晚霞变色。
l3-weekend|My daughter even tried to help with the washing up.|女儿甚至也想帮忙洗碗。|She ended up with more water on her shirt than in the sink.|结果她衣服上的水比水槽里还多。
l3-complaint|Please give me a reference number for this case.|请给我这次投诉的编号。|That will save me explaining everything again when I call.|这样我再打电话时就不用从头解释了。
l3-doctor|What changes should I look out for over the next few days?|接下来几天要留意哪些变化？|When would you like me to come back for a review?|您希望我什么时候回来复诊？
l3-trip|My daughter has already packed her favourite toy.|女儿已经收好了最爱的玩具。|I think she's more excited than either of us.|我觉得她比我俩都兴奋。
l3-recommend|Try to get there just before the lunch crowd arrives.|尽量在午餐人潮到来前赶到。|You'll have a better chance of getting a seat by the window.|那样更有机会坐到靠窗的位置。
l3-routine|Some nights I only manage a few sentences.|有些晚上我只能练几句。|What matters to me is keeping the habit going.|对我来说重要的是保持习惯。
l3-breakdown|I also keep a spare route in mind.|我也会记住一条备用路线。|It makes the morning commute a little less stressful.|这样早晨通勤就没那么紧张了。
l3-hobby|I've started writing down the recipes that work well.|我开始记下做得成功的菜谱。|One day I'd like to pass them on to my daughter.|将来我想把这些菜谱传给女儿。
l3-news|How about breakfast together next Sunday?|下周日一起吃早餐怎么样？|There's a new bakery near the station we could try.|车站附近有家新面包店可以试试。
f1-time|Let me think that through.|让我仔细想一下。|Give me a moment to check.|给我一点时间核实。
f1-linkers|That brings me to my next point.|接着我要讲下一点。|Finally, let's look at the impact.|最后看看影响。
f1-reasons|Here's a case in point.|这就是一个例子。|That's partly because demand fell.|部分原因是需求下降了。
f1-rephrase|Let me put that more simply.|我换个简单的说法。|What I mean is this.|我的意思是这样。
f1-opinion|I'm leaning towards the first option.|我倾向第一个方案。|I haven't made up my mind yet.|我还没拿定主意。
f1-listening|I can see why that matters.|我明白那为什么重要。|What happened after that?|后来发生了什么？
f2-routine|Whenever I finish a task, I cross it off my list.|每做完一项任务我就把它划掉。|It gives me a small sense of achievement.|这让我有一点成就感。
f2-story|These days I sometimes catch an earlier bus.|如今我有时会搭早一点的公交车。|That leaves me time to pop in and say hello.|这样就能抽空进去打个招呼。
f2-compare|The deciding factor for me is the travel time.|对我来说通勤时间是决定因素。|I'd choose the closer one even if it cost a little more.|即便贵一点我也会选近的。
f2-process|Before I finish, I check the result against the original request.|结束前，我会对照最初的要求核实结果。|If anything is missing, I go back and fix it.|发现遗漏就回头补上。
f2-prep|We could try it for a month and ask everyone how it went.|我们可以试行一个月再征求大家的意见。|That would give us some evidence to base our decision on.|这样决定就有依据了。
f2-plans|My backup plan is to go the following weekend.|我的备用计划是下个周末再去。|I'll confirm everything once I know my work schedule.|工作安排确定后我会确认所有细节。
f2-problem|The same issue came up again a week later.|一周后同样的问题又出现了。|This time we knew exactly what to do.|这次我们很清楚该怎么做。
f3-job|The hardest part is explaining a complex issue in plain English.|最难的是用简单的英语解释复杂问题。|I usually start with the decision we need to make.|我通常先说明需要做的决定。
f3-singapore|She gets to hear several languages on the way to school.|上学路上她就能听到好几种语言。|Sometimes she teaches me a new word at dinner.|有时晚饭时她还会教我一个新词。
f3-project|We now share it with new colleagues on their first day.|现在新同事入职第一天我们就把清单给他们。|It helps them understand how all the pieces fit together.|这能帮助他们了解各环节怎样衔接。
f3-habit|Start with just one task if three feels like too many.|如果三件事太多，就从一件开始。|The important thing is to make the first step easy.|重要的是让第一步容易做到。
f3-english|Tomorrow I'll try using one new expression in a meeting.|明天开会我会试用一个新表达。|Even a short exchange gives me a little more confidence.|哪怕很短的对话也能让我多一点信心。
f3-decision|The move taught me how to start again somewhere unfamiliar.|搬迁教会我怎样在陌生地方重新开始。|It also made me appreciate the support of my family.|也让我更感激家人的支持。
flu-weekly|Each child draws a picture of the walk.|每个孩子都画了一幅散步的画。|The youngest draws a frog on a leaf.|最小的画了一只趴在叶子上的青蛙。|Ruth puts the pictures on the fridge.|露丝把画贴在冰箱上。|By Friday they're already planning their next trip.|到了周五，他们就开始计划下次出游了。
s-finals|{Send} the {last} {draft} by {eight}.|八点前发最后一稿。|Please {shut} the {front} {gate}.|请关上前门。
s-ed|We {checked} and {signed} the form.|我们核对并签了表格。|She {waited} while I {printed} it.|我打印时她在等。
s-s|He {packs} three {bags} of {peaches}.|他装了三袋桃子。|She {checks} the {prices} on the {shelves}.|她查看货架上的价格。
s-clusters|The {first} {draft} {needs} {work}.|初稿需要修改。|The {guests} {packed} their {gifts} in {boxes}.|客人把礼物装进盒子里。
s-ee-i|Please {fill} the {green} {bin}.|请装满绿色的箱子。|The {ship} carries {sheep} to the {city}.|船把羊运到城里。
s-oo-u|The {cook} made {soup} at {noon}.|厨师中午煮了汤。|{Look} at the {blue} {book}.|看那本蓝色的书。
s-ae-e|Put the {black} {bag} on the {bed}.|把黑包放床上。|The {man} in {red} {sat} down.|穿红衣的男子坐下了。
s-l-n|{Nina} {left} a {note} near the {lamp}.|妮娜在灯旁留了张便条。|I {need} a {new} {light} for the {lane}.|小巷需要一盏新灯。
s-l-r|{Laura} turned {right} at the {light}.|劳拉在红绿灯处右转。|{Roll} the {ball} across the {floor}.|让球滚过地板。
s-v-w|The {van} is {waiting} by the {wall}.|货车在墙边等着。|{Vera} {visits} us every {winter}.|维拉每个冬天都来看我们。
s-th|{Those} {three} {brothers} live together.|那三兄弟住在一起。|I {think} {they} left on {Thursday}.|我想他们是周四离开的。
s-word-stress|We need a {record} of this call.|我们需要这次通话的记录。|Please {record} the next meeting.|请录下下次会议。
s-numbers|We sold {fourteen} units, not {forty}.|我们卖了十四件，不是四十件。|The order rose from {eighteen} to {eighty}.|订单从十八增至八十。
s-weak|Can you send it to me by {Friday}?|可以周五前发给我吗？|I ordered the {small} one, not the {large} one.|我点的是小份，不是大份。
s-groups|After the meeting, we can review the figures together.|开完会我们可以一起核对数字。|If the train is late, call me from the platform.|如果火车晚点，在站台上给我打电话。
s-linking|Please {pick it up} on your way home.|回家路上请顺便取一下。|Can you {send us} an {update} this evening?|今晚能给我们发个最新进展吗？
s-intonation|Would you prefer {tea} or {coffee}?|你要茶还是咖啡？|You sent the {revised} version, didn't you?|你发了修改版，对吗？
p-proverbs|Which saying would you use to encourage a friend?|你会用哪句谚语鼓励朋友？|I remember advice better when it tells a story.|有故事的忠告我记得更牢。
p-franklin|Which piece of advice would you follow today?|今天你会采纳哪条建议？|I'd start by making better use of my mornings.|我会从善用早晨开始。
p-confucius|What have you learned from someone younger than you?|你向比你年轻的人学到了什么？|A junior colleague taught me to ask better questions.|一位后辈教会我怎样提出更好的问题。
p-laozi|Which small step could you take today?|今天你可以迈出哪一小步？|I can start by listening before I speak.|我可以从先听再说开始。
p-emerson-thoreau|What would a simpler life look like to you?|对你而言更简单的生活是什么样？|I'd leave one evening a week completely free.|我会每周留出一个完全空闲的晚上。
p-shakespeare-lines|Which line would sound different if you whispered it?|哪句轻声说出来感觉会不同？|A short pause can change the mood of a speech.|短暂停顿能改变讲话的气氛。
p-wind|How can you tell the wind is blowing?|怎样知道风在吹？|I can see the leaves trembling outside my window.|我能看到窗外树叶在颤动。
p-stevenson|Imagine waking up to a bird at your window.|想象清晨被窗边的小鸟唤醒。|What would you say to your little visitor?|你会对这位小访客说什么？
p-dust|What changed the speaker's mood that day?|那天什么改变了说话者的心情？|Sometimes a tiny surprise can rescue a difficult morning.|有时小小的惊喜就能挽救一个糟糕的早晨。
p-gold|Why does the first light of morning feel so precious?|为什么清晨的第一缕光让人觉得珍贵？|By the time I reach for my camera, the colour has changed.|等我拿起相机，颜色已经变了。
p-heart|What small act of kindness comes to mind?|你想到哪件小小的善举？|Someone once walked me home in the rain.|曾有人冒雨陪我走回家。|I still remember how much that meant to me.|我至今记得那对我有多重要。
p-eagle|Picture the sea far below the cliff.|想象悬崖下方遥远的海面。|The bird seems perfectly still at first.|起初那只鸟似乎纹丝不动。|Then it dives towards the water.|接着它俯冲向水面。|Try a faster rhythm to capture that sudden movement.|试着加快节奏，表现突然的动作。
p-daffodils|Can you picture the flowers beside the lake?|你能想象湖边的花吗？|Imagine a breeze moving through the stems.|想象微风吹过花茎。|The whole hillside seems to move in waves.|整座山坡仿佛波浪般起伏。|Which part of the scene stays with you?|哪个画面让你久久难忘？
kids-morning|Which socks shall we put on today?|今天穿哪双袜子呀？|Let's do up the last button together.|我们一起扣好最后一颗扣子。
kids-meals|Would you like another spoonful of rice?|还想再吃一勺饭吗？|Let's wipe your little hands.|我们来擦擦小手。
kids-bedtime|Shall we tuck your bear in too?|也给小熊盖好被子吗？|I'll stay here while you fall asleep.|我会在这里陪你入睡。
kids-play|Can you stack one more block?|还能再搭一块积木吗？|You worked that out all by yourself!|你自己想出来啦！
kids-feelings|It's okay to feel upset.|难过也没关系。|Would a cuddle help you feel better?|抱一抱会好一点吗？
kids-out|Hold my hand while we cross.|过马路时牵着我的手。|Can you find our red stroller?|你能找到我们的红色婴儿车吗？
kids-reading|What do you think happens next?|你猜接下来会发生什么？|Let's turn the page and find out.|我们翻页看看吧。
kids-themes|Can you find something round and yellow?|你能找个又圆又黄的东西吗？|Let's count the wheels on that bus.|我们数数那辆公交车的轮子。
kids-teacher|Has she started joining in at story time?|她开始参加讲故事活动了吗？|Which songs does she enjoy singing with the class?|她喜欢跟全班一起唱哪些歌？
kids-rhymes|Can you tap along with the ticking clock?|能跟着时钟的滴答声打拍子吗？
`;

const additions = new Map(material.trim().split("\n").map(line=>{
  const [id, ...pairs] = line.split("|");
  const extra: string[] = [];
  for (let i=0; i<pairs.length; i+=2) extra.push(pairs[i]+" | "+pairs[i+1]);
  return [id, extra] as const;
}));

export function extendText<T extends {id:string; lines:string; credit?:string}>(text:T): T {
  const extra = additions.get(text.id);
  if (!extra) return text;
  const source = text.id.startsWith("p-") || text.id === "kids-rhymes";
  const rows = source ? extra.map(l=>l.replace(" | "," | 延伸练习 · ")) : extra;
  return {...text, lines:[text.lines,...rows].join("\n"),
    credit:source ? [text.credit,"最后 "+rows.length+" 句为原创延伸练习。"].filter(Boolean).join(" ") : text.credit};
}
