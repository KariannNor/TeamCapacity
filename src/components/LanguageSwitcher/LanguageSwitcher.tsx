import { useTranslation } from "@/i18n";
import type { Locale } from "@/i18n";
import "./LanguageSwitcher.css";

const LANGUAGES: { code: Locale; label: string }[] = [
  { code: "nb", label: "NO" },
  { code: "en", label: "EN" },
];

export function LanguageSwitcher() {
  const { locale, setLocale } = useTranslation();

  return (
    <div className="language-switcher">
      {LANGUAGES.map((lang) => (
        <button
          key={lang.code}
          className={`language-switcher__btn ${locale === lang.code ? "language-switcher__btn--active" : ""}`}
          onClick={() => setLocale(lang.code)}
        >
          {lang.label}
        </button>
      ))}
    </div>
  );
}
