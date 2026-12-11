# Echo 跟读 — HZ 的英语跟读 App（Android）

听句子 → 跟读 → 打分 0–5 → 标出要练的词。练习方式参考 vikonix/Mimora（MIT），但代码是独立重写的：Mimora 是需要 16 GB 内存的桌面 Python 程序，这里改用手机自带的语音引擎。

## 结构
- Web 应用：Vite + React + TypeScript，`src/`
  - `lib/score.ts`：词级对齐评分（Levenshtein 对齐、同音词/数字/近似词处理、0–5 分档），测试在 `lib/score.test.ts`
  - `lib/text.ts`：拆句（过短的句子并入下一句，长句在逗号处拆短）、分词规范化（数字转英文词、$/%/小数/时间、"$1.2 million" 语序）
  - `lib/speech.ts`：朗读（`@capacitor-community/text-to-speech`）+ 识别（自写插件 EchoSpeech）；浏览器里退回 Web Speech 或文字输入
  - `lib/store.ts`：localStorage 数据（设置、文本、每句最佳分、易错词、每日统计）
  - `packs.ts`：场景包（职场沟通 7 篇 / 新加坡生活 6 篇 / 亲子英语 10 篇，共 187 句，每行 "English | 中文"，原创；儿歌为 1900 年前的传统儿歌）。测试 `packs.test.ts` 保证每句有中文、原样朗读得 5 分
  - `samples.ts`：基础练习文本（原创，无中文）
  - `lib/bank.ts` + `lib/bankActions.ts`：雅思句库，14,589 句带中文翻译，19 个主题 × A1–C2；每次 10 句，游标存在 `data.bankCursor`，不重复。数据在 `public/bank/`，由 `scripts/build_bank.py <word-atlas 目录>` 从词光数据生成（CC BY 4.0，需保留署名，设置页"关于"里有）
  - `lib/dict.ts` + `WordSheet.tsx`：点句子里的词弹出音标和中文释义。离线词典 `public/dict.json`（6 万词 + 3 万词形，约 5 MB），由 `scripts/build_dict.py <ECDICT 目录>` 从 ECDICT（MIT）生成；查不到时联网查 dictionaryapi.dev（英文释义）。卡片里可"加入易错词"（`WeakWord.star`）
  - `screens/`：跟读 / 文本 / 易错词 / 设置。跟读页底部的按钮栏是 sticky（`.dock`），长句自动缩小字号
- 安卓外壳：Capacitor 9，`capacitor.config.json`（appId `com.hz.echo`），`android/`
  - 自写插件 `EchoSpeechPlugin.java`（在 `MainActivity` 里 registerPlugin）：每次调用带 `engine`
    - `builtin`（默认）→ `OfflineSpeech.java`：APK 内置 sherpa-onnx 1.13.8（**不要升到 2.x**：2.x 去掉了 espeak 前端，Piper/Kokoro 会跳过词典外的词和数字）。识别 NVIDIA Parakeet TDT 0.6B v2 int8（transducer；2026-12 实测合成语音错误率 1.8%，原 Moonshine tiny 8.5%；自己用 AudioRecord 录 16 kHz，能量阈值判断说完，停顿 1.8 秒结束），朗读 Piper en_US-lessac / en_GB-alba int8，espeak-ng-data 首次运行复制到 filesDir。可回放自己的录音（playRecording），朗读有缓存和 prefetch
    - `system` → 手机自带 TTS（默认引擎→Google TTS，口音回退）+ SpeechRecognizer 路线链（默认→其他服务→本机→系统弹窗），记住可用路线；诊断 `diagnose()`
  - 模型和 AAR 不入库，构建前由 `scripts/fetch_models.sh` 下载（CI 已包含）；只打包 arm64-v8a；APK 约 700 MB（识别模型 630 MB）
  - 签名 `android/app/echo.keystore`（密码在 `android/app/build.gradle`）。不要更换，否则手机上无法覆盖安装、练习记录会丢失

## 构建与发布
- `.github/workflows/android.yml`：push 到 main 自动跑测试、构建签名 APK，发布为 GitHub Release（`apk-1.0.<run_number>`），只保留最新 3 个
- 本地：Node ≥ 24；`npm ci && npm run dev`（端口 5190，浏览器里用文字输入模拟跟读）；`npm test`；`npx tsc -b`

## 使用者背景（决定内容方向）
- HZ 在新加坡工作和生活，目标是 3 个月内生活和工作英语沟通流利，每天约 30 分钟；女儿快两岁，在新加坡上托儿/幼儿园，需要亲子英语
- 新内容优先：职场（财务、会议、电话、邮件跟进）、新加坡生活场景、亲子日常和幼儿园主题

## 已知限制 / 后续可做
- HZ 的手机：一加 PJZ110（国行 ColorOS，Android 16），原本没有 Google 语音服务，系统识别只能走弹窗——这是做内置引擎的原因
- 评分基于"识别出的词"，识别器会把发音往真词上纠正，所以抓得到读错、漏读，抓不到细微口音
- 回放录音只在内置引擎下有；系统引擎下没有（SpeechRecognizer 不给音频）
- 内置识别没有实时字幕（Parakeet 是整句识别）；要实时可换 streaming zipformer
- 可加：音素级评分（wav2vec2 ONNX 模型，体积约 300 MB+）、每日目标、导入/导出数据
