# Echo 跟读 — HZ 的英语跟读 App（Android）

听句子 → 跟读 → 打分 0–5 → 标出要练的词。练习方式参考 vikonix/Mimora（MIT），但代码是独立重写的：Mimora 是需要 16 GB 内存的桌面 Python 程序，这里改用手机自带的语音引擎。

## 结构
- Web 应用：Vite + React + TypeScript，`src/`
  - `lib/score.ts`：词级对齐评分（Levenshtein 对齐、同音词/数字/近似词处理、0–5 分档），测试在 `lib/score.test.ts`
  - `lib/text.ts`：拆句（过短的句子并入下一句，长句在逗号处拆短）、分词规范化（数字转英文词、$/%/小数/时间、"$1.2 million" 语序）
  - `lib/speech.ts`：朗读（`@capacitor-community/text-to-speech`）+ 识别（自写插件 EchoSpeech）；浏览器里退回 Web Speech 或文字输入
  - `lib/store.ts`：localStorage 数据（设置、文本、每句最佳分、易错词、每日统计）
  - `content/`：内置文本，六条主线 × 三阶段（1 短语块 / 2 完整句 / 3 小段落），共 141 篇 1,210 句，每行 "English | 中文"；英文里 `{花括号}` 标语块（发音专项里标目标音的词），显示时高亮，评分/朗读时去掉。`index.ts` 汇总 TRACKS；`content.test.ts` 保证每句有中文、括号配对、原样朗读得 5 分。文本 id 不要改（学习进度按 id 存）。诗歌和名句只用 1929 年前的公版作品，在 `credit` 写出处
  - `lib/prosody.ts`：按规则标重读（每个意群最后一个实词）、弱读（虚词）、连读 ‿、停顿 |，测试 `prosody.test.ts`
  - `lib/store.ts`：内置文本只存进度（内容每次从代码刷新，正文变了才清零）；错句本 `mistakes`（<3 分收录，1/3/7 天复习）、文本复习 `review`（练完后 1/3/7 天）、整篇连读记录 `readings`
  - `ReadAll.tsx`：整篇连读（录音上限按词数，最长 115 秒；算语速；每周录音段落 `flu-weekly` 自动保存 WAV 到 filesDir/recordings，原生方法 saveRecording / playSaved / deleteSaved）
  - `lib/modelVoice.ts` + `lib/voicekey.ts`：内置句子的 Kokoro 示范录音（`public/voice/{us,gb}/<key>.ogg` + `index.json`，构建时生成，不入库），用 `<audio>` 播放，变速不变调；没有录音的句子回退到 Piper。key 的算法和 `scripts/render_voices.py` 必须一致
  - `samples.ts`：基础练习文本（原创，无中文）
  - `lib/bank.ts` + `lib/bankActions.ts`：雅思句库，14,589 句带中文翻译，19 个主题 × A1–C2；每次 10 句，游标存在 `data.bankCursor`，不重复。数据在 `public/bank/`，由 `scripts/build_bank.py <word-atlas 目录>` 从词光数据生成（CC BY 4.0，需保留署名，设置页"关于"里有）
  - `lib/dict.ts` + `WordSheet.tsx`：点句子里的词弹出音标和中文释义。离线词典 `public/dict.json`（6 万词 + 3 万词形，约 5 MB），由 `scripts/build_dict.py <ECDICT 目录>` 从 ECDICT（MIT）生成；查词仅在本地进行。卡片里可"加入易错词"（`WeakWord.star`）
  - `screens/`：跟读 / 文本 / 易错词 / 设置。跟读页：默认常速，慢速/稍快按需；整篇连播、自动跟读（≥4 分自动下一句，最多 3 次）、整篇连读；底部按钮栏 sticky（`.dock`），长句自动缩小字号。文本页顶部「今天练什么」（错句本、到期复习、各主线下一篇、每周录音）
