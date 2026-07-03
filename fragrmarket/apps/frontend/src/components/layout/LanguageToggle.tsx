"use client";
import { useLangStore } from "@/store/useStore";

export function LanguageToggle() {
  const { lang, setLang } = useLangStore();

  return (
    <div className="flex items-center gap-0.5 rounded-full border border-gray-200 bg-white p-0.5" role="group" aria-label="Language">
      <button
        type="button"
        onClick={() => setLang("ru")}
        className={`flex items-center gap-1 rounded-full px-2 py-0.5 text-xs transition-colors ${lang === "ru" ? "bg-brand-100 text-brand-700 font-medium" : "text-gray-500 hover:text-gray-700"}`}
        aria-pressed={lang === "ru"}
        title="Русский"
      >
        <span className="text-base leading-none">🇷🇺</span>
        <span className="hidden sm:inline">RU</span>
      </button>
      <button
        type="button"
        onClick={() => setLang("ro")}
        className={`flex items-center gap-1 rounded-full px-2 py-0.5 text-xs transition-colors ${lang === "ro" ? "bg-brand-100 text-brand-700 font-medium" : "text-gray-500 hover:text-gray-700"}`}
        aria-pressed={lang === "ro"}
        title="Română"
      >
        <span className="text-base leading-none">🇷🇴</span>
        <span className="hidden sm:inline">RO</span>
      </button>
    </div>
  );
}
