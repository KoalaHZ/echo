import { useEffect, useState } from "react";
import { isNative, openVoiceInstall, recogniserAvailable, speak, type Accent } from "../lib/speech";
import type { Settings, useData } from "../lib/store";

type Store = ReturnType<typeof useData>;

export default function SettingsScreen({ store }: { store: Store }) {
  const { data, update, reset } = store;
  const s = data.settings;
  const [recOk, setRecOk] = useState<boolean | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    recogniserAvailable().then(setRecOk);
  }, []);

  const set = <K extends keyof Settings>(k: K, v: Settings[K]) =>
    update((d) => ({ ...d, settings: { ...d.settings, [k]: v } }));

  return (
    <div className="list-screen settings">
      <header className="screen-head">
        <h1>设置</h1>
      </header>

      <section className="group">
        <h2>口音</h2>
        <div className="seg">
          {(["en-US", "en-GB"] as Accent[]).map((a) => (
            <button key={a} className={s.accent === a ? "on" : ""} onClick={() => set("accent", a)}>
              {a === "en-US" ? "美音 American" : "英音 British"}
            </button>
          ))}
        </div>
        <p className="note">朗读和识别都用这个口音。</p>
      </section>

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
        <button className="btn ghost" onClick={() => speak("This is how fast I will read each sentence.", s.accent, s.rate)}>
          试听
        </button>
      </section>

      <section className="group">
        <Toggle label="切换句子时自动朗读" on={s.autoPlay} set={(v) => set("autoPlay", v)} />
        <Toggle label="显示中文翻译" hint="句库的句子带翻译和关键词" on={s.showZh} set={(v) => set("showZh", v)} />
        <Toggle label="长句拆成短句练" hint="超过 14 个词的句子在逗号处拆开" on={s.splitLong} set={(v) => set("splitLong", v)} />
        <Toggle
          label="优先离线识别"
          hint="不联网也能用，需要手机里有离线英语语音包"
          on={s.preferOffline}
          set={(v) => set("preferOffline", v)}
        />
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
        <details>
          <summary>识别不了或必须联网？</summary>
          <ol>
            <li>确认手机装有 Google 应用（或"Speech Services by Google"）。</li>
            <li>
              下载离线包：手机 <b>设置</b> → 搜索"<b>语音输入</b>"或"<b>离线语音识别</b>" → 下载 <b>English (US)</b>，要英音再下载{" "}
              <b>English (UK)</b>。
            </li>
            <li>朗读没声音：在上面"管理朗读语音"里安装英语语音数据。</li>
            <li>第一次跟读时，记得允许麦克风权限。</li>
          </ol>
        </details>
      </section>

      <section className="group about">
        <h2>关于</h2>
        <p>
          Echo 跟读：听句子 → 跟读 → 打分 0–5，并标出要练的词。识别和朗读都用手机自带的语音引擎；装了离线语音包就在手机本地识别，没装时手机的识别服务可能会联网。本应用不收集任何数据。
        </p>
        <p className="note">
          评分看的是"识别出的词是否和原句一致"，能发现读错、漏读的词，但不能像音素级评分那样细评口音。练习方式参考了开源项目
          Mimora（MIT 许可）。句库例句与翻译来自词光 Word Atlas（designfuchen/word-atlas），按 CC BY 4.0 许可使用。
        </p>
        {confirmReset ? (
          <button className="btn danger" onClick={() => (reset(), setConfirmReset(false))}>
            确认清空全部数据
          </button>
        ) : (
          <button className="btn ghost" onClick={() => setConfirmReset(true)}>
            清空全部数据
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
