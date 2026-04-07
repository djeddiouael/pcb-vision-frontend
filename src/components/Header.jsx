import { getUser } from "../services/auth";
import { Bell, Languages, Menu, Search, UserCircle } from "lucide-react";
import { useAppPreferences } from "../context/AppPreferencesContext";
import ThemeToggle from "./ThemeToggle";
import "./Header.css";

export default function Header({ onMenuClick }) {
  const user = getUser();
  const { language, toggleLanguage } = useAppPreferences();
  const text = language === "fr"
    ? { welcome: "Bon retour", search: "Rechercher...", langShort: "EN" }
    : { welcome: "Welcome back", search: "Search...", langShort: "FR" };

  return (
    <header className="app-header sticky top-0 z-20 border-b border-slate-200/70 bg-white/90 px-4 py-3 dark:border-slate-800/80 dark:bg-slate-900/80 sm:px-6">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onMenuClick}
            className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div>
            <p className="text-sm text-slate-500 dark:text-slate-400">{text.welcome}</p>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 sm:text-lg">
              {user?.nom || "Utilisateur"}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <div className="header-search-chip hidden items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-800 sm:flex">
            <Search className="h-4 w-4 text-slate-400 dark:text-slate-500" />
            <span className="text-xs text-slate-400 dark:text-slate-500">{text.search}</span>
          </div>
          <button
            type="button"
            onClick={toggleLanguage}
            className="header-icon-btn rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            aria-label="Toggle language"
            title={language === "fr" ? "Switch to English" : "Passer en francais"}
          >
            <span className="inline-flex items-center gap-1 text-xs font-semibold">
              <Languages className="h-3.5 w-3.5" />
              {text.langShort}
            </span>
          </button>
          <ThemeToggle compact className="header-icon-btn" />
          <button
            type="button"
            className="header-icon-btn rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <Bell className="h-4 w-4" />
          </button>
          <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900">
            <UserCircle className="h-7 w-7 text-slate-500 dark:text-slate-300" />
            <div className="hidden text-xs sm:block">
              <p className="font-medium text-slate-800 dark:text-slate-100">{user?.nom}</p>
              <p className="text-slate-500 dark:text-slate-400">{user?.email}</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}