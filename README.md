# Echo 跟读

离线英语跟读练习（Android）：听一句 → 跟读 → 得到 0–5 分（如 4+），并标出读错或漏掉的词。

- 美音 / 英音，语速可调，可慢速播放
- 场景包（带中文）：职场沟通、新加坡生活、亲子英语（含经典儿歌），共 187 句
- 雅思句库：14,589 句，19 个主题 × A1–C2 难度，带中文翻译，每次 10 句不重复
- 粘贴任意英文段落，自动拆成句子练习
- 易错词自动收集，可逐个跟读
- 内置离线语音引擎（sherpa-onnx：NVIDIA Parakeet 0.6B 识别 + Piper 美音/英音朗读），任何安卓手机都能完全离线使用，可回放自己的录音；也可切换为手机系统语音

下载：见 [Releases](../../releases/latest)。

构建前运行 `scripts/fetch_models.sh` 下载语音引擎和模型（sherpa-onnx Apache-2.0、Parakeet TDT 0.6B v2 CC-BY-4.0、Piper 声音模型、espeak-ng-data GPL-3.0）。

练习方式参考 [Mimora](https://github.com/vikonix/Mimora)（MIT）。句库例句与翻译来自 [词光 Word Atlas](https://github.com/designfuchen/word-atlas)，按 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 使用（筛选为 5–24 词、去重、按主题重新分组）。
