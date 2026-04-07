import { useState, useEffect, useMemo } from "react";
import { Search, Eye, Trash2, Download, ArrowUpDown } from "lucide-react";
import api from "../../services/api";
import { Link } from "react-router-dom";
import PageShell from "../../components/PageShell";
import LoadingState from "../../components/LoadingState";
import EmptyState from "../../components/EmptyState";
import ErrorState from "../../components/ErrorState";
import ConfirmModal from "../../components/ConfirmModal";
import { getApiErrorMessage } from "../../services/auth";
import "./AllAnalyses.css";

export default function AllAnalyses() {
  const [analyses, setAnalyses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [filterDefaut, setFilterDefaut] = useState("all");
  const [sortBy, setSortBy] = useState("date");
  const [sortDir, setSortDir] = useState("desc");
  const [page, setPage] = useState(1);
  const [selectedAnalysis, setSelectedAnalysis] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const pageSize = 8;

  useEffect(() => {
    fetchAnalyses();
  }, []);

  const fetchAnalyses = async () => {
    try {
      const response = await api.get("/admin/analyses");
      setAnalyses(response.data);
      setError("");
    } catch (error) {
      setError(getApiErrorMessage(error, "Erreur lors du chargement des analyses."));
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/admin/analyses/${id}`);
      fetchAnalyses();
    } catch (error) {
      console.error("Erreur:", error);
    }
  };

  const exportCSV = () => {
    // Logique export CSV
    alert("Export CSV en développement");
  };

  const filteredAnalyses = useMemo(
    () =>
      analyses.filter((a) => {
        const matchSearch =
          a.userNom.toLowerCase().includes(searchTerm.toLowerCase()) || a.date.includes(searchTerm);
        const matchDefaut =
          filterDefaut === "all" ||
          (filterDefaut === "defauts" && a.nbDefauts > 0) ||
          (filterDefaut === "valide" && a.nbDefauts === 0);
        return matchSearch && matchDefaut;
      }),
    [analyses, searchTerm, filterDefaut]
  );
  const sortedAnalyses = useMemo(() => {
    const list = [...filteredAnalyses];
    list.sort((a, b) => {
      const av = (a[sortBy] ?? "").toString().toLowerCase();
      const bv = (b[sortBy] ?? "").toString().toLowerCase();
      if (av < bv) return sortDir === "asc" ? -1 : 1;
      if (av > bv) return sortDir === "asc" ? 1 : -1;
      return 0;
    });
    return list;
  }, [filteredAnalyses, sortBy, sortDir]);
  const totalPages = Math.max(1, Math.ceil(sortedAnalyses.length / pageSize));
  const pagedAnalyses = useMemo(
    () => sortedAnalyses.slice((page - 1) * pageSize, page * pageSize),
    [sortedAnalyses, page]
  );
  const toggleSort = (field) => {
    if (sortBy === field) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
      return;
    }
    setSortBy(field);
    setSortDir("asc");
  };
  const confirmDelete = async () => {
    if (!selectedAnalysis) return;
    setDeleteLoading(true);
    try {
      await handleDelete(selectedAnalysis.id);
      setSelectedAnalysis(null);
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <PageShell
      title="Toutes les analyses"
      subtitle="Explorez les analyses de tous les utilisateurs."
      actions={
        <button onClick={exportCSV} className="flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-white hover:bg-green-700">
          <Download className="w-4 h-4" />
          Export CSV
        </button>
      }
    >

      {/* Filtres */}
      <div className="mb-6 rounded-xl bg-white p-4 shadow-sm dark:bg-slate-900">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 transform text-gray-400 dark:text-slate-500" />
            <input
              type="text"
              placeholder="Rechercher par utilisateur ou date..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-lg border py-2 pl-10 pr-4 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>
          <select value={filterDefaut} onChange={(e) => setFilterDefaut(e.target.value)} className="rounded-lg border bg-white px-4 py-2 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100">
            <option value="all">Toutes</option>
            <option value="defauts">Avec défauts</option>
            <option value="valide">Valides</option>
          </select>
        </div>
      </div>

      {!loading && !error && sortedAnalyses.length > 0 ? (
        <div className="overflow-hidden rounded-xl bg-white shadow-sm dark:bg-slate-900">
          <table className="w-full">
            <thead className="border-b bg-gray-50 dark:border-slate-700 dark:bg-slate-800">
              <tr>
                <th className="p-4 text-left">Aperçu</th>
                <th className="p-4 text-left">
                  <button onClick={() => toggleSort("userNom")} className="inline-flex items-center gap-1">
                    Utilisateur <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" />
                  </button>
                </th>
                <th className="p-4 text-left">
                  <button onClick={() => toggleSort("date")} className="inline-flex items-center gap-1">
                    Date <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" />
                  </button>
                </th>
                <th className="p-4 text-left">
                  <button onClick={() => toggleSort("nbDefauts")} className="inline-flex items-center gap-1">
                    Défauts <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" />
                  </button>
                </th>
                <th className="p-4 text-left">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {pagedAnalyses.map((a) => (
                <tr key={a.id} className="analyses-table-row hover:bg-gray-50 dark:hover:bg-slate-800/70">
                  <td className="p-4"><img src={a.thumbnail} alt="PCB" className="w-12 h-12 object-cover rounded" /></td>
                  <td className="p-4 font-medium">{a.userNom}</td>
                  <td className="p-4 text-sm text-gray-500 dark:text-slate-400">{a.date}</td>
                  <td className="p-4"><span className={`px-2 py-1 rounded-full text-xs ${a.nbDefauts > 0 ? "bg-yellow-100 text-yellow-800" : "bg-green-100 text-green-800"}`}>{a.nbDefauts} défaut(s)</span></td>
                  <td className="p-4">
                    <div className="flex gap-2">
                      <Link to={`/result/${a.id}`} className="rounded p-1 text-blue-600 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-900/20"><Eye className="w-4 h-4" /></Link>
                      <button onClick={() => setSelectedAnalysis(a)} className="rounded p-1 text-red-600 hover:bg-red-50 dark:text-rose-400 dark:hover:bg-rose-900/20"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
      {!loading && !error && sortedAnalyses.length > 0 ? (
        <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm dark:border-slate-700 dark:bg-slate-900">
          <p className="text-slate-500">
            Page {page}/{totalPages}
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="rounded-lg border border-slate-300 px-3 py-1.5 disabled:opacity-50"
            >
              Prec.
            </button>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="rounded-lg border border-slate-300 px-3 py-1.5 disabled:opacity-50"
            >
              Suiv.
            </button>
          </div>
        </div>
      ) : null}
      {loading ? <LoadingState label="Chargement des analyses..." /> : null}
      {!loading && error ? (
        <ErrorState
          message={error}
          action={
            <button
              type="button"
              onClick={fetchAnalyses}
              className="rounded-lg bg-rose-600 px-3 py-2 text-sm text-white hover:bg-rose-700"
            >
              Reessayer
            </button>
          }
        />
      ) : null}
      {!loading && !error && sortedAnalyses.length === 0 ? (
        <EmptyState
          title="Aucune analyse trouvee"
          description="Essayez un autre filtre ou une autre recherche."
        />
      ) : null}
      <ConfirmModal
        open={!!selectedAnalysis}
        title="Supprimer une analyse"
        message={`Supprimer l'analyse du ${selectedAnalysis?.date || ""} ?`}
        confirmLabel="Supprimer"
        confirmTone="danger"
        loading={deleteLoading}
        onConfirm={confirmDelete}
        onCancel={() => setSelectedAnalysis(null)}
      />
    </PageShell>
  );
}