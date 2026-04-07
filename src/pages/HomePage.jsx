import { useMemo } from "react";
import { Link } from "react-router-dom";
import {
  UploadCloud,
  ScanLine,
  History,
  LayoutDashboard,
  CheckCircle2,
  ChevronRight,
  ShieldCheck,
  CircleAlert,
  CircleCheckBig,
  Info,
  Users,
  Activity,
  Database,
} from "lucide-react";
import LandingNavbar from "../components/LandingNavbar";
import FeatureCard from "../components/FeatureCard";
import LandingFooter from "../components/LandingFooter";
import { useAppPreferences } from "../context/AppPreferencesContext";
import "./HomePage.css";

const DICT = {
  fr: {
    nav: [
      { label: "Accueil", href: "#home" },
      { label: "Fonctionnalites", href: "#features" },
      { label: "Avantages", href: "#benefits" },
    ],
    login: "Se connecter",
    register: "Creer un compte",
    heroBadge: "Plateforme IA Qualite",
    heroTitle: "Detectez les defauts PCB plus vite, avec plus de confiance.",
    heroText:
      "Une plateforme SaaS moderne pour l'analyse automatique de cartes electroniques, le suivi des resultats et la supervision qualite en equipe.",
    statusTitle: "Statut actuel de l'application",
    status: [
      { label: "API Backend", value: "Actif", tone: "success", icon: Activity, hint: "Service principal en ligne" },
      { label: "Utilisateurs", value: "128", tone: "info", icon: Users, hint: "Comptes actifs sur la plateforme" },
      { label: "Analyses", value: "2,846", tone: "info", icon: Database, hint: "Analyses completes au total" },
    ],
    featuresTitle: "Fonctionnalites cle",
    featuresSubtitle: "Un parcours complet, de l'upload image a l'analyse exploitable pour vos decisions qualite.",
    features: [
      { icon: UploadCloud, title: "Upload PCB simplifie", description: "Glissez-deposez vos images PCB et lancez une analyse en quelques secondes." },
      { icon: ScanLine, title: "Detection intelligente", description: "Moteur IA optimise pour identifier rapidement les defauts critiques et mineurs." },
      { icon: History, title: "Historique traçable", description: "Retrouvez vos analyses precedentes, comparez les resultats et suivez la qualite." },
      { icon: LayoutDashboard, title: "Dashboard professionnel", description: "Visualisez les indicateurs cle, les tendances et l'etat du systeme en temps reel." },
    ],
    notices: [
      { title: "Mode detection", text: "Le modele IA est operationnel et traite les nouvelles images en temps reel.", tone: "success", icon: CircleCheckBig },
      { title: "Bonne pratique", text: "Pour une meilleure precision, utilisez des images nettes et bien eclairees.", tone: "warning", icon: CircleAlert },
    ],
    benefitsTitle: "Pourquoi les equipes l'adoptent",
    benefitsText:
      "Concue pour les environnements industriels exigeants, la plateforme offre lisibilite, rapidite et actions concretes sur les anomalies detectees.",
    benefits: [
      "Reduction du temps d'inspection manuelle",
      "Meilleure traçabilite des analyses",
      "Workflow unifie pour equipes QA et production",
    ],
    feedbackLabel: "Retour client",
    feedbackQuote:
      '"Notre cycle de verification est devenu plus rapide et plus fiable. Les resultats sont clairs et faciles a partager avec l\'equipe de production."',
    feedbackAuthor: "QA Lead, Electronics Manufacturing",
    ctaTitle: "Pret a moderniser votre controle qualite PCB ?",
    ctaText: "Creez un compte en quelques secondes et commencez vos premieres analyses avec un dashboard professionnel.",
    ctaPrimary: "Commencer",
    ctaSecondary: "Se connecter",
    copyright: "© 2026 PCB Vision. Tous droits reserves.",
    footerLinks: [
      { label: "Confidentialite", href: "#" },
      { label: "Conditions", href: "#" },
      { label: "Contact", href: "#" },
    ],
    previewStatus: "Modele actif et sain",
  },
  en: {
    nav: [
      { label: "Home", href: "#home" },
      { label: "Features", href: "#features" },
      { label: "Benefits", href: "#benefits" },
    ],
    login: "Login",
    register: "Register",
    heroBadge: "AI Quality Platform",
    heroTitle: "Detect PCB defects faster, with greater confidence.",
    heroText:
      "A modern SaaS platform for automated PCB analysis, result tracking, and team quality supervision.",
    statusTitle: "Current application status",
    status: [
      { label: "Backend API", value: "Active", tone: "success", icon: Activity, hint: "Main service is online" },
      { label: "Users", value: "128", tone: "info", icon: Users, hint: "Active accounts on the platform" },
      { label: "Analyses", value: "2,846", tone: "info", icon: Database, hint: "Completed analyses in total" },
    ],
    featuresTitle: "Core features",
    featuresSubtitle: "A complete workflow from image upload to actionable quality insights.",
    features: [
      { icon: UploadCloud, title: "Simple PCB upload", description: "Drag and drop PCB images and launch analysis in seconds." },
      { icon: ScanLine, title: "Smart detection", description: "AI engine optimized to identify critical and minor defects quickly." },
      { icon: History, title: "Traceable history", description: "Review previous analyses, compare results, and track quality trends." },
      { icon: LayoutDashboard, title: "Professional dashboard", description: "Visualize key metrics, trends, and system health in real time." },
    ],
    notices: [
      { title: "Detection mode", text: "The AI model is operational and processes incoming images in real time.", tone: "success", icon: CircleCheckBig },
      { title: "Best practice", text: "For higher accuracy, use clear and well-lit PCB images.", tone: "warning", icon: CircleAlert },
    ],
    benefitsTitle: "Why teams adopt it",
    benefitsText:
      "Designed for demanding industrial environments, the platform offers clarity, speed, and actionable insights on detected anomalies.",
    benefits: [
      "Reduced manual inspection time",
      "Improved analysis traceability",
      "Unified workflow for QA and production teams",
    ],
    feedbackLabel: "Client feedback",
    feedbackQuote:
      '"Our verification cycle became faster and more reliable. Results are clear and easy to share with the production team."',
    feedbackAuthor: "QA Lead, Electronics Manufacturing",
    ctaTitle: "Ready to modernize your PCB quality control?",
    ctaText: "Create your account in seconds and start your first analyses with a professional dashboard.",
    ctaPrimary: "Get Started",
    ctaSecondary: "Login",
    copyright: "© 2026 PCB Vision. All rights reserved.",
    footerLinks: [
      { label: "Privacy", href: "#" },
      { label: "Terms", href: "#" },
      { label: "Contact", href: "#" },
    ],
    previewStatus: "Model active and healthy",
  },
};

