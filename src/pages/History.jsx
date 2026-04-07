import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Search, Calendar, AlertTriangle, CheckCircle, Eye, Trash2 } from "lucide-react";
import api from "../services/api";
import PageShell from "../components/PageShell";

export default function History() {
  const [analyses, setAnalyses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("all");

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const response = await api.get("/history");
      setAnalyses(response.data);
    } catch (error) {
      console.error("Erreur chargement historique:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (confirm("Supprimer cette analyse ?")) {
      try {
        await api.delete(`/history/${id}`);
        setAnalyses(analyses.filter((a) => a.id !== id));
      } catch (error) {
        console.error("Erreur suppression:", error);
      }
    }
  };

  const filteredAnalyses = analyses.filter((analysis) => {
    const matchesSearch = analysis.date.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter =
      filterType === "all" ||
      (filterType === "defauts" && analysis.nbDefauts > 0) ||
      (filterType === "valide" && analysis.nbDefauts === 0);
    return matchesSearch && matchesFilter;
  });
  const withDefects = analyses.filter((analysis) => analysis.nbDefauts > 0).length;
  const validAnalyses = analyses.filter((analysis) => analysis.nbDefauts === 0).length;

  return (
    <PageShell
      title="Historique des analyses"
      subtitle="Consultez, filtrez et gerez les analyses precedentes."
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900">
          <p className="text-xs text-slate-500">Total analyses</p>
          <p className="mt-1 text-2xl font-semibold text-slate-900">{analyses.length}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900">
          <p className="text-xs text-slate-500">Avec defauts</p>
          <p className="mt-1 text-2xl font-semibold text-amber-600">{withDefects}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900">
          <p className="text-xs text-slate-500">Valides</p>
          <p className="mt-1 text-2xl font-semibold text-emerald-600">{validAnalyses}</p>
        </div>
      </div>

      {/* ===== FILTERS ===== */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="text"
            placeholder="Rechercher par date..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-4 text-sm focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-100 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:focus:ring-blue-900/40"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setFilterType("all")}
            className={`inline-flex items-center gap-1 rounded-xl px-3 py-2 text-sm font-medium transition ${
              filterType === "all" ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            }`}
          >
            Tous
          </button>
          <button
            onClick={() => setFilterType("defauts")}
            className={`inline-flex items-center gap-1 rounded-xl px-3 py-2 text-sm font-medium transition ${
              filterType === "defauts" ? "bg-amber-500 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            }`}
          >
            <AlertTriangle size={15} />
            Avec défauts
          </button>
          <button
            onClick={() => setFilterType("valide")}
            className={`inline-flex items-center gap-1 rounded-xl px-3 py-2 text-sm font-medium transition ${
              filterType === "valide" ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            }`}
          >
            <CheckCircle size={15} />
            Valides
          </button>
        </div>
      </div>

      {/* ===== LIST ===== */}
      <div className="space-y-3">
        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-24 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900"></div>
            ))}
          </div>
        ) : filteredAnalyses.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center dark:border-slate-600 dark:bg-slate-900">
            <p className="text-sm text-slate-500">Aucune analyse trouvee</p>
            <Link to="/upload" className="mt-2 inline-block text-sm font-medium text-blue-600 hover:text-blue-700">
              Lancer une nouvelle analyse
            </Link>
          </div>
        ) : (
          filteredAnalyses.map((analysis) => (
            <div key={analysis.id} className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-slate-600">
              <div className="flex min-w-0 items-center gap-3">
                <img
                  src={analysis.thumbnail}
                  alt="PCB"
                  className="h-14 w-14 rounded-xl object-cover"
                />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`rounded-full px-2 py-1 text-xs font-medium ${analysis.nbDefauts > 0 ? "bg-amber-100 text-amber-700" : "bg-emerald-100 text-emerald-700"}`}>
                      {analysis.nbDefauts > 0 ? `${analysis.nbDefauts} défaut(s)` : "Valide"}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                      <Calendar size={12} />
                      {analysis.date}
                    </span>
                  </div>
                  <p className="mt-1 truncate text-sm text-slate-600">
                    {analysis.nbDefauts > 0
                      ? analysis.defauts.map((d) => d.type).join(", ")
                      : "Aucun défaut détecté"}
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <Link to={`/result/${analysis.id}`} className="rounded-lg p-2 text-blue-600 transition hover:bg-blue-50">
                  <Eye size={18} />
                </Link>
                <button onClick={() => handleDelete(analysis.id)} className="rounded-lg p-2 text-rose-600 transition hover:bg-rose-50">
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </PageShell>
  );
}