- 安卓外壳：Capacitor 9，`capacitor.config.json`（appId `com.hz.echo`），`android/`
  - 自写插件 `EchoSpeechPlugin.java`（在 `MainActivity` 里 registerPlugin）：每次调用带 `engine`
    - `builtin`（默认）→ `OfflineSpeech.java`：APK 内置 sherpa-onnx 1.13.8（**不要升到 2.x**：2.x 去掉了 espeak 前端，Piper/Kokoro 会跳过词典外的词和数字）。识别 NVIDIA Parakeet TDT 0.6B v2 int8（transducer；2026-12 实测合成语音错误率 1.8%，原 Moonshine tiny 8.5%；自己用 AudioRecord 录 16 kHz，能量阈值判断说完，停顿 1.8 秒结束），朗读 Piper en_US-lessac / en_GB-alba int8，espeak-ng-data 首次运行复制到 filesDir。可回放自己的录音（playRecording），朗读有缓存和 prefetch
    - `system` → 手机自带 TTS（默认引擎→Google TTS，口音回退）+ SpeechRecognizer 路线链（默认→其他服务→本机→系统弹窗），记住可用路线；诊断 `diagnose()`
  - 模型和 AAR 不入库，构建前由 `scripts/fetch_models.sh` 下载（CI 已包含）；只打包 arm64-v8a；APK 约 700 MB（识别模型 630 MB）
- 发布签名在受信任设备上完成，参见 ANDROID_RELEASE.md。禁止提交密钥和密码。

## 构建与发布（2026-12-17 交接后的现状）
- 用户手机现装 `echo-1.1.31-compat.apk`（tag `apk-1.1.31-compat`，提交 b48c882，versionCode 31，V1+V2+V3 新证书 SHA-256 825de75b…f2a5）。新版本以它为覆盖安装起点，versionCode 必须 > 31。appId `com.hz.echo`、数据键 `echo-data-v1` 不变
- 构建与签名分离：`android.yml` 只在 push `codex/echo-android-install`（或手动、PR 到 main）时构建测试未签名 APK（`ECHO_PLATFORM_RECEIVERS=true` → minSdk 33、去掉 AndroidX 旧兼容权限，避免 DUPLICATE_PERMISSION）。不签名、不发 Release、不清理 Release
- 签名只在 `codex/echo-cloud-release` 分支、GitHub Environment `echo-signing-prod`（`ECHO_STORE_B64` / `ECHO_STORE_PASS` / `ECHO_LINEAGE_B64`）。`echo-compat.yml`（全新安装兼容包）和 `echo-cloud.yml`（1.0.13 迁移包）写死了源运行、提交、Artifact、摘要、版本、标签；每次发版要换成新的成功构建的值并审核，不要直接重跑或删校验。发布用独立标签、`--latest=false`，给用户兼容包直链
- 旧 keystore 曾公开，**禁止再用**。`main` 上旧的 `android.yml` 仍会在 push main 时用旧密钥签名、发 Release 并只保留 3 个 `apk-*`（会删掉 1.1.31 的发布）：在 main 快进到新代码之前，不要 push main、不要在 main 上手动运行 Android 工作流
- 发版回归：隔离 Android 16 模拟器里先装公开兼容包，再用新正式包覆盖安装、启动，检查学习记录和录音；另测全新安装
- 示范人声：CI 用 `scripts/list_sentences.ts` 列出所有内置句子，从 `voice-cache` 预发布版下载已录好的 `voices.tar`，只给新增/改动的句子用 Kokoro（af_heart sid 3 / bf_emma sid 21）补录，不写回缓存。不要删 `voice-cache` 这个 release
- 本地：Node ≥ 24；`npm ci && npm run dev`（端口 5190，浏览器里用文字输入模拟跟读）；`npm test`；`npx tsc -b`

## 使用者背景（决定内容方向）
- HZ 在新加坡工作和生活，目标是 3 个月内生活和工作英语沟通流利，每天约 30 分钟；女儿快两岁，在新加坡上托儿/幼儿园，需要亲子英语
- 新内容优先：职场（财务、会议、电话、邮件跟进）、新加坡生活场景、亲子日常和幼儿园主题

## 已知限制 / 后续可做
- HZ 的手机：一加 13 / PJZ110（国行 ColorOS 16.0.10，Android 16），原本没有 Google 语音服务，系统识别只能走弹窗——这是做内置引擎的原因
- 评分基于"识别出的词"，识别器会把发音往真词上纠正，所以抓得到读错、漏读，抓不到细微口音
- 回放录音只在内置引擎下有；系统引擎下没有（SpeechRecognizer 不给音频）
- 内置识别没有实时字幕（Parakeet 是整句识别）；要实时可换 streaming zipformer
- 朗读标记是规则推断的，不是真实语调分析
- 可加：语调曲线对比、流利度统计（停顿次数）、音素级评分（wav2vec2 ONNX 模型，体积约 300 MB+）。Android 备份通过系统文件选择器导入和导出
