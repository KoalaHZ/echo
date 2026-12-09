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
  - `screens/`：跟读 / 文本 / 易错词 / 设置
- 安卓外壳：Capacitor 9，`capacitor.config.json`（appId `com.hz.echo`），`android/`
  - 自写插件 `android/app/src/main/java/com/hz/echo/EchoSpeechPlugin.java`：Android SpeechRecognizer，`EXTRA_PREFER_OFFLINE`，事件 state / partial / level；在 `MainActivity` 里 registerPlugin
  - 签名 `android/app/echo.keystore`（密码在 `android/app/build.gradle`）。不要更换，否则手机上无法覆盖安装、练习记录会丢失

## 构建与发布
- `.github/workflows/android.yml`：push 到 main 自动跑测试、构建签名 APK，发布为 GitHub Release（`apk-1.0.<run_number>`），只保留最新 3 个
- 本地：Node ≥ 24；`npm ci && npm run dev`（端口 5190，浏览器里用文字输入模拟跟读）；`npm test`；`npx tsc -b`

## 使用者背景（决定内容方向）
- HZ 在新加坡工作和生活，目标是 3 个月内生活和工作英语沟通流利，每天约 30 分钟；女儿快两岁，在新加坡上托儿/幼儿园，需要亲子英语
- 新内容优先：职场（财务、会议、电话、邮件跟进）、新加坡生活场景、亲子日常和幼儿园主题

## 已知限制 / 后续可做
- 评分基于"识别出的词"，识别器会把发音往真词上纠正，所以抓得到读错、漏读，抓不到细微口音
- 还不能回放自己的录音（SpeechRecognizer 和录音会抢麦克风）；要做的话考虑先 AudioRecord 录音、再用 Android 13+ 的 `EXTRA_AUDIO_SOURCE` 把录音喂给识别器
- 可加：音素级评分（wav2vec2 ONNX 模型，体积约 300 MB+）、每日目标、导入/导出数据
