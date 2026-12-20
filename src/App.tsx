import { useEffect, useRef, useState } from "react";
import { App as NativeApp } from "@capacitor/app";
import { isNative, setEngine, setModelVoices } from "./lib/speech";
import { handleBack } from "./lib/back";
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

export default function App() {
  const store = useData();
  const [tab, setTab] = useState<Tab>("practice");
  const [lesson, setLesson] = useState<string>();
  function openScene(id: string) {
    setLesson(id);
    setTab("speaking");
  }
  useEffect(() => { if (tab !== "speaking") setLesson(undefined); }, [tab]);
  setEngine(store.data.settings.engine);
  setModelVoices(store.data.settings.modelVoice);
  const tabRef = useRef(tab);
  tabRef.current = tab;

  useEffect(() => {
    if (!isNative) return;
    const sub = NativeApp.addListener("backButton", () => {
      if (handleBack()) return;
      if (tabRef.current !== "practice") setTab("practice");
      else NativeApp.minimizeApp();
    });
    return () => {
      sub.then((s) => s.remove());
    };
  }, []);

  return (
    <div className="app">
      <main className="screen" key={tab}>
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
