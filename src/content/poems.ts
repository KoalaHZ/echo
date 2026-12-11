import type { ContentText } from "./types";

/**
 * Poems and wise sayings: all public domain (first published before 1929) or traditional
 * proverbs. Translations into Chinese are our own. Rhythm and rhyme make them ideal for
 * practising stress, pauses and intonation; short sayings are easy to memorise and use.
 */
export const POEMS: ContentText[] = [
  // ---- Stage 1: sayings ----
  {
    id: "p-proverbs",
    title: "英语谚语 · Proverbs",
    stage: 1,
    focus: "谚语节奏感强，适合练重音：重读词像鼓点一样均匀。",
    credit: "传统英语谚语",
    lines: `Practice makes perfect. | 熟能生巧。
Actions speak louder than words. | 行动胜于言语。
Rome wasn't built in a day. | 罗马不是一天建成的。
Where there's a will, there's a way. | 有志者事竟成。
Slow and steady wins the race. | 稳扎稳打才能赢。
Better late than never. | 迟做总比不做好。
Every cloud has a silver lining. | 黑暗中总有一线光明。
You never know until you try. | 不试试怎么知道。`,
  },
  {
    id: "p-franklin",
    title: "富兰克林格言 · Benjamin Franklin",
    stage: 1,
    focus: "短而有力，句末降调，像在下结论。",
    credit: "Benjamin Franklin, Poor Richard's Almanack (1733–1758)",
    lines: `Well done is better than well said. | 说得好不如做得好。
Lost time is never found again. | 失去的时间再也找不回来。
Little strokes fell great oaks. | 小斧头也能砍倒大橡树。
Diligence is the mother of good luck. | 勤奋是好运之母。
Haste makes waste. | 欲速则不达。
A word to the wise is enough. | 聪明人一点就通。
Early to bed and early to rise, makes a man healthy, wealthy, and wise. | 早睡早起，使人健康、富有又聪明。
Have you somewhat to do tomorrow? Do it today. | 明天有事要做吗？今天就做。`,
  },
  {
    id: "p-confucius",
    title: "论语 · The Analects",
    stage: 1,
    focus: "熟悉的意思，换成英语说。19 世纪的英译用词稍古，但节奏很好。",
    credit: "Confucius, The Analects, tr. James Legge (1861)",
    lines: `Is it not pleasant to learn with a constant perseverance and application? | 学而时习之，不亦说乎？
Is it not delightful to have friends coming from distant quarters? | 有朋自远方来，不亦乐乎？
Learning without thought is labour lost; thought without learning is perilous. | 学而不思则罔，思而不学则殆。
When I walk along with two others, they may serve me as my teachers. | 三人行，必有我师焉。
What you do not want done to yourself, do not do to others. | 己所不欲，勿施于人。
When we see men of worth, we should think of equalling them. | 见贤思齐焉。
If a man keeps cherishing his old knowledge, so as continually to be acquiring new, he may be a teacher of others. | 温故而知新，可以为师矣。
When you know a thing, to hold that you know it; and when you do not know a thing, to allow that you do not know it; this is knowledge. | 知之为知之，不知为不知，是知也。`,
  },
  {
    id: "p-laozi",
    title: "道德经 · Tao Te Ching",
    stage: 1,
    focus: "对仗句：前后两半节奏一样，前半句升、后半句降。",
    credit: "Laozi, Tao Te Ching, tr. James Legge (1891), chapters 33 and 64",
    lines: `He who knows other men is discerning; | 知人者智，
he who knows himself is intelligent. | 自知者明。
He who overcomes others is strong; | 胜人者有力，
he who overcomes himself is mighty. | 自胜者强。
He who is satisfied with his lot is rich. | 知足者富。
The tree which fills the arms grew from the tiniest sprout; | 合抱之木，生于毫末；
the tower of nine storeys rose from a small heap of earth; | 九层之台，起于累土；
the journey of a thousand li commenced with a single step. | 千里之行，始于足下。`,
  },
  {
    id: "p-emerson-thoreau",
    title: "爱默生与梭罗 · Emerson and Thoreau",
    stage: 1,
    focus: "关于独立和简单生活的名句，读出坚定的语气。",
    credit: "R. W. Emerson, Self-Reliance (1841), Circles (1841), Friendship (1841); H. D. Thoreau, Walden (1854)",
    lines: `Trust thyself: every heart vibrates to that iron string. | 相信你自己：每颗心都随着那根铁弦振动。
Nothing can bring you peace but yourself. | 除了你自己，没有什么能给你带来平静。
Nothing great was ever achieved without enthusiasm. | 没有热情，成就不了任何伟大的事。
The only way to have a friend is to be one. | 想要有朋友，唯一的办法是做别人的朋友。
Our life is frittered away by detail. | 我们的生活被琐事消耗殆尽。
Simplify, simplify. | 简化，再简化。
I went to the woods because I wished to live deliberately, | 我到林中去，因为我希望从容地生活，
to front only the essential facts of life, and see if I could not learn what it had to teach. | 只面对生活的基本事实，看看能否学到生活要教给我的东西。`,
  },
  {
    id: "p-shakespeare-lines",
    title: "莎士比亚名句 · Shakespeare",
    stage: 1,
    focus: "莎士比亚的台词是抑扬格：轻—重—轻—重，跟着这个节拍读。",
    credit: "William Shakespeare: Hamlet, The Merchant of Venice, Henry IV Part 1, Macbeth",
    lines: `To be, or not to be: that is the question. | 生存还是毁灭，这是个问题。
This above all: to thine own self be true. | 最重要的是：对你自己真诚。
We know what we are, but know not what we may be. | 我们知道自己是什么，却不知道自己可能成为什么。
Brevity is the soul of wit. | 简洁是智慧的灵魂。
All that glisters is not gold. | 闪光的未必都是金子。
The better part of valour is discretion. | 勇敢的精髓在于谨慎。
What's done is done. | 事已至此，无法挽回。
There is nothing either good or bad, but thinking makes it so. | 世事本无好坏，全凭想法而定。`,
  },
  // ---- Stage 2: short poems ----
  {
    id: "p-wind",
    title: "谁见过风 · Who Has Seen the Wind?",
    stage: 2,
    focus: "问句升调，回答降调。两段结构一样，第二段换了顺序。",
    credit: "Christina Rossetti, Sing-Song (1872)",
    lines: `Who has seen the wind? | 谁见过风？
Neither I nor you: | 我没有，你也没有；
But when the leaves hang trembling, | 但当树叶垂着颤动，
The wind is passing through. | 那是风正在穿过。
Who has seen the wind? | 谁见过风？
Neither you nor I: | 你没有，我也没有；
But when the trees bow down their heads, | 但当树木低下头，
The wind is passing by. | 那是风正在经过。`,
  },
  {
    id: "p-stevenson",
    title: "雨 · 起床 · Rain and Time to Rise",
    stage: 2,
    focus: "童诗节奏简单，四拍一行，适合练轻重交替。",
    credit: "Robert Louis Stevenson, A Child's Garden of Verses (1885)",
    lines: `The rain is raining all around, | 雨在四处下着，
It falls on field and tree, | 落在田野和树上，
It rains on the umbrellas here, | 落在这里的雨伞上，
And on the ships at sea. | 也落在海上的船上。
A birdie with a yellow bill | 一只黄嘴的小鸟
Hopped upon the window sill, | 跳上了窗台，
Cocked his shining eye and said: | 歪着亮晶晶的眼睛说：
"Ain't you 'shamed, you sleepy-head?" | 「你不害臊吗，小懒虫？」`,
  },
  {
    id: "p-dust",
    title: "雪尘 · Dust of Snow",
    stage: 2,
    focus: "整首诗只有一句话，注意意群：前四行一口气，后四行一口气。",
    credit: "Robert Frost, New Hampshire (1923)",
    lines: `The way a crow | 一只乌鸦
Shook down on me | 从铁杉树上
The dust of snow | 向我抖落
From a hemlock tree | 一阵雪尘，
Has given my heart | 让我的心
A change of mood | 换了心情，
And saved some part | 挽回了
Of a day I had rued. | 原本懊悔的一天的一部分。`,
  },
  {
    id: "p-gold",
    title: "美好难留 · Nothing Gold Can Stay",
    stage: 2,
    focus: "每行三个重音，节奏紧凑。最后一行放慢、降调。",
    credit: "Robert Frost, New Hampshire (1923)",
    lines: `Nature's first green is gold, | 自然的第一抹绿是金色，
Her hardest hue to hold. | 也是她最难留住的颜色。
Her early leaf's a flower; | 她的早叶是一朵花；
But only so an hour. | 但只能保持一小时。
Then leaf subsides to leaf. | 然后叶子归于叶子。
So Eden sank to grief, | 伊甸园就这样沉入悲伤，
So dawn goes down to day. | 黎明就这样落入白昼。
Nothing gold can stay. | 美好的东西都留不住。`,
  },
  {
    id: "p-hope",
    title: "希望是长着羽毛的 · Hope",
    stage: 2,
    focus: "读出温暖、坚定的语气。注意 thing、the、that 的 th。",
    credit: "Emily Dickinson, Poems: Second Series (1891)",
    lines: `Hope is the thing with feathers | 希望是长着羽毛的东西，
That perches in the soul, | 栖息在灵魂里，
And sings the tune without the words, | 唱着没有歌词的曲子，
And never stops at all, | 从不停歇。
And sweetest in the gale is heard; | 在狂风中听来最甜美；
And sore must be the storm | 要多猛烈的风暴
That could abash the little bird | 才能让这只小鸟难堪，
That kept so many warm. | 它曾温暖了那么多人。
I've heard it in the chillest land, | 我在最寒冷的土地上听过它，
And on the strangest sea; | 在最陌生的海上听过它；
Yet, never, in extremity, | 然而，即使在绝境中，
It asked a crumb of me. | 它也从未向我要过一点面包屑。`,
  },
  {
    id: "p-heart",
    title: "如果我能 · If I Can Stop One Heart",
    stage: 2,
    focus: "If 从句升调，主句降调。",
    credit: "Emily Dickinson, Poems (1890)",
    lines: `If I can stop one heart from breaking, | 如果我能让一颗心免于破碎，
I shall not live in vain; | 我就没有白活；
If I can ease one life the aching, | 如果我能减轻一个生命的痛苦，
Or cool one pain, | 或平息一种痛，
Or help one fainting robin | 或帮一只昏厥的知更鸟
Unto his nest again, | 重新回到它的巢里，
I shall not live in vain. | 我就没有白活。`,
  },
  {
    id: "p-eagle",
    title: "鹰 · The Eagle",
    stage: 2,
    focus: "每行四个重音，句末押韵：hands / lands / stands。",
    credit: "Alfred, Lord Tennyson (1851)",
    lines: `He clasps the crag with crooked hands; | 他用弯曲的爪抓住峭壁；
Close to the sun in lonely lands, | 在孤寂之地，贴近太阳，
Ringed with the azure world, he stands. | 被蔚蓝的世界环绕，他屹立着。
The wrinkled sea beneath him crawls; | 皱起的大海在他脚下爬行；
He watches from his mountain walls, | 他从山崖之上俯瞰，
And like a thunderbolt he falls. | 然后像一道霹雳俯冲而下。`,
  },
  {
    id: "p-daffodils",
    title: "水仙 · I Wandered Lonely as a Cloud",
    stage: 2,
    focus: "轻重交替的抑扬格，读得像在散步。",
    credit: "William Wordsworth (1807)",
    lines: `I wandered lonely as a cloud | 我像一朵云孤独地漫游，
That floats on high o'er vales and hills, | 高高飘过山谷和丘陵，
When all at once I saw a crowd, | 忽然间我看见一群，
A host, of golden daffodils; | 一大片金色的水仙花；
Beside the lake, beneath the trees, | 在湖边，在树下，
Fluttering and dancing in the breeze. | 在微风中摇曳起舞。`,
  },
  {
    id: "p-arrow",
    title: "箭与歌 · The Arrow and the Song",
    stage: 2,
    focus: "最后一段放慢，读出发现的惊喜。",
    credit: "Henry Wadsworth Longfellow (1845)",
    lines: `I shot an arrow into the air, | 我向空中射出一支箭，
It fell to earth, I knew not where; | 它落到地上，我不知落在何处；
For, so swiftly it flew, the sight | 因为它飞得太快，目光
Could not follow it in its flight. | 追不上它的飞行。
I breathed a song into the air, | 我向空中轻轻唱出一首歌，
It fell to earth, I knew not where; | 它落到地上，我不知落在何处；
For who has sight so keen and strong, | 因为谁的目光那么敏锐有力，
That it can follow the flight of song? | 能追随歌声的飞行？
Long, long afterward, in an oak | 很久很久以后，在一棵橡树上
I found the arrow, still unbroke; | 我找到了那支箭，依然完好；
And the song, from beginning to end, | 而那首歌，从头到尾，
I found again in the heart of a friend. | 我在一位朋友的心中又找到了。`,
  },
  // ---- Stage 3: longer poems ----
  {
    id: "p-woods",
    title: "雪夜林边 · Stopping by Woods on a Snowy Evening",
    stage: 3,
    focus: "安静、缓慢的语气。最后两行重复，第二遍更慢、更轻。",
    credit: "Robert Frost, New Hampshire (1923)",
    lines: `Whose woods these are I think I know. | 这是谁的树林，我想我知道。
His house is in the village though; | 不过他的房子在村子里；
He will not see me stopping here | 他不会看到我停在这里
To watch his woods fill up with snow. | 看他的树林被雪填满。
My little horse must think it queer | 我的小马一定觉得奇怪，
To stop without a farmhouse near | 附近没有农舍却停下来，
Between the woods and frozen lake | 在树林和结冰的湖之间，
The darkest evening of the year. | 在一年中最黑暗的夜晚。
He gives his harness bells a shake | 他摇了摇身上的铃铛，
To ask if there is some mistake. | 问是不是哪里弄错了。
The only other sound's the sweep | 此外唯一的声音
Of easy wind and downy flake. | 是轻风和柔软雪花的拂过。
The woods are lovely, dark and deep, | 树林美丽、幽暗而深邃，
But I have promises to keep, | 但我还有诺言要履行，
And miles to go before I sleep, | 睡前还有很长的路要走，
And miles to go before I sleep. | 睡前还有很长的路要走。`,
  },
  {
    id: "p-road",
    title: "未选择的路 · The Road Not Taken",
    stage: 3,
    focus: "讲故事的语气，最后一段放慢。and I— 后面有停顿。",
    credit: "Robert Frost, Mountain Interval (1916)",
    lines: `Two roads diverged in a yellow wood, | 黄色的树林里分出两条路，
And sorry I could not travel both | 可惜我不能同时走两条，
And be one traveler, long I stood | 我一个人，久久站立，
And looked down one as far as I could | 沿着一条路极目望去，
To where it bent in the undergrowth; | 直到它在灌木丛中转弯；
Then took the other, as just as fair, | 然后选了另一条，同样美好，
And having perhaps the better claim, | 也许更有理由，
Because it was grassy and wanted wear; | 因为它长满青草，少有人走；
Though as for that the passing there | 虽然说到这一点，那里的行人
Had worn them really about the same, | 其实把两条路踏得差不多，
And both that morning equally lay | 那天早上两条路一样
In leaves no step had trodden black. | 铺满了没被踩黑的落叶。
Oh, I kept the first for another day! | 啊，我把第一条留给改天！
Yet knowing how way leads on to way, | 但我知道路连着路，
I doubted if I should ever come back. | 我怀疑自己是否还会回来。
I shall be telling this with a sigh | 我将会叹着气讲起这件事，
Somewhere ages and ages hence: | 在很多很多年以后：
Two roads diverged in a wood, and I | 树林里分出两条路，而我
I took the one less traveled by, | 我选了人迹更少的那条，
And that has made all the difference. | 这让一切都变得不同。`,
  },
  {
    id: "p-leisure",
    title: "闲暇 · Leisure",
    stage: 3,
    focus: "No time to… 反复出现，每次重音落在后面的动词上。",
    credit: "W. H. Davies, Songs of Joy and Others (1911)",
    lines: `What is this life if, full of care, | 如果生活充满忧虑，
We have no time to stand and stare. | 我们没有时间驻足凝望，那算什么生活。
No time to stand beneath the boughs | 没有时间站在树枝下
And stare as long as sheep or cows. | 像牛羊一样久久凝望。
No time to see, when woods we pass, | 没有时间在走过树林时看看
Where squirrels hide their nuts in grass. | 松鼠把坚果藏在草里的哪里。
No time to see, in broad daylight, | 没有时间在大白天看看
Streams full of stars, like skies at night. | 溪流满是星光，像夜空一样。
No time to turn at Beauty's glance, | 没有时间回应美的一瞥，
And watch her feet, how they can dance. | 看她的脚怎样起舞。
No time to wait till her mouth can | 没有时间等她的嘴
Enrich that smile her eyes began. | 让她眼中开始的笑容更加动人。
A poor life this if, full of care, | 如果充满忧虑，这生活多么可怜，
We have no time to stand and stare. | 我们没有时间驻足凝望。`,
  },
  {
    id: "p-sonnet18",
    title: "十四行诗第 18 首 · Sonnet 18",
    stage: 3,
    focus: "古英语 thee / thou / thy 照读。每行五个重音，句末押韵。",
    credit: "William Shakespeare, Sonnets (1609)",
    lines: `Shall I compare thee to a summer's day? | 我能否把你比作夏日？
Thou art more lovely and more temperate: | 你比夏日更可爱、更温和：
Rough winds do shake the darling buds of May, | 狂风会摇落五月娇嫩的花蕾，
And summer's lease hath all too short a date; | 夏天的租期也实在太短；
Sometime too hot the eye of heaven shines, | 有时天上的眼睛照得太热，
And often is his gold complexion dimmed; | 他金色的面容也常被遮暗；
And every fair from fair sometime declines, | 一切美好终会凋零，
By chance or nature's changing course untrimmed; | 或因意外，或因自然的变迁；
But thy eternal summer shall not fade, | 但你永恒的夏天不会褪色，
Nor lose possession of that fair thou owest; | 你的美也不会失去；
Nor shall Death brag thou wanderest in his shade, | 死神也不能夸口你在他的阴影里徘徊，
When in eternal lines to time thou growest: | 因为你在不朽的诗行里与时间同在：
So long as men can breathe or eyes can see, | 只要人还能呼吸，眼睛还能看，
So long lives this, and this gives life to thee. | 这首诗就会长存，并赋予你生命。`,
  },
  {
    id: "p-old",
    title: "当你老了 · When You Are Old",
    stage: 3,
    focus: "温柔、缓慢的语气。长句跨行，注意按意思停顿，不是每行末都停。",
    credit: "W. B. Yeats, The Rose (1893)",
    lines: `When you are old and grey and full of sleep, | 当你老了，头发花白，睡意沉沉，
And nodding by the fire, take down this book, | 在炉火旁打盹，取下这本书，
And slowly read, and dream of the soft look | 慢慢读着，梦见你当年
Your eyes had once, and of their shadows deep; | 眼神的柔和，和它们深深的影子；
How many loved your moments of glad grace, | 多少人爱你欢乐优雅的时刻，
And loved your beauty with love false or true, | 爱你的美丽，或假意或真心，
But one man loved the pilgrim soul in you, | 只有一个人爱你朝圣者的灵魂，
And loved the sorrows of your changing face; | 爱你衰老的脸上痛苦的皱纹；
And bending down beside the glowing bars, | 你俯身在炉火旁，
Murmur, a little sadly, how Love fled | 有些伤感地低语，爱情怎样逝去，
And paced upon the mountains overhead | 怎样在头顶的群山上踱步，
And hid his face amid a crowd of stars. | 把脸藏进了一群星星之中。`,
  },
];
