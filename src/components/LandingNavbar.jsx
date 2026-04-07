import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, Shield, X } from "lucide-react";
import { useAppPreferences } from "../context/AppPreferencesContext";
import ThemeToggle from "./ThemeToggle";
import "./LandingNavbar.css";

export default function LandingNavbar({
  navLinks,
  loginLabel,
  registerLabel,
}) {
  const [open, setOpen] = useState(false);
  const { language, toggleLanguage } = useAppPreferences();

  return (
    <header className="landing-navbar sticky top-0 z-30 border-b border-slate-200/70 bg-white/85 backdrop-blur dark:border-slate-800/80 dark:bg-slate-950/85">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <a href="#home" className="inline-flex items-center gap-2 text-slate-900 dark:text-slate-100">
          <span className="rounded-lg bg-blue-600 p-2 text-white">
            <Shield className="h-4 w-4" />
          </span>
          <span className="text-sm font-semibold sm:text-base">PCB Vision</span>
        </a>

        <nav className="hidden items-center gap-6 md:flex">
          {navLinks.map((link) => (
              <a key={link.label} href={link.href} className="text-sm font-medium text-slate-600 transition hover:text-slate-900 dark:text-slate-300 dark:hover:text-slate-100">
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <ThemeToggle compact />
          <button
            type="button"
            onClick={toggleLanguage}
            className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:text-slate-300"
          >
            {language === "fr" ? "EN" : "FR"}
          </button>
          <Link to="/login" className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800">
            {loginLabel}
          </Link>
          <Link to="/register" className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-blue-700">
            {registerLabel}
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="rounded-lg border border-slate-200 p-2 text-slate-600 dark:border-slate-700 dark:text-slate-300 md:hidden"
          aria-label="Toggle menu"
        >
          {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {open ? (
        <div className="border-t border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-950 md:hidden">
          <div className="space-y-2">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={() => setOpen(false)}
                className="block rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                {link.label}
              </a>
            ))}
            <div className="grid grid-cols-2 gap-2 pt-2">
              <Link to="/login" className="rounded-lg border border-slate-300 px-3 py-2 text-center text-sm font-medium text-slate-700 dark:border-slate-700 dark:text-slate-200">
                {loginLabel}
              </Link>
              <Link to="/register" className="rounded-lg bg-blue-600 px-3 py-2 text-center text-sm font-medium text-white">
                {registerLabel}
              </Link>
            </div>
            <ThemeToggle className="mt-2 w-full text-xs font-semibold" />
            <button
              type="button"
              onClick={toggleLanguage}
              className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-center text-xs font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200"
            >
              {language === "fr" ? "Switch to English" : "Passer en francais"}
            </button>
          </div>
        </div>
      ) : null}
    </header>
  );
}