export default function HomePage() {
  const { language } = useAppPreferences();
  const t = useMemo(() => DICT[language], [language]);

  return (
    <div id="home" className="landing-page bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <LandingNavbar
        navLinks={t.nav}
        loginLabel={t.login}
        registerLabel={t.register}
      />

      <main>
        <section className="relative overflow-hidden">
          <div className="landing-grid-glow pointer-events-none absolute inset-0"></div>
          <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 pb-20 pt-14 sm:px-6 lg:grid-cols-2 lg:items-center lg:px-8 lg:pt-20">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 dark:border-blue-900/60 dark:bg-blue-950/40 dark:text-blue-300">
                <ShieldCheck className="h-3.5 w-3.5" />
                {t.heroBadge}
              </span>
              <h1 className="mt-4 text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-5xl">
                {t.heroTitle}
              </h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">{t.heroText}</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
                >
                  {t.login}
                  <ChevronRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  {t.register}
                </Link>
              </div>
            </div>

            <div className="hero-visual rounded-3xl border border-slate-200 bg-white p-6 shadow-lg dark:border-slate-800 dark:bg-slate-900">
              <div className="rounded-2xl border border-slate-200 bg-slate-900 p-5 text-slate-100 dark:border-slate-700">
                <p className="text-xs uppercase tracking-wide text-slate-400">Live Analysis Preview</p>
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-slate-800 p-3">
                    <p className="text-xs text-slate-400">Precision</p>
                    <p className="mt-1 text-2xl font-semibold">98.2%</p>
                  </div>
                  <div className="rounded-xl bg-slate-800 p-3">
                    <p className="text-xs text-slate-400">Latency</p>
                    <p className="mt-1 text-2xl font-semibold">0.48s</p>
                  </div>
                </div>
                <div className="mt-4 rounded-xl bg-slate-800 p-3">
                  <p className="text-xs text-slate-400">Detection status</p>
                  <p className="mt-2 inline-flex items-center gap-2 rounded-full bg-emerald-400/15 px-2.5 py-1 text-xs text-emerald-300">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {t.previewStatus}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto w-full max-w-7xl px-4 pb-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-5">
            <div className="mb-3 flex items-center gap-2">
              <Info className="h-4 w-4 text-blue-600" />
              <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-700 dark:text-slate-300">
                {t.statusTitle}
              </h2>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {t.status.map((item) => (
                <article
                  key={item.label}
                  title={item.hint}
                  className={`rounded-xl border p-3 ${
                    item.tone === "success"
                      ? "border-emerald-200 bg-emerald-50 dark:border-emerald-900/60 dark:bg-emerald-950/30"
                      : "border-blue-200 bg-blue-50 dark:border-blue-900/60 dark:bg-blue-950/30"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-medium text-slate-600 dark:text-slate-300">{item.label}</p>
                    <item.icon className="h-4 w-4 text-slate-500 dark:text-slate-400" />
                  </div>
                  <p className="mt-2 text-xl font-semibold text-slate-900 dark:text-slate-100">{item.value}</p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{item.hint}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="features" className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">{t.featuresTitle}</h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 sm:text-base">{t.featuresSubtitle}</p>
          </div>
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {t.features.map((feature) => (
              <FeatureCard
                key={feature.title}
                icon={feature.icon}
                title={feature.title}
                description={feature.description}
              />
            ))}
          </div>
        </section>

        <section className="mx-auto w-full max-w-7xl px-4 pb-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {t.notices.map((notice) => (
              <article
                key={notice.title}
                className={`rounded-2xl border p-4 shadow-sm ${
                  notice.tone === "success"
                    ? "border-emerald-200 bg-emerald-50/70 dark:border-emerald-900/50 dark:bg-emerald-950/20"
                    : "border-amber-200 bg-amber-50/80 dark:border-amber-900/50 dark:bg-amber-950/20"
                }`}
              >
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 rounded-lg bg-white/80 p-1.5 dark:bg-slate-800/70">
                    <notice.icon className="h-4 w-4 text-slate-700 dark:text-slate-200" />
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{notice.title}</h3>
                    <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">{notice.text}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="benefits" className="border-y border-slate-200 bg-white/70 dark:border-slate-800 dark:bg-slate-900/40">
          <div className="mx-auto grid w-full max-w-7xl gap-8 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:items-center lg:px-8">
            <div>
              <h3 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">{t.benefitsTitle}</h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">{t.benefitsText}</p>
              <ul className="mt-5 space-y-3">
                {t.benefits.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-600" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs uppercase tracking-wide text-slate-400 dark:text-slate-500">{t.feedbackLabel}</p>
              <blockquote className="mt-3 text-base leading-relaxed text-slate-700 dark:text-slate-300">{t.feedbackQuote}</blockquote>
              <p className="mt-4 text-sm font-medium text-slate-900 dark:text-slate-100">{t.feedbackAuthor}</p>
            </div>
          </div>
        </section>

        <section className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="cta-panel rounded-3xl border border-blue-200 bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-10 text-center text-white shadow-lg">
            <h3 className="text-2xl font-semibold sm:text-3xl">{t.ctaTitle}</h3>
            <p className="mx-auto mt-3 max-w-2xl text-sm text-blue-100 sm:text-base">{t.ctaText}</p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/register"
                className="rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-blue-700 transition hover:bg-blue-50"
              >
                {t.ctaPrimary}
              </Link>
              <Link
                to="/login"
                className="rounded-xl border border-white/40 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20"
              >
                {t.ctaSecondary}
              </Link>
            </div>
          </div>
        </section>
      </main>

      <LandingFooter copyrightText={t.copyright} footerLinks={t.footerLinks} />
    </div>
  );
}