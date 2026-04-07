import { Languages } from "lucide-react";
import { useAppPreferences } from "../context/AppPreferencesContext";
import ThemeToggle from "./ThemeToggle";

export default function AuthThemeToggle() {
  const { language, toggleLanguage } = useAppPreferences();

  return (
    <div className="auth-toggle-group">
      <button
        type="button"
        onClick={toggleLanguage}
        className="auth-theme-toggle"
        aria-label="Toggle language"
        title={language === "fr" ? "Switch to English" : "Passer en francais"}
      >
        <span className="inline-flex items-center gap-1 text-xs font-semibold">
          <Languages size={14} />
          {language === "fr" ? "EN" : "FR"}
        </span>
      </button>
      <ThemeToggle compact className="auth-theme-toggle" />
    </div>
  );
}
