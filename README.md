# Echo 跟读

离线英语跟读练习（Android）：听一句 → 跟读 → 得到 0–5 分（如 4+），并标出读错或漏掉的词。

- 美音 / 英音，默认常速，可慢速 / 稍快播放；内置文本有预先录好的 Kokoro 自然人声示范
- 内置文本 141 篇、1,210 句（每句带中文），按六条主线 × 三阶段编排：职场沟通、新加坡生活、流利连贯、发音专项、诗歌与哲理、亲子英语
- 句子上标出重读 / 弱读 / 连读 / 停顿，语块高亮
- 整篇连播、自动跟读、整篇连读（整段打分、语速、保存录音，每周固定段落录音对比进步）
- 错句本和复习提醒（1 / 3 / 7 天）
- 雅思句库：14,589 句，19 个主题 × A1–C2 难度，带中文翻译，每次 10 句不重复
- 粘贴任意英文段落，自动拆成句子练习
- 易错词自动收集，可逐个跟读
- 内置离线语音引擎（sherpa-onnx：NVIDIA Parakeet 0.6B 识别 + Piper 美音/英音朗读），任何安卓手机都能完全离线使用，可回放自己的录音；也可切换为手机系统语音

下载：见 [Releases](../../releases/latest)。

构建前运行 `scripts/fetch_models.sh` 下载语音引擎和模型（sherpa-onnx Apache-2.0、Parakeet TDT 0.6B v2 CC-BY-4.0、Piper 声音模型、espeak-ng-data GPL-3.0）。示范人声由 `scripts/render_voices.py` 用 Kokoro v1.0（Apache-2.0）在构建时生成。

内置文本为原创；诗歌与名句均为 1929 年前出版的公版作品（出处标在每篇下方），中文翻译为原创。

练习方式参考 [Mimora](https://github.com/vikonix/Mimora)（MIT）。句库例句与翻译来自 [词光 Word Atlas](https://github.com/designfuchen/word-atlas)，按 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 使用（筛选为 5–24 词、去重、按主题重新分组）。
