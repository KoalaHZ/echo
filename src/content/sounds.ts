import type { ContentText } from "./types";

/**
 * Pronunciation, in order of how much each point affects being understood (functional load):
 * final consonants and endings first, then vowel length, l/n/r, v/w, th; then word and
 * sentence stress; then thought groups, linking and intonation.
 * Here {braces} mark the words with the target sound, not chunks.
 */
export const SOUNDS: ContentText[] = [
  {
    id: "s-finals",
    title: "1 词尾辅音不吞 · Final consonants",
    stage: 1,
    focus: "中文音节以元音结尾，所以常把 need、check、last 的尾音吞掉或加个「呃」。尾音要轻轻收住，不加元音。",
    lines: `I {need} to {check} the {last} {report}. | 我需要检查一下最后那份报告。
{Keep} the {receipt} in the {box}. | 把收据放在盒子里。
{Let's} {meet} at the {back} {gate}. | 我们在后门见。
It's a {big} {project} with a {tight} {budget}. | 这是个预算很紧的大项目。
I {left} my {laptop} at {work}. | 我把笔记本电脑落在公司了。
{Stop} at the {next} {stop}, {please}. | 请在下一站停。
We {need} a {quick} {answer}. | 我们需要一个快速的答复。
{Good} {night}, {sleep} {tight}. | 晚安，睡个好觉。`,
  },
  {
    id: "s-ed",
    title: "2 过去式 -ed 三种读法 · -ed endings",
    stage: 1,
    focus: "清辅音后读 /t/（checked），浊音后读 /d/（called），t/d 后读 /ɪd/（waited）。不要每个都读成「伊德」。",
    lines: `I {checked} the numbers and {fixed} the mistake. | 我核对了数字，改正了错误。
She {asked} me and I {helped} her. | 她问了我，我帮了她。
We {called} the bank and {explained} the problem. | 我们给银行打了电话，说明了问题。
They {moved} to a new flat and {loved} it. | 他们搬了新家，很喜欢。
I {waited} an hour and {started} to worry. | 我等了一个小时，开始担心了。
The invoice was {updated} and {posted} yesterday. | 发票昨天更新并入账了。
We {finished}, {reviewed} and {submitted} the report. | 我们完成、审阅并提交了报告。
I {used} to live near the airport. | 我以前住在机场附近。`,
  },
  {
    id: "s-s",
    title: "3 -s 结尾 · -s endings",
    stage: 1,
    focus: "清辅音后读 /s/（works），浊音和元音后读 /z/（needs），s/sh/ch 后读 /ɪz/（prices）。第三人称 -s 一定要读出来。",
    lines: `She {works} in finance and {likes} her job. | 她在财务部工作，喜欢她的工作。
He {needs} more time and {plans} to finish on Monday. | 他需要更多时间，打算周一完成。
The {prices} of {houses} keep going up. | 房价一直在涨。
It {costs} five {dollars}. | 这个五块钱。
My {friend's} {kids} love {books}. | 我朋友的孩子喜欢书。
The {boxes} are in the {offices} upstairs. | 箱子在楼上的办公室里。
Our {sales} {grew} in {three} {months}. | 我们的销售在三个月里增长了。
She {watches} the {news} and {reads} the {papers}. | 她看新闻，读报纸。`,
  },
  {
    id: "s-clusters",
    title: "4 辅音连缀 · Consonant clusters",
    stage: 1,
    focus: "str、sts、xt 这些连在一起的辅音中间不要加元音：street 不是「斯吹特」。",
    lines: `The {street} is {quite} {crowded}. | 街上挺拥挤的。
The {next} {steps} are {clear}. | 下一步很清楚。
We {spent} {six} {months} on the {project}. | 我们在这个项目上花了六个月。
I {asked} for the {facts} {first}. | 我先问了事实情况。
{Please} {list} the {tasks} and {costs}. | 请把任务和成本列出来。
She {splits} the {bills} {fairly}. | 她公平地分摊账单。
The {texts} {arrived} {last} {night}. | 短信是昨晚到的。
{Stress} is {strongest} at {month-end}. | 月底压力最大。`,
  },
  {
    id: "s-ee-i",
    title: "5 长短元音 /iː/ 和 /ɪ/ · sheep / ship",
    stage: 1,
    focus: "/iː/ 嘴角向两边拉、拉长（seat）；/ɪ/ 短而放松（sit）。这对音分不清最容易造成误会。",
    lines: `{Seat}, {sit}. {Leave}, {live}. {Feel}, {fill}. | 座位，坐。离开，居住。感觉，填。
Please {leave} the {key} with {Steve}. | 请把钥匙交给史蒂夫。
This {will} be {quick}, I {think}. | 我想这会很快。
{Is} this {seat} {free}? | 这个座位有人吗？
I {need} to {fill} in this {sheet}. | 我需要填这张表。
We {meet} every {week} at {six}. | 我们每周六点见面。
{Did} you {eat} yet? | 你吃了吗？
The {beach} {is} {big} and {clean}. | 海滩又大又干净。`,
  },
  {
    id: "s-oo-u",
    title: "6 长短元音 /uː/ 和 /ʊ/ · food / good",
    stage: 1,
    focus: "/uː/ 嘴唇圆而突出、拉长（food）；/ʊ/ 短、嘴唇放松（good）。",
    lines: `{Food}, {good}. {Pool}, {pull}. {Fool}, {full}. | 食物，好。泳池，拉。傻瓜，满。
The {food} here {is} really {good}. | 这里的东西很好吃。
{Could} you {move} the {books}? | 你能把书挪一下吗？
I {took} the {school} bus. | 我坐了校车。
The {room} {is} {full}. | 房间满了。
Let's {look} at the {new} {rules}. | 我们看看新规定。
You {should} {choose} the {blue} one. | 你应该选蓝色那个。
It {would} be {too} late by {noon}. | 到中午就太晚了。`,
  },
  {
    id: "s-ae-e",
    title: "7 /æ/ 和 /e/ · bad / bed",
    stage: 1,
    focus: "/æ/ 嘴张大、下巴往下（bad）；/e/ 嘴张得小（bed）。",
    lines: `{Bad}, {bed}. {Man}, {men}. {Sad}, {said}. | 坏，床。男人，男人们。难过，说。
The {bank} {sent} a {letter}. | 银行寄来一封信。
{Can} you {help} me {pack} the {bag}? | 你能帮我收拾包吗？
That {man} {said} {yes}. | 那个人说可以。
I {had} a {bad} {headache}. | 我头疼得厉害。
{Ten} {apples} and a {black} {pen}. | 十个苹果和一支黑色的笔。
Our {plan} is to {spend} {less}. | 我们的计划是少花钱。
The {cash} is {left} on the {desk}. | 现金放在桌上。`,
  },
  {
    id: "s-l-n",
    title: "8 l 和 n · light / night",
    stage: 1,
    focus: "n 气流从鼻子出（捏住鼻子发不出）；l 舌尖顶上齿龈，气从舌头两侧出。南方口音最容易混。",
    lines: `{Light}, {night}. {Line}, {nine}. {Lot}, {not}. | 光，夜晚。线，九。很多，不。
{Nine} {lines} are {not} {long}. | 九行不长。
I'll {call} you {later} {tonight}. | 我今晚晚些时候给你打电话。
{Lunch} {is} at {noon}. | 午饭在中午。
{Linda} {knows} a {lot} about {numbers}. | 琳达很懂数字。
The {loan} {is} {now} {lower}. | 贷款现在低一些了。
{Let} me {know} if you {need} help. | 需要帮忙就告诉我。
{Nobody} {likes} {long} {meetings}. | 没有人喜欢长会。`,
  },
  {
    id: "s-l-r",
    title: "9 l 和 r，词尾 l · light / right, feel",
    stage: 1,
    focus: "r 舌尖不碰任何地方、嘴唇略圆；l 舌尖碰上齿龈。词尾的 l（feel、will）舌尖也要抬起来碰一下。",
    lines: `{Light}, {right}. {Lead}, {read}. {Glass}, {grass}. | 光，对。带领，读。玻璃，草。
The {rent} {is} {really} {low}. | 租金真的很低。
Please {read} the {letter} {carefully}. | 请仔细读这封信。
I {will} {fill} in the {whole} {file}. | 我会把整份文件填好。
{Correct} the {list} {before} you {leave}. | 走之前把清单改好。
I {feel} {well} {today}. | 我今天感觉很好。
The {roll} {call} {starts} at {eleven}. | 点名十一点开始。
{Really}, the {real} {value} {is} {low}. | 说真的，实际价值很低。`,
  },
  {
    id: "s-v-w",
    title: "10 v 和 w · very / well",
    stage: 1,
    focus: "v 上齿轻咬下唇、振动；w 嘴唇圆起来、牙齿不碰嘴唇。",
    lines: `{Vest}, {west}. {Vine}, {wine}. {Veil}, {whale}. | 背心，西。藤，酒。面纱，鲸。
We {value} your {work}. | 我们重视你的工作。
The {view} from the {window} {is} {wonderful}. | 窗外的景色很美。
{Victor} {will} {wait} by the {van}. | 维克多会在面包车旁等。
I {want} a {video} call this {evening}. | 我今晚想视频通话。
It was a {very} {wet} {weekend}. | 那是一个很潮湿的周末。
{Everyone} {was} {involved}. | 每个人都参与了。
{We'll} {review} it {when} {we} {visit}. | 我们来访时会审阅。`,
  },
  {
    id: "s-th",
    title: "11 th 的两个音 · think / this",
    stage: 1,
    focus: "舌尖轻放在上下齿之间送气：/θ/ 不振动（think），/ð/ 振动（this）。不要读成 s、z 或 d。",
    lines: `{Think}, {sink}. {Thank}, {tank}. {They}, {day}. | 想，沉。谢，罐。他们，天。
{Thank} you for your {thoughtful} reply. | 谢谢你周到的回复。
I {think} it's the {third} {Thursday}. | 我想是第三个星期四。
{This} {is} {the} {other} one. | 这是另一个。
My {mother} and {father} live {there}. | 我父母住在那里。
{Three} {thousand} {three} hundred. | 三千三百。
{Both} of {them} {thought} so. | 他们俩都这么想。
It's {worth} {thinking} about {that}. | 那值得考虑。`,
  },
  {
    id: "s-word-stress",
    title: "12 单词重音 · Word stress",
    stage: 2,
    focus: "重音位置错了，母语者常听不懂。重点：e·CO·no·my, e·co·NO·mic, a·NA·ly·sis, AN·a·lyse, COM·pa·ny, COM·for·ta·ble, CA·te·go·ry, per·CEN·tage。",
    lines: `The {economy} is recovering, but {economic} growth is slow. | 经济在复苏，但经济增长缓慢。
Our {analysis} shows a {significant} increase. | 我们的分析显示有显著增长。
We need to {analyse} the data {carefully}. | 我们需要仔细分析数据。
The {company} is {developing} a new {product}. | 公司正在开发新产品。
Please {photograph} the receipt for the {record}. | 请把收据拍照留底。
The {percentage} is higher in this {category}. | 这一类的比例更高。
Is the hotel room {comfortable}? | 酒店房间舒服吗？
The {present} {situation} is quite {difficult}. | 目前的情况相当困难。`,
  },
  {
    id: "s-numbers",
    title: "13 十几和几十 · thirteen / thirty",
    stage: 2,
    focus: "十几重音在后：thir·TEEN；几十重音在前：THIR·ty。说钱和日期时最容易出错。",
    lines: `{Thirteen}, {thirty}. {Fourteen}, {forty}. {Fifteen}, {fifty}. | 十三，三十。十四，四十。十五，五十。
The meeting is on the {thirteenth}, not the {thirtieth}. | 会议在十三号，不是三十号。
It costs {fifteen} dollars, not {fifty}. | 它十五块，不是五十块。
We need {eighteen} copies, not {eighty}. | 我们需要十八份，不是八十份。
The flight leaves at two {forty} from gate {fourteen}. | 航班两点四十从十四号登机口起飞。
The total is {seventeen} thousand. | 总数是一万七千。
I said {thirteen}, one three. | 我说的是十三，一三。
Room {sixteen} is on the {sixth} floor. | 十六号房间在六楼。`,
  },
  {
    id: "s-weak",
    title: "14 句子重音和弱读 · Stress and weak forms",
    stage: 2,
    focus: "实词（名词、动词、形容词）读重读慢，虚词（a, to, of, can, and）读轻读快。高亮的是重读词。can 弱读 /kən/，can't 重读。",
    lines: `I can {come}, but I {can't} {stay} {long}. | 我能来，但不能待太久。
{What} do you {want} to {do}? | 你想做什么？
I'm going to {call} him at {four}. | 我四点会给他打电话。
A {cup} of {tea} and a {piece} of {cake}. | 一杯茶和一块蛋糕。
We were {waiting} for an {hour}. | 我们等了一个小时。
{Where} are you {from}? | 你是哪里人？
{Who} was she {talking} {to}? | 她在和谁说话？
It's {one} of the {best} in the {world}. | 它是世界上最好的之一。`,
  },
  {
    id: "s-groups",
    title: "15 意群和停顿 · Thought groups",
    stage: 3,
    focus: "长句按意思切成几块，块内连贯、块间稍停。逗号处停一下，每块的最后一个实词最重。",
    lines: `Revenue for the year, {excluding the new stores}, was slightly lower than expected. | 不计新店，全年收入略低于预期。
If the bank agrees, we'll sign the loan next week and draw down in March. | 如果银行同意，我们下周签贷款，三月提款。
The auditors, {who arrived on Monday}, have asked for the lease agreements. | 周一到的审计师要了租赁合同。
In the first half, our costs went up, but our sales went up faster. | 上半年我们的成本上升了，但销售涨得更快。
Before we decide, let's look at the numbers, the risks and the timeline. | 决定之前，我们看看数字、风险和时间表。
As you can see from this table, most of the growth came from Singapore. | 从这张表可以看出，大部分增长来自新加坡。
When I first moved here, I didn't know anyone, but now I have good friends. | 我刚搬来时谁都不认识，现在有了好朋友。
Thank you all for coming, and please help yourselves to coffee. | 谢谢大家来，请自便喝咖啡。`,
  },
  {
    id: "s-linking",
    title: "16 连读 · Linking",
    stage: 3,
    focus: "辅音结尾 + 元音开头要连起来：pick‿it‿up。did you 连成 /dɪdʒu/，would you 连成 /wʊdʒu/。打开「朗读标记」能看到 ‿。",
    lines: `{Pick it up} and {put it away}. | 把它捡起来收好。
{Turn it off} and {lock up}. | 关掉它，锁好门。
{Did you} finish? {Would you} like some help? | 你做完了吗？要帮忙吗？
{Not at all}. {What about} you? | 一点也不。你呢？
{Next time}, {just tell} me. | 下次直接告诉我。
{Hold on}, {I'll be back in an hour}. | 等一下，我一个小时后回来。
{Is it all in order}? | 一切都没问题吗？
{Check it out in a} minute. | 一会儿看看。`,
  },
  {
    id: "s-intonation",
    title: "17 语调 · Intonation",
    stage: 3,
    focus: "陈述句和特殊疑问句降调 ↘；一般疑问句升调 ↗；列举前面升、最后一个降；选择疑问句先升后降。中文里的箭头就是语调方向。",
    lines: `Where do you work? | 你在哪里工作？（↘）
Are you free on Friday? | 你周五有空吗？（↗）
We need eggs, milk, bread and rice. | 我们需要鸡蛋、牛奶、面包和米。（↗ ↗ ↗ ↘）
Would you like tea or coffee? | 你想喝茶还是咖啡？（↗ ↘）
It's really hot today, isn't it? | 今天真热，是吧？（↘ ↘，表示同意）
Could you send it again? | 你能再发一次吗？（↗，礼貌）
Really? That's amazing! | 真的吗？太棒了！（↗ ↘）
I'd love to, but I'm busy tonight. | 我很想去，但今晚很忙。（↗ ↘）`,
  },
];
