import Backups, { files } from "../Backups";
import { useEffect, useState } from "react";
import {
  diagnose,
  forgetRecording,
  isNative,
  listen,
  openVoiceInstall,
  recogniserAvailable,
  resetRoute,
  speak,
  type Accent,
  type Diagnosis,
} from "../lib/speech";
import type { Settings, useData } from "../lib/store";

type Store = ReturnType<typeof useData>;

export default function SettingsScreen({ store }: { store: Store }) {
  const { data, update, reset } = store;
  const s = data.settings;
  const [recOk, setRecOk] = useState<boolean | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [diag, setDiag] = useState<Diagnosis | null>(null);
  const [test, setTest] = useState("");

  useEffect(() => {
    recogniserAvailable().then(setRecOk);
    diagnose().then(setDiag);
  }, []);

  const yes = (v?: boolean) => (v ? "有" : "没有");
  const ttsLang = (v?: number) => (v === undefined ? "未知" : v >= 0 ? "可用" : v === -1 ? "缺语音数据" : "不支持");

  async function testSpeak() {
    setTest("朗读测试中…");
    try {
      const used = await speak("Hello! This is a test.", s.accent, s.rate);
      setTest(`朗读成功（${used}）`);
    } catch (e) {
      setTest(`朗读失败：${e instanceof Error ? e.message : e}`);
    }
    diagnose().then(setDiag);
  }

  async function testListen() {
    setTest("请说：Hello, how are you?");
    try {
      const heard = await listen(s.accent, s.preferOffline);
      setTest(`识别成功：${heard || "（没听到内容）"}`);
    } catch (e) {
      setTest(`识别失败：${e instanceof Error ? e.message : e}`);
    }
    diagnose().then(setDiag);
  }

  const set = <K extends keyof Settings>(k: K, v: Settings[K]) =>
    update((d) => ({ ...d, settings: { ...d.settings, [k]: v } }));

  return (
    <div className="list-screen settings">
      <header className="screen-head">
        <h1>设置</h1>
      </header>

      <section className="group">
        <h2>应用内音量</h2>
        {(["modelVolume","replayVolume"] as const).map(k=>
          <label key={k} className="level-setting">
            <span>{k==="modelVolume"?"示范音量":"录音回放音量"}</span><b>{s[k]??100}%</b>
            <input type="range" aria-label={k==="modelVolume"?"示范音量":"录音回放音量"}
              min={0} max={200} step={5} value={s[k]??100} onChange={e=>set(k,e.currentTarget.valueAsNumber)}/>
          </label>)}
        <div className="row">
          <button className="chip" onClick={()=>void testSpeak()}>试听示范</button>
          <button className="chip" onClick={()=>update(d=>({...d,settings:{...d.settings,modelVolume:100,replayVolume:100}}))}>恢复默认音量</button>
        </div>
        <p className="note">100% 为原音，超过后会限制峰值。只调 Echo 播放，不改变媒体音量、录音或评分。手机系统合成音最多 100%。</p>
      </section>
      <section className="group">
        <h2>口音</h2>
        <div className="seg">
          {(["en-US", "en-GB"] as Accent[]).map((a) => (
            <button key={a} className={s.accent === a ? "on" : ""} onClick={() => set("accent", a)}>
              {a === "en-US" ? "美音 American" : "英音 British"}
            </button>
          ))}
        </div>
        <p className="note">切换示范口音。内置英文识别共用同一个模型。</p>
      </section>

      {isNative && (
        <section className="group">
          <h2>语音引擎</h2>
          <div className="seg">
            {(
              [
                ["builtin", "内置离线（推荐）"],
                ["system", "手机系统"],
              ] as const
            ).map(([k, label]) => (
              <button key={k} className={s.engine === k ? "on" : ""} onClick={() => set("engine", k)}>
                {label}
              </button>
            ))}
          </div>
          <p className="note">
            {s.engine === "builtin"
              ? "朗读和识别都用 App 自带的引擎，不联网、不依赖手机厂商，还能回放自己的录音。"
              : "用手机自带的朗读和识别（需要 Google 语音服务），识别准确度通常更高。"}
            {diag && diag.builtin === false && " 这个版本没有带内置引擎。"}
          </p>
        </section>
      )}

      <section className="group">
        <h2>
          朗读语速 <span className="val">{s.rate.toFixed(2)}×</span>
        </h2>
        <input
          type="range"
          min={0.5}
          max={1.3}
          step={0.05}
          value={s.rate}
          onChange={(e) => set("rate", Number(e.target.value))}
        />
        <p className="note">1.00 = 正常语速（默认）。需要时在跟读页点「慢速」或「稍快」。</p>
        <button className="btn ghost" onClick={() => speak("This is how fast I will read each sentence.", s.accent, s.rate).catch(() => null)}>
          试听
        </button>
      </section>

      <section className="group">
        {isNative && <Toggle
          label="屏幕常亮"
          hint="使用 Echo 时防止自动变暗或息屏。切到后台后恢复系统设置，开启时会更耗电。"
          on={s.keepScreenOn !== false}
          set={(v) => set("keepScreenOn", v)}
        />}
        {isNative && <Toggle
          label="单句快速停录"
          hint="内置引擎会按句长缩短等待。如果经常在句中停顿，关闭后可停顿约 1.8 秒。"
          on={s.quickStop !== false}
          set={(v) => set("quickStop", v)}
        />}
        {isNative && <Toggle
          label="离线发音反馈"
          hint="内置引擎手动跟读、自动跟读暂停或结束时分析发音。同一句完成两次分析可对比，点词回听。"
          on={s.pronunciation !== false}
          set={(v) => set("pronunciation", v)}
        />}
        <Toggle label="切换句子时自动朗读" on={s.autoPlay} set={(v) => set("autoPlay", v)} />
        <Toggle label="显示中文翻译" hint="内置文本和句库都带翻译" on={s.showZh} set={(v) => set("showZh", v)} />
        <Toggle
          label="内置文本用自然人声示范"
          hint="预先录好的 Kokoro 人声（美音 Heart / 英音 Emma），比手机合成更自然；关掉则用内置 Piper 声音"
          on={s.modelVoice}
          set={(v) => set("modelVoice", v)}
        />
        <Toggle
          label="显示朗读标记"
          hint="关闭后只显示原文。点练习页右上角可切换精读、跟读和自然模式。"
          on={s.marks}
          set={(v) => set("marks", v)}
        />
        <Toggle label="长句拆成短句练" hint="超过 14 个词的句子在逗号处拆开" on={s.splitLong} set={(v) => set("splitLong", v)} />
        {s.engine === "system" && (
        <Toggle
          label="优先离线识别"
          hint="不联网也能用，需要手机里有离线英语语音包"
          on={s.preferOffline}
          set={(v) => set("preferOffline", v)}
        />
        )}
      </section>

      <section className="group">
        <h2>语音状态</h2>
        <p className="status">
          语音识别：
          {recOk === null ? "检查中…" : recOk ? <b className="ok">可用</b> : <b className="bad">不可用</b>}
        </p>
        {isNative && (
          <button className="btn ghost" onClick={() => openVoiceInstall()}>
            管理朗读语音（安装英语语音）
          </button>
        )}
        {isNative && (
          <div className="row">
            <button className="btn ghost" onClick={testSpeak}>
              测试朗读
            </button>
            <button className="btn ghost" onClick={testListen}>
              测试识别
            </button>
            <button
              className="btn ghost"
              onClick={async () => {
                await resetRoute();
                setTest("已重置，下次跟读会重新寻找可用的识别方式。");
                diagnose().then(setDiag);
              }}
            >
              重置识别方式
            </button>
          </div>
        )}
        {test && <p className="notice">{test}</p>}
        {diag && (
          <details>
            <summary>语音诊断（出问题时截图发给我）</summary>
            <dl className="diag">
              <dt>内置引擎</dt>
              <dd>{yes(diag.builtin)}</dd>
              <dt>手机</dt>
              <dd>
                {diag.device} · Android {diag.android}
              </dd>
              <dt>Google 应用</dt>
              <dd>{yes(diag.googleApp)}</dd>
              <dt>Google 语音服务</dt>
              <dd>{yes(diag.googleTts)}</dd>
              <dt>默认识别</dt>
              <dd>{diag.defaultRecognizer || "未设置"}</dd>
              <dt>识别服务</dt>
              <dd>{diag.recognizers?.join(", ") || "无"}</dd>
              <dt>本机离线识别</dt>
              <dd>{yes(diag.onDevice)}</dd>
              <dt>系统语音输入</dt>
              <dd>{yes(diag.dialog)}</dd>
              <dt>朗读引擎</dt>
              <dd>
                {diag.ttsEngine || "无"}（已装：{diag.ttsEngines?.join(", ") || "无"}）
              </dd>
              <dt>美音 / 英音朗读</dt>
              <dd>
                {ttsLang(diag.ttsUS)} / {ttsLang(diag.ttsUK)}
              </dd>
              <dt>记住的方式</dt>
              <dd>{diag.remembered || "无"}</dd>
            </dl>
          </details>
        )}
        <details>
          <summary>识别不了或必须联网？</summary>
          <ol>
            <li>
              在 Play 商店安装 Google 的 <b>Speech Recognition &amp; Synthesis</b>（Google 语音服务）。国行手机（一加、OPPO、小米等）默认没有它，英语识别和英音朗读都靠它。装好后回来点"重置识别方式"。
            </li>
            <li>
              下载离线包：手机 <b>设置</b> → 搜索"<b>语音输入</b>"或"<b>离线语音识别</b>" → 下载 <b>English (US)</b>，要英音再下载{" "}
              <b>English (UK)</b>。
            </li>
            <li>朗读没声音：在上面"管理朗读语音"里安装英语语音数据。</li>
            <li>第一次跟读时，记得允许麦克风权限。</li>
          </ol>
        </details>
      </section>

      {isNative && <Backups data={data} />}
      <section className="group about">
        <h2>关于</h2>
        <p>
          Echo 跟读：听句子 → 跟读 → 打分 0–5，并标出要练的词。默认使用内置离线引擎和本地词典。切换到系统语音服务后可能联网。
        </p>
        <p className="note">
          评分看的是"识别出的词是否和原句一致"，能发现读错、漏读的词，但不能像音素级评分那样细评口音。练习方式参考了开源项目
          Mimora（MIT 许可）。句库例句与翻译来自词光 Word Atlas（designfuchen/word-atlas），按 CC BY 4.0 许可使用。
        </p>
        {confirmReset ? (
          <button className="btn danger" onClick={async () => {
            setConfirmReset(false);
            try { if (isNative) { await files.clearAudio(); await forgetRecording(); } reset(); }
            catch { alert("清理未完成，请检查设备空间并重试"); }
          }}>
            确认清空学习记录、还原点和全部录音
          </button>
        ) : (
          <button className="btn ghost" onClick={() => setConfirmReset(true)}>
            清空学习记录和录音
          </button>
        )}
      </section>
    </div>
  );
}

function Toggle({ label, hint, on, set }: { label: string; hint?: string; on: boolean; set: (v: boolean) => void }) {
  return (
    <button className="toggle" onClick={() => set(!on)} role="switch" aria-checked={on}>
      <span>
        {label}
        {hint && <small>{hint}</small>}
      </span>
      <i className={on ? "on" : ""} />
    </button>
  );
}
