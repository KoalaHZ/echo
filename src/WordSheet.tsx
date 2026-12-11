import { useEffect, useState } from "react";
import { Icon } from "./Icon";
import { lookup, type Lookup } from "./lib/dict";

/** Bottom sheet shown when a word in the sentence is tapped: phonetics, meaning, listen, star. */
export default function WordSheet({
  text,
  heard,
  starred,
  onSpeak,
  onStar,
  onClose,
}: {
  text: string;
  heard?: string;
  starred: boolean;
  onSpeak: (word: string, slow: boolean) => void;
  onStar: () => void;
  onClose: () => void;
}) {
  const [info, setInfo] = useState<Lookup | null>(null);

  useEffect(() => {
    let live = true;
    setInfo(null);
    lookup(text).then((r) => live && setInfo(r));
    return () => {
      live = false;
    };
  }, [text]);

  const word = info?.word ?? text.replace(/^[^\w']+|[^\w']+$/g, "");

  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet" onClick={(e) => e.stopPropagation()} role="dialog" aria-label={`${word} 释义`}>
        <div className="sheet-grip" />
        <header>
          <div>
            <h2 lang="en">{word}</h2>
            {info?.base && (
              <p className="base">
                原形 <b lang="en">{info.base}</b>
              </p>
            )}
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="关闭">
            <Icon name="close" />
          </button>
        </header>
        {info === null ? (
          <p className="sheet-loading">查询中…</p>
        ) : (
          <>
            {info.ipa && <p className="ipa">/{info.ipa}/</p>}
            {info.meanings.length > 0 ? (
              <ul className="meanings">
                {info.meanings.map((m, i) => (
                  <li key={i}>{m}</li>
                ))}
              </ul>
            ) : (
              <p className="sheet-loading">没有查到这个词{info.source === "none" ? "（离线词典没有收录，联网后可再试）" : ""}。</p>
            )}
            {info.source === "online" && <p className="note">来自在线词典（英文释义）</p>}
          </>
        )}
        {heard && (
          <p className="heard-as">
            你读成了 <b lang="en">{heard}</b>
          </p>
        )}
        <div className="sheet-actions">
          <button className="btn ghost" onClick={() => onSpeak(word, false)}>
            <Icon name="speaker" size={18} /> 听
          </button>
          <button className="btn ghost" onClick={() => onSpeak(word, true)}>
            <Icon name="turtle" size={18} /> 慢速
          </button>
          <button className={`btn ${starred ? "primary" : "ghost"}`} onClick={onStar}>
            {starred ? "已加入易错词" : "加入易错词"}
          </button>
        </div>
      </div>
    </div>
  );
}
