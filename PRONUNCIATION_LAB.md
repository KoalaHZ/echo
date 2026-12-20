# Echo 跟读实验版 1.2.0-lab4

本分支从发布 1.1.31 兼容版所用的应用提交 `02b62b44d13e1f0314bd382af5fe610702b5c860` 创建。实验版包名为 `com.hz.echo.pronlab4`，独立安装，关闭 Android 自动备份。原版不受影响。请保留正式版及其数据，不要将实验版覆盖到正式版。不要把实验版签名、包名或构建参数带入生产发布。

## 第四版的跟读与找课

- 「课程」默认展示 20 个职场专题。在搜索框输入中英文关键词可跨专题找课，优先显示标题匹配的课程。「全部分类」保留原有分类。
- 在课程列表或跟读页点星标，之后在「课程 → 我的跟读」查找收藏和最近练过的 8 门课。最近跟读从本版开始记录。撤销跟读结果时一并撤销这次最近跟读变更。
- 本课自动跟读结束后，点「再来一遍」从第 1 句重新启动，保留之前的成绩。点麦克风仅重读最后一句。中途停止不会触发重练。
- 独立包名和临时实验签名。保留旧版，在旧版「设置 → 本机备份」导出完整备份后，可在全新的第四版恢复。恢复会替换目标应用进度，备份含录音，请勿公开。
- 构建后可运行 `CHROME_BIN=/path/to/chromium node scripts/check-shadowing.cjs` 检查跨专题搜索、收藏持久化、最近跟读、多句与单句重练、撤销和中途停止。

## 在手机上试用

1. 使用「设置」中的内置离线语音引擎，保持「离线发音反馈」开启。
2. 在「跟读」选一条课文，点麦克风手动跟读。上方的 0–5 分继续反映内容匹配。金额、数字、方向和否定词仍按 Echo 的关键内容规则核对。
3. 等待「发音反馈」。准确度、流利度和韵律均按百分制显示。标记词建议回听，点单词可听录音中的对应片段。音标为目标读音。可能漏读的词没有可用片段。
4. 首次评分会加载模型。连续练习时比较首句和后续句的耗时。离开跟读页或空闲 45 秒后释放发音引擎。耗时包括提取录音、加载资料和推理。
5. 实验版的发音分只用于反馈，不改变原有通关、统计和复习逻辑。用户粘贴的新句子若没有对应的预制音素，保留原内容评分。整篇连读、单词和脱稿问答没有启用这一套句子发音评分。

## 第三版的职场专题

在「课程 → 职场专题」选择 20 个专题之一。每个专题有短句、完整句、汇报、语气对照四课。8 个高管专题含提问、追问、施压三轮，12 个日常管理专题含两轮。每轮对比委婉、平常、严厉三种措辞，语音示范使用同一组声音，不模拟情绪。120 个新增关键词各有两个练习语境。数据与案例均为虚构。第二版的安装包和进度独立，换版时可先在旧版「设置 → 本机备份」导出完整备份，再在全新的第三版中恢复。恢复会替换目标应用进度，备份含录音，请妥善保管。

## 第二版的变化

- 「单句快速停录」默认开启。短句（最多 6 词）静音约 660 毫秒后停录，7 到 12 词约 900 毫秒，更长约 1200 毫秒。说话时间过短或关闭开关时保留 1800 毫秒。识别和发音评分另计，背景噪音可能延长等待。
- 自动跟读通过后约 600 毫秒切句，结尾直接停下。中途需要发音评分，在出内容分时点「暂停看发音」或中间停止键。连续切句不调用第二个引擎。
- 选《听不懂时》最后一句 That makes sense now.，等发音反馈出现再读一次。麦克风上方显示三项分数，点「详情」看上次得分与增减，并标出新增和不再提示的词。只与本次跟读页最近 32 句中相同句子的上一次完整分析比较。撤销会移除本次结果。离开跟读页后比较记录释放，不写入备份。
- 本包用独立的临时签名和包名，与第一版、正式版可同时安装。学习进度分别保存。

## 数据与模型

- 原有 Parakeet TDT 0.6B v2 int8 负责内容识别。额外评分使用本机 Web Worker 中的 Pronunciada 1.4.0 WebAssembly、ZIPA q4 评分模型和英语数据。英语目标由 Python 包 1.4.1 在构建期生成。口音切换仍针对示范语音，评分使用同一个英语模型。
- 只读取本次内置引擎的 16 kHz 单声道录音，按录音编号校验，PCM 不写入学习记录。评分资料由应用随包提供。发音引擎不调用远程接口。Android 系统语音引擎不参与本功能。
- 原始软件及许可证见 [Pronunciada](https://github.com/moglearn/pronunciada) 和 APK 的 `assets/public/pronunciation/LICENSE`、`NOTICE`。ZIPA 由 Zhu 等人提供，使用其量化且带中间输出的修改版，按 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 署名。为适应 WebView 将封装脚本模块扩展名由 mjs 调整为 js。内置句库沿用 README 的来源与署名。

## 复现构建

使用 Node 24、Python 3.12 虚拟环境、JDK 21、Android SDK 37 和 64 位 ARM 目标。首次构建需联网获取依赖。执行目录为项目根目录。请使用本说明构建独立测试包，原有正式版流水线不包含发音资料生成步骤。

```bash
set -euo pipefail
npm ci --ignore-scripts --no-audit
npm test
python3 -m pip install pronunciada==1.4.1
bash scripts/prepare_pronunciation.sh
node --import tsx scripts/list_sentences.ts > /tmp/echo-lab-sentences.json
mkdir -p voice-cache
curl -fsSL https://github.com/KoalaHZ/echo/releases/download/voice-cache/voices.tar -o /tmp/echo-lab-voices.tar
echo 'bb4111d5803102024b6f083be3bea3f1443160110db525b2228ed27a424bcf53  /tmp/echo-lab-voices.tar' | sha256sum -c -
tar xf /tmp/echo-lab-voices.tar -C voice-cache
bash scripts/render_lab_voices.sh /tmp/echo-lab-sentences.json voice-cache
npm run build
npx --no-install cap sync android
bash scripts/fetch_models.sh
cd android
ECHO_PLATFORM_RECEIVERS=true APP_VERSION_CODE=4 APP_VERSION_NAME=1.2.0-lab4 bash gradlew :app:assembleRelease
```

输出为未签名构建。仅使用独立实验签名对测试包签名，验证 v1、v2、v3 以及 16 KiB 对齐。不要访问生产签名环境。声音缓存如已更新，请复核其内容和来源后更新摘要。

## 验证

`npm test` 包括金额边界、关键内容拦截、撤销和过期结果测试。安装 Playwright、Chromium 和 ffmpeg 后执行 `CHROME_BIN=/path/to/chromium node scripts/check-pronunciation.cjs`。浏览器测试模拟 Capacitor 桥，用两种示范音检查离线评分、自动跟读暂停和结束、对比、逐词播放请求、撤销和重录。它无法确认手机麦克风、Android WebView、音频输出、热状态或内存峰值。

一加 13 实机验收建议连续练习 10 句，比较冷启动与后续耗时，切句、撤销、重复录制、飞行模式、应用切后台后恢复。用虚构数字检查金额、方向、否定词，观察误报和漏报。完成实机评估前保持实验版独立。
