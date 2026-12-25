# Echo 小版本维护手册

## 稳定起点

2026-12-25 的 [1.2.2](https://github.com/KoalaHZ/echo/releases/tag/apk-1.2.2) 对应源码 `af13957bd23b89264ef3972e67fdee5469408b66`，versionCode 34，包名 `com.hz.echo`。 [构建](https://github.com/KoalaHZ/echo/actions/runs/51737885915) · [发布和升级测试](https://github.com/KoalaHZ/echo/actions/runs/51766367676)

正式 APK 的 SHA-256 为 `368b39940bf0d1d865f226c5dfbe8bd1f127f07a0b68175ecb5fab2c1e05974b`。证书 SHA-256 为 `825de75b479919709a1295282521fc478efad6278b7745660dc69397f0c5f2a5`。两者用途不同，后续版本 APK 摘要会变。

## 改动定位

下列模块用于定位和验证改动，共用数据和页面可涉及多行。文件路径相对 src，另有说明的除外。

| 模块 | 主要位置 | 改动后重点检查 |
| --- | --- | --- |
| M01 界面和导航 | App.tsx、lib/back.ts、screens/Texts.tsx、样式 | 弹层优先关闭、回到当前课程、普通专题和高管专题分别返回 |
| M02 跟读和实战 | screens/Practice.tsx、screens/Speaking.tsx、lib/drills.ts、lib/lessonOrder.ts | 重试次数、手动与自动下一节、专题末尾 |
| M03 课程 | content/、samples.ts、lib/courseFinder.ts | 旧 ID、顺序、搜索、句子及示范音覆盖 |
| M04 语音 | lib/speech.ts、lib/modelVoice.ts、Android 下的 EchoSpeechPlugin.java | 录音中断、回放、离线识别、英美音。需另测原生环境 |
| M05 评分 | lib/score.ts、lib/pronunciation.ts、lib/text.ts | 金额、方向、否定词、静音、漏读 |
| M06 词汇 | WordSheet.tsx、screens/Words.tsx、lib/dict.ts、lib/vocabulary.ts | 查词、收藏、易错词复习 |
| M07 数据 | lib/store.ts、lib/backup.ts、lib/replaceLocal.ts | 旧进度、备份恢复、写入失败保留原数据 |
| M08 构建及发布 | 仓库根目录下的 scripts/ 和 .github/workflows/ | 触发路径、上一版摘要、版本、验签、覆盖升级及直链 |

## 日常修复

例如「从跟读返回后找不到刚才的课」先查 M01；若发现进度被重置，加入 M07。一个问题一个提交，能单独撤销。多个已验证的小改动可以合成一次发版。

```sh
node scripts/check-patch.mjs M01 M07
npm test
npm run build
python3 scripts/test-patch.py
```

推送到 `codex/echo-maintenance` 或 `codex/echo-fix-*` 会运行只读的 Echo patch checks。它会在 Chrome 运行 `scripts/check-back.cjs` 和 `scripts/check-next-lesson.cjs`，用合成记录检查返回、换课及成绩。前者用 Escape 走浏览器返回逻辑，后者模拟 Android 桥接。这里不下载语音模型、不生成 APK。其他界面或原生功能按本次改动补测。

## 准备发布

仅限延续 1.2.x 现有资源和架构的修复。先确认维护分支包含上一正式版、当前提交已通过日常检查、没有无关改动。若课程语料、录音、模型或原生库改变，先单独更新资源和构建验证。不要为了通过测试而放宽历史资源断言。

`scripts/prepare-patch.py` 仅在本地输出草稿。它读取按摘要固定的 1.2.2 工作流，使用固定文件名生成下一版配置。版本号和 versionCode 各加一。草稿放在仓库外，核对后才按发布要求提交。下例仅用于从 1.2.2 准备下一版，之后换成最新正式版的版本和摘要。

```sh
prev=1.2.2
code=34
digest=368b39940bf0d1d865f226c5dfbe8bd1f127f07a0b68175ecb5fab2c1e05974b
out=$(mktemp -d)
python3 scripts/prepare-patch.py build echo-patch-build.yml --previous "$prev" --code "$code" --previous-sha "$digest" > "$out/echo-patch-build.yml"
```

1. 复核 Gradle 默认版本和构建变量。只有明确要打包时才把构建草稿作为 `.github/workflows/echo-patch-build.yml` 提交到维护分支。确认同一提交的快速测试和未签名构建均成功。核对运行、源码提交、产物 ID、ZIP 及未签名 APK 的 SHA-256。
2. 从已验证的[原发布提交](https://github.com/KoalaHZ/echo/blob/b5fb36187ad18a55c12d36f131e7ed988b681117/.github/workflows/echo-1-2-2-release.yml)取公开 YAML 模板。在本地已有该提交时可用下方命令。用本次已核对的元数据填入环境变量，不使用密钥。
3. 仅在已获发布授权后，审核草稿、更新发布说明并确认无重复标签。将其作为 `.github/workflows/echo-patch-release.yml` 单独提交到 `codex/echo-cloud-release` 会触发正式签名、设备测试和公开发布。保留原分支、所有者、环境及所有校验。不要在维护分支启用签名。
4. 确认新装、上一版覆盖安装及启动均成功。涉及存储时，另用合成学习数据验证升级前后内容。匿名下载并核对摘要，记录标签、源码提交和测试链接。只通过快速测试不能代替正式发布验证。

```sh
git show b5fb36187ad18a55c12d36f131e7ed988b681117:.github/workflows/echo-1-2-2-release.yml > "$out/reference.yml"
python3 scripts/test-patch.py "$out/reference.yml"
python3 scripts/prepare-patch.py release echo-patch-release.yml \
  --previous "$prev" --code "$code" --previous-sha "$digest" --reference "$out/reference.yml" \
  --source "$SOURCE_SHA" --run "$RUN_ID" --artifact "$ARTIFACT_ID" \
  --zip-sha "$ZIP_SHA" --apk-sha "$UNSIGNED_APK_SHA" > "$out/echo-patch-release.yml"
```
