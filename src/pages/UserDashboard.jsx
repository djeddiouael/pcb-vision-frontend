import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Upload, Clock, CheckCircle, AlertTriangle, ArrowRight } from "lucide-react";
import api from "../services/api";
import PageShell from "../components/PageShell";
import { useAppPreferences } from "../context/AppPreferencesContext";

export default function UserDashboard() {
  const { language } = useAppPreferences();
  const t = language === "fr"
    ? {
        title: "Dashboard",
        subtitle: "Suivez vos analyses PCB et accedez rapidement aux actions frequentes.",
        total: "Total analyses",
        defects: "Defauts detectes",
        successRate: "Taux de reussite",
        newAnalysis: "Nouvelle analyse",
        newAnalysisDesc: "Telechargez une image PCB pour detecter les defauts.",
        start: "Commencer",
        recent: "Dernieres analyses",
        loading: "Chargement...",
        none: "Aucune analyse effectuee",
        first: "Commencer votre premiere analyse",
        noDefect: "Aucun defaut",
        defectSuffix: "defauts",
      }
    : {
        title: "Dashboard",
        subtitle: "Track your PCB analyses and quickly access frequent actions.",
        total: "Total analyses",
        defects: "Detected defects",
        successRate: "Success rate",
        newAnalysis: "New analysis",
        newAnalysisDesc: "Upload a PCB image to detect defects.",
        start: "Start",
        recent: "Recent analyses",
        loading: "Loading...",
        none: "No analysis yet",
        first: "Start your first analysis",
        noDefect: "No defect",
        defectSuffix: "defects",
      };
  const [stats, setStats] = useState({
    totalAnalyses: 0,
    totalDefauts: 0,
    tauxReussite: 0,
  });
  const [recentAnalyses, setRecentAnalyses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await api.get("/user/dashboard");
      setStats(response.data.stats);
      setRecentAnalyses(response.data.recentAnalyses);
    } catch (error) {
      console.error("Erreur chargement dashboard:", error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    { title: t.total,      value: stats.totalAnalyses,     icon: Clock,         mod: "blue" },
    { title: t.defects,    value: stats.totalDefauts,      icon: AlertTriangle, mod: "yellow" },
    { title: t.successRate, value: `${stats.tauxReussite}%`, icon: CheckCircle,   mod: "green" },
  ];

  return (
    <PageShell
      title={t.title}
      subtitle={t.subtitle}
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {loading
          ? Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="h-[104px] animate-pulse rounded-2xl border border-slate-200 bg-white p-5 shadow-sm" />
            ))
          : statCards.map((card, index) => (
          <div key={index} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">{card.title}</p>
                <p className="mt-1 text-2xl font-semibold text-slate-900">{card.value}</p>
              </div>
              <div
                className={`rounded-xl p-2.5 ${
                  card.mod === "blue"
                    ? "bg-blue-500"
                    : card.mod === "yellow"
                    ? "bg-amber-500"
                    : "bg-emerald-500"
                }`}
              >
                <card.icon size={20} color="white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-4 rounded-2xl border border-blue-100 bg-gradient-to-r from-blue-50 via-indigo-50 to-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">{t.newAnalysis}</h2>
          <p className="text-sm text-slate-600">{t.newAnalysisDesc}</p>
        </div>
        <Link
          to="/upload"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
        >
          <Upload size={16} />
          {t.start}
        </Link>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-5 py-4">
          <h2 className="text-base font-semibold text-slate-900">{t.recent}</h2>
        </div>
        <div className="p-2 sm:p-3">
          {loading ? (
            <p className="p-6 text-center text-sm text-slate-500">{t.loading}</p>
          ) : recentAnalyses.length === 0 ? (
            <div className="space-y-2 p-6 text-center">
              <p className="text-sm text-slate-500">{t.none}</p>
              <Link to="/upload" className="text-sm font-medium text-blue-600 hover:text-blue-700">
                {t.first}
              </Link>
            </div>
          ) : (
            <div className="space-y-2">
              {recentAnalyses.map((analyse) => (
                <div
                  key={analyse.id}
                  className="flex items-center justify-between rounded-xl border border-transparent p-3 transition hover:border-slate-200 hover:bg-slate-50"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <img src={analyse.thumbnail} alt="PCB" className="h-12 w-12 rounded-lg object-cover" />
                    <div>
                      <p className="truncate text-sm font-medium text-slate-800">{analyse.date}</p>
                      <div className="mt-1 flex items-center gap-2">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                            analyse.nbDefauts > 0
                              ? "bg-amber-100 text-amber-700"
                              : "bg-emerald-100 text-emerald-700"
                          }`}
                        >
                          {analyse.nbDefauts > 0 ? `${analyse.nbDefauts} ${t.defectSuffix}` : t.noDefect}
                        </span>
                      </div>
                    </div>
                  </div>
                  <Link
                    to={`/result/${analyse.id}`}
                    className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                  >
                    <ArrowRight size={18} />
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </PageShell>
  );
}