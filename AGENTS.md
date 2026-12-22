# Echo 跟读

个人用的安卓英语跟读 App：听句子 → 跟读 → 打 0–5 分 → 标出要练的词。Vite + React + TypeScript，外壳是 Capacitor 9。

各模块的细节、模型选型和已知限制在 `docs/architecture.md`，改到对应模块前先看那一节。

## 目录
- `src/lib/`：评分、拆句、语音、存储等逻辑，测试在同目录 `*.test.ts`
- `src/screens/`：跟读 / 文本 / 易错词 / 设置
- `src/content/`：内置练习文本
- `android/app/src/main/java/com/hz/echo/`：离线识别与朗读插件
- `scripts/`：生成句库、词典、示范录音，下载模型

## 命令
Node ≥ 24。
- `npm ci && npm run dev`：浏览器预览，端口 5190，用文字输入模拟跟读
- `npm test`
- `npx tsc -b`

改代码后，`npm test` 和 `npx tsc -b` 都通过再推送。只改文档不用跑。浏览器里测不到原生语音；改了 `android/` 要说明哪些没有在手机上验证。

## 不能破坏的约束
- 不要更换 `android/app/echo.keystore` 或 appId `com.hz.echo`：否则无法覆盖安装，练习记录会丢失。
- 不要改已有文本的 id：学习进度按 id 保存。
- 改 `src/lib/store.ts` 的数据结构时，要能读取旧数据。
- sherpa-onnx 固定在 1.13.8，不要升到 2.x：2.x 去掉了 espeak 前端，会跳过词典外的词和数字。
- `src/lib/voicekey.ts` 与 `scripts/render_voices.py` 的 key 算法必须一致，否则找不到录音。
- 不要删除 `voice-cache` 这个 GitHub Release：否则下次构建要重录约一小时。
- 模型、AAR、`public/voice/` 不入库，由构建脚本生成或下载。

## 内容
- 每行格式 `English | 中文`；`{花括号}` 标语块，显示时高亮，朗读和评分时去掉。
- 新内容优先：职场（财务、会议、电话、邮件跟进）、新加坡生活、亲子日常和幼儿园。
- 诗歌和名句只用 1929 年前的公版作品，在 `credit` 写出处。
- 雅思句库来自词光（CC BY 4.0），设置页"关于"里的署名要保留。

## 发布
推送到 `main` 会自动测试、构建签名 APK 并发布到 GitHub Releases（只改 `.md` 或 `docs/` 不会触发），只保留最新 3 个 `apk-*`。
