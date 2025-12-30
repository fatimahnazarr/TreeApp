import React from "react";
import { useLanguage } from "./LanguageContext";

export default function LanguageSwitch({ style }) {
  const { lang, toggleLang } = useLanguage();

  return (
    <button
      onClick={toggleLang}
      aria-label="Switch language"
      title={lang === "en" ? "العربية" : "English"}
      style={{
        padding: "6px 10px",
        borderRadius: "8px",
        border: "none",
        cursor: "pointer",
        background: "transparent",
        color: "var(--text-color)",
        fontWeight: "600",
        ...style,
      }}
    >
      {lang === "en" ? "ع" : "EN"}
    </button>
  );
}
