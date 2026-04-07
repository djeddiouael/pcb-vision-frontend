import { useState, useEffect } from "react";
import { Users, FileImage, AlertTriangle, Cpu, TrendingUp, CheckCircle, XCircle, Activity } from "lucide-react";
import api from "../../services/api";
import PageShell from "../../components/PageShell";
import { useAppPreferences } from "../../context/AppPreferencesContext";
import "./AdminDashboard.css";

export default function AdminDashboard() {
  const { language } = useAppPreferences();
  const t = language === "fr"
    ? {
        title: "Tableau de bord administrateur",
        subtitle: "Vue globale des performances, des utilisateurs et des services.",
        users: "Utilisateurs",
        totalAnalyses: "Analyses totales",
        detectedDefects: "Defauts detectes",
        aiPrecision: "Precision IA",
        systemStatus: "Etat systeme",
        activeServices: "Services actifs",
        servicesStatus: "Etat des services",
        analyses7d: "Analyses (7 derniers jours)",
        topUsers: "Utilisateurs les plus actifs",
        analysesLabel: "analyses",
        userOps7d: "Operations utilisateurs (7 jours)",
        opsSummary: "Resume operations",
        totalUploads: "Uploads total",
        withDefects: "Analyses avec defauts",
        validAnalyses: "Analyses valides",
        modelQuality: "Qualite globale du modele IA",
        avgConfidence: "Confiance moyenne",
        potentialErrors: "Erreurs detection potentielles",
        avgTime: "Temps moyen traitement",
        recent: "Dernieres analyses",
        defectsSuffix: "defaut(s)",
        updated: "Mise a jour",
        defectDistribution: "Distribution des types de defauts",
        noDefectData: "Pas assez de donnees de defauts",
      }
    : {
        title: "Administrator dashboard",
        subtitle: "Global view of performance, users, and services.",
        users: "Users",
        totalAnalyses: "Total analyses",
        detectedDefects: "Detected defects",
        aiPrecision: "AI precision",
        systemStatus: "System status",
        activeServices: "Active services",
        servicesStatus: "Services status",
        analyses7d: "Analyses (last 7 days)",
        topUsers: "Most active users",
        analysesLabel: "analyses",
        userOps7d: "User operations (7 days)",
        opsSummary: "Operations summary",
        totalUploads: "Total uploads",
        withDefects: "Analyses with defects",
        validAnalyses: "Valid analyses",
        modelQuality: "Overall AI model quality",
        avgConfidence: "Average confidence",
        potentialErrors: "Potential detection errors",
        avgTime: "Average processing time",
        recent: "Recent analyses",
        defectsSuffix: "defect(s)",
        updated: "Updated",
        defectDistribution: "Defect type distribution",
        noDefectData: "Not enough defect data",
      };
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalAnalyses: 0,
    totalDefauts: 0,
    precisionIA: 0,
    tempsReponse: 0,
  });
  const [recentAnalyses, setRecentAnalyses] = useState([]);
  const [topUsers, setTopUsers] = useState([]);
  const [services, setServices] = useState({
    backend: true,
    iaService: true,
    database: true,
  });
  const [lastServiceCheck, setLastServiceCheck] = useState(new Date());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAdminData();
    const interval = setInterval(() => {
      refreshServiceStatus();
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const refreshServiceStatus = async () => {
    try {
      const servicesRes = await api.get("/admin/services-status");
      setServices(servicesRes.data);
      setLastServiceCheck(new Date());
    } catch (error) {
      console.error("Erreur verification services:", error);
    }
  };

  const fetchAdminData = async () => {
    try {
      const [statsRes, analysesRes, usersRes, servicesRes] = await Promise.all([
        api.get("/admin/stats"),
        api.get("/admin/recent-analyses"),
        api.get("/admin/top-users"),
        api.get("/admin/services-status"),
      ]);
      setStats(statsRes.data);
      setRecentAnalyses(analysesRes.data);
      setTopUsers(usersRes.data);
      setServices(servicesRes.data);
      setLastServiceCheck(new Date());
    } catch (error) {
      console.error("Erreur chargement admin dashboard:", error);
    } finally {
      setLoading(false);
    }
  };

  const kpiCards = [
    { title: t.users, value: stats.totalUsers, icon: Users, color: "bg-blue-500", change: "+12%" },
    { title: t.totalAnalyses, value: stats.totalAnalyses, icon: FileImage, color: "bg-green-500", change: "+8%" },
    { title: t.detectedDefects, value: stats.totalDefauts, icon: AlertTriangle, color: "bg-yellow-500", change: "+5%" },
    { title: t.aiPrecision, value: `${stats.precisionIA}%`, icon: Cpu, color: "bg-purple-500", change: "+2%" },
  ];

  const serviceCards = [
    { name: "Backend API", status: services.backend, icon: services.backend ? CheckCircle : XCircle, color: services.backend ? "text-green-500" : "text-red-500" },
    { name: "Service IA", status: services.iaService, icon: services.iaService ? CheckCircle : XCircle, color: services.iaService ? "text-green-500" : "text-red-500" },
    { name: "Base données", status: services.database, icon: services.database ? CheckCircle : XCircle, color: services.database ? "text-green-500" : "text-red-500" },
  ];
  const onlineServicesCount = Object.values(services).filter(Boolean).length;
  const totalServices = Object.keys(services).length || 3;
  const flattenedDefects = recentAnalyses.flatMap((analysis) => analysis.defauts || []);
  const avgModelConfidence = flattenedDefects.length
    ? flattenedDefects.reduce((acc, d) => acc + (d.confidence || 0), 0) / flattenedDefects.length
    : 0;
  const possibleDetectionErrors = flattenedDefects.filter((d) => (d.confidence || 0) < 0.6).length;
  const avgProcessingTime = recentAnalyses.length
    ? Math.round(
        recentAnalyses.reduce((acc, analysis) => acc + (analysis.processingTime || 0), 0) / recentAnalyses.length
      )
    : stats.tempsReponse || 0;
  const operationsStats = {
    uploads: stats.totalAnalyses || 0,
    withDefects: recentAnalyses.filter((a) => (a.nbDefauts || 0) > 0).length,
    validated: recentAnalyses.filter((a) => (a.nbDefauts || 0) === 0).length,
  };
  const weeklyOps = [
    { day: "L", upload: 16, review: 10, valid: 8 },
    { day: "M", upload: 19, review: 12, valid: 9 },
    { day: "M", upload: 14, review: 9, valid: 7 },
    { day: "J", upload: 22, review: 15, valid: 11 },
    { day: "V", upload: 26, review: 18, valid: 14 },
    { day: "S", upload: 18, review: 11, valid: 8 },
    { day: "D", upload: 12, review: 8, valid: 6 },
  ];
  const maxWeekly = Math.max(...weeklyOps.map((d) => d.upload), 1);
  const defectMap = flattenedDefects.reduce((acc, defect) => {
    const type = (defect.type || "autre").toLowerCase();
    acc[type] = (acc[type] || 0) + 1;
    return acc;
  }, {});
  const defectDistribution = Object.entries(defectMap).slice(0, 5);
  const maxDefectCount = Math.max(...defectDistribution.map(([, count]) => count), 1);

  return (
    <PageShell
      title={t.title}
      subtitle={t.subtitle}
    >

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {kpiCards.map((card, index) => (
          <div key={index} className="admin-kpi-card rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <div className={`${card.color} p-3 rounded-lg`}>
                <card.icon className="w-6 h-6 text-white" />
              </div>
              <span className="text-green-600 text-sm font-medium">{card.change}</span>
            </div>
            <p className="text-gray-500 text-sm">{card.title}</p>
            <p className="text-2xl font-bold text-gray-800">{card.value}</p>
          </div>
        ))}
        <div className="admin-kpi-card rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <div className="rounded-lg bg-slate-900 p-3">
              <Activity className="h-6 w-6 text-white" />
            </div>
            <span className="rounded-full bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-700">
              Live
            </span>
          </div>
          <p className="text-sm text-slate-500">{t.systemStatus}</p>
          <p className="text-2xl font-bold text-slate-900">
            {onlineServicesCount}/{totalServices}
          </p>
          <p className="mt-1 text-xs text-slate-500">{t.activeServices}</p>
        </div>
      </div>

      {/* Services Status */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <Cpu className="w-5 h-5" />
          {t.servicesStatus}
        </h2>
        <p className="mb-4 text-xs text-slate-500">
          {t.updated}: {lastServiceCheck.toLocaleTimeString()}
        </p>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {serviceCards.map((service, index) => (
            <div key={index} className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-3">
              <span className="font-medium text-gray-700">{service.name}</span>
              <service.icon className={`w-5 h-5 ${service.color}`} />
            </div>
          ))}
        </div>
      </div>

      {/* Graphiques simplifiés */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Analyses par jour */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            {t.analyses7d}
          </h3>
          <div className="h-48 flex items-end justify-between gap-2">
            {[12, 18, 15, 22, 28, 35, 42].map((value, i) => (
              <div key={i} className="flex-1 flex flex-col items-center">
                <div className="w-full bg-blue-500 rounded-t transition-all" style={{ height: `${(value / 50) * 100}%` }}></div>
                <span className="text-xs text-gray-500 mt-2">J{i+1}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Top utilisateurs */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <Users className="w-5 h-5" />
            {t.topUsers}
          </h3>
          <div className="space-y-3">
            {topUsers.map((user, index) => (
              <div key={index} className="flex items-center justify-between p-2 hover:bg-gray-50 rounded">
                <div className="flex items-center gap-3">
                  <span className="text-gray-400 w-6">{index + 1}</span>
                  <span className="font-medium text-gray-800">{user.nom}</span>
                </div>
                <span className="text-sm text-gray-500">{user.nbAnalyses} {t.analysesLabel}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
          <h3 className="mb-4 font-semibold text-gray-800">{t.userOps7d}</h3>
          <div className="flex h-56 items-end justify-between gap-2">
            {weeklyOps.map((item) => (
              <div key={item.day} className="flex flex-1 flex-col items-center">
                <div className="w-full rounded-t bg-blue-500/80" style={{ height: `${(item.upload / maxWeekly) * 100}%` }}></div>
                <div className="mt-2 text-[11px] text-slate-500">{item.day}</div>
              </div>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-3 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-blue-500"></span> Uploads</span>
            <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-amber-500"></span> Reviews</span>
            <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-emerald-500"></span> Validations</span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="mb-4 font-semibold text-gray-800">{t.opsSummary}</h3>
          <div className="space-y-3">
            <div className="rounded-xl bg-slate-50 p-3">
              <p className="text-xs text-slate-500">{t.totalUploads}</p>
              <p className="text-xl font-semibold text-slate-900">{operationsStats.uploads}</p>
            </div>
            <div className="rounded-xl bg-amber-50 p-3">
              <p className="text-xs text-amber-700">{t.withDefects}</p>
              <p className="text-xl font-semibold text-amber-900">{operationsStats.withDefects}</p>
            </div>
            <div className="rounded-xl bg-emerald-50 p-3">
              <p className="text-xs text-emerald-700">{t.validAnalyses}</p>
              <p className="text-xl font-semibold text-emerald-900">{operationsStats.validated}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="mb-4 font-semibold text-gray-800">{t.modelQuality}</h3>
        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs uppercase tracking-wide text-slate-500">{t.avgConfidence}</p>
            <p className="mt-2 text-2xl font-bold text-slate-900">{(avgModelConfidence * 100).toFixed(1)}%</p>
            <p className="mt-1 text-xs text-slate-500">Sur les analyses recentes</p>
          </div>
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
            <p className="text-xs uppercase tracking-wide text-amber-700">{t.potentialErrors}</p>
            <p className="mt-2 text-2xl font-bold text-amber-900">{possibleDetectionErrors}</p>
            <p className="mt-1 text-xs text-amber-700">Confiance &lt; 60%</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs uppercase tracking-wide text-slate-500">{t.avgTime}</p>
            <p className="mt-2 text-2xl font-bold text-slate-900">{avgProcessingTime} ms</p>
            <p className="mt-1 text-xs text-slate-500">Performance backend + modele</p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="mb-4 font-semibold text-gray-800">{t.defectDistribution}</h3>
        {defectDistribution.length === 0 ? (
          <p className="text-sm text-slate-500">{t.noDefectData}</p>
        ) : (
          <div className="space-y-3">
            {defectDistribution.map(([type, count]) => (
              <div key={type}>
                <div className="mb-1 flex items-center justify-between text-sm">
                  <span className="capitalize text-slate-700">{type}</span>
                  <span className="font-medium text-slate-600">{count}</span>
                </div>
                <div className="h-2 rounded-full bg-slate-100">
                  <div
                    className="h-2 rounded-full bg-indigo-500"
                    style={{ width: `${(count / maxDefectCount) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Dernières analyses */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b bg-gray-50 p-4">
          <h3 className="font-semibold text-gray-800">{t.recent}</h3>
        </div>
        <div className="divide-y">
          {recentAnalyses.slice(0, 5).map((analysis) => (
            <div key={analysis.id} className="p-4 flex items-center justify-between hover:bg-gray-50">
              <div className="flex items-center gap-3">
                <img src={analysis.thumbnail} alt="PCB" className="w-12 h-12 object-cover rounded" />
                <div>
                  <p className="font-medium text-gray-800">{analysis.userNom}</p>
                  <p className="text-sm text-gray-500">{analysis.date}</p>
                </div>
              </div>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                analysis.nbDefauts > 0 ? "bg-yellow-100 text-yellow-800" : "bg-green-100 text-green-800"
              }`}>
                {analysis.nbDefauts} {t.defectsSuffix}
              </span>
            </div>
          ))}
        </div>
      </div>
    </PageShell>
  );
}