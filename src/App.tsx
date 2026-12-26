import { useEffect, useRef, useState } from "react";
import { registerPlugin } from "@capacitor/core";
import { App as NativeApp } from "@capacitor/app";
import { cancelListening, isNative, setPlaybackLevels, setEngine, setModelVoices, stopSpeaking } from "./lib/speech";
import { handleBack, pending } from "./lib/back";
import { lessonOrder } from "./lib/lessonOrder";
import { useData } from "./lib/store";
import Speaking from "./screens/Speaking";
import Practice from "./screens/Practice";
import Texts from "./screens/Texts";
import Words from "./screens/Words";
import SettingsScreen from "./screens/Settings";
import { Icon } from "./Icon";

export type Tab = "practice" | "speaking" | "texts" | "words" | "settings";

const TABS: { id: Tab; label: string; icon: Parameters<typeof Icon>[0]["name"] }[] = [
  { id: "practice", label: "跟读", icon: "mic" },
  { id: "speaking", label: "实战", icon: "chat" },
  { id: "texts", label: "课程", icon: "book" },
  { id: "words", label: "词汇", icon: "target" },
  { id: "settings", label: "设置", icon: "sliders" },
];

const display = registerPlugin<{ keepScreenOn(options: {enabled: boolean}): Promise<void> }>("EchoDisplay");

export default function App() {
  const store = useData();
  const keepScreenOn = store.data.settings.keepScreenOn !== false;
  const [displayError, setDisplayError] = useState(false);
  useEffect(() => {
    if (!isNative) return;
    let active = true;
    display.keepScreenOn({ enabled: keepScreenOn }).then(
      () => { if (active) setDisplayError(false); },
      () => { if (active) setDisplayError(true); },
    );
    return () => { active = false; };
  }, [keepScreenOn]);
  const [tab, setTab] = useState<Tab>("practice");
  const [lesson, setLesson] = useState<string>();
  function openScene(id: string) {
    setLesson(id);
    setTab("speaking");
  }
  useEffect(() => { if (tab !== "speaking") setLesson(undefined); }, [tab]);
  setPlaybackLevels(store.data.settings.modelVolume,store.data.settings.replayVolume);
  setEngine(store.data.settings.engine);
  setModelVoices(store.data.settings.modelVoice);
  const tabRef = useRef(tab);
  tabRef.current = tab;
  const dataRef = useRef(store.data);
  dataRef.current = store.data;

  useEffect(() => {
    function back() {
      if (handleBack()) return;
      // Back from practice opens the course list of the current lesson, so another chapter is one tap away.
      if (tabRef.current === "practice") {
        void stopSpeaking();
        void cancelListening();
        const d = dataRef.current;
        pending.courseGroup = lessonOrder(d.texts.find((t) => t.id === d.currentId))?.group;
        setTab("texts");
      } else if (tabRef.current === "texts") {
        if (isNative) NativeApp.minimizeApp();
      } else setTab("practice");
    }
    if (!isNative) {
      // Browser preview: Escape stands in for the Android back gesture.
      const key = (e: KeyboardEvent) => {
        if (e.key === "Escape" && !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)) back();
      };
      addEventListener("keydown", key);
      return () => removeEventListener("keydown", key);
    }
    const sub = NativeApp.addListener("backButton", back);
    return () => {
      sub.then((s) => s.remove());
    };
  }, []);

  return (
    <div className="app">
      <main className="screen" key={tab}>
        {displayError && tab === "settings" && <p role="alert" className="error">屏幕常亮设置未生效，请重新打开应用。</p>}
        {store.saveError && <p role="alert" className="error">{store.saveError}</p>}
        {tab === "practice" && <Practice store={store} go={setTab} />}
        {tab === "speaking" && <Speaking store={store} go={setTab} initialLesson={lesson} />}
        {tab === "texts" && <Texts store={store} go={setTab} openScene={openScene} />}
        {tab === "words" && <Words store={store} go={setTab} openScene={openScene} />}
        {tab === "settings" && <SettingsScreen store={store} />}
      </main>
      <nav className="tabs">
        {TABS.map((t) => (
          <button key={t.id} className={tab === t.id ? "tab on" : "tab"} onClick={() => setTab(t.id)}>
            <Icon name={t.icon} />
            <span>{t.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
