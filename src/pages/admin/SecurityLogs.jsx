import { useState, useEffect } from "react";
import { Shield, LogIn, Eye, XCircle, Search, History } from "lucide-react";
import api from "../../services/api";
import PageShell from "../../components/PageShell";
import "./SecurityLogs.css";

export default function SecurityLogs() {
  const [loginLogs, setLoginLogs] = useState([]);
  const [adminActions, setAdminActions] = useState([]);
  const [activeSessions, setActiveSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchSecurityData();
  }, []);

  const fetchSecurityData = async () => {
    try {
      const [logsRes, actionsRes, sessionsRes] = await Promise.all([
        api.get("/admin/security/login-logs"),
        api.get("/admin/security/admin-actions"),
        api.get("/admin/security/active-sessions"),
      ]);
      setLoginLogs(logsRes.data);
      setAdminActions(actionsRes.data);
      setActiveSessions(sessionsRes.data);
    } catch (error) {
      console.error("Erreur:", error);
    } finally {
      setLoading(false);
    }
  };

  const revokeSession = async (sessionId) => {
    if (confirm("Révoquer cette session ?")) {
      try {
        await api.delete(`/admin/security/session/${sessionId}`);
        fetchSecurityData();
      } catch (error) {
        console.error("Erreur:", error);
      }
    }
  };

  const filteredLogs = loginLogs.filter(log =>
    log.userNom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    log.ip?.includes(searchTerm)
  );

  return (
    <PageShell
      title="Securite et logs"
      subtitle="Surveillez les sessions, connexions et actions administrateurs."
      actions={
        <button
          onClick={fetchSecurityData}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 transition hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          <History className="h-4 w-4" />
          Actualiser
        </button>
      }
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900">
          <p className="text-xs text-slate-500">Sessions actives</p>
          <p className="mt-1 text-2xl font-semibold text-slate-900">{activeSessions.length}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900">
          <p className="text-xs text-slate-500">Connexions</p>
          <p className="mt-1 text-2xl font-semibold text-slate-900">{loginLogs.length}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900">
          <p className="text-xs text-slate-500">Actions admin</p>
          <p className="mt-1 text-2xl font-semibold text-slate-900">{adminActions.length}</p>
        </div>
      </div>

      {/* Sessions actives */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Eye className="w-5 h-5" />
          Sessions actives
        </h2>
        <div className="space-y-3">
          {activeSessions.length === 0 && (
            <div className="rounded-xl border border-dashed border-slate-300 p-5 text-center text-sm text-slate-500">
              Aucune session active.
            </div>
          )}
          {activeSessions.map((session) => (
            <div key={session.id} className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800">
              <div>
                <p className="font-medium">{session.userNom}</p>
                <p className="text-sm text-gray-500 dark:text-slate-400">IP: {session.ip} • Dernière activité: {session.lastActivity}</p>
              </div>
              <button onClick={() => revokeSession(session.id)} className="rounded p-2 text-red-600 hover:bg-red-50 dark:text-rose-400 dark:hover:bg-rose-900/20">
                <XCircle className="w-5 h-5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Logs de connexion */}
      <div className="mb-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <div className="border-b bg-gray-50 p-4 dark:border-slate-700 dark:bg-slate-800">
          <h3 className="font-semibold flex items-center gap-2"><LogIn className="w-4 h-4" /> Historique des connexions</h3>
        </div>
        <div className="border-b p-4 dark:border-slate-700">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 transform text-gray-400 dark:text-slate-500" />
            <input type="text" placeholder="Filtrer par utilisateur ou IP..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full rounded-lg border py-2 pl-9 pr-4 text-sm dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100" />
          </div>
        </div>
        <div className="divide-y">
          {loading && <div className="p-6 text-center text-sm text-slate-500">Chargement...</div>}
          {!loading && filteredLogs.length === 0 && (
            <div className="p-6 text-center text-sm text-slate-500">Aucun log de connexion correspondant.</div>
          )}
          {filteredLogs.map((log, index) => (
            <div key={index} className="security-log-row flex items-center justify-between p-4 hover:bg-gray-50 dark:hover:bg-slate-800/70">
              <div>
                <p className="font-medium">{log.userNom}</p>
                <p className="text-sm text-gray-500 dark:text-slate-400">IP: {log.ip}</p>
              </div>
              <div className="text-right">
                <p className="text-sm">{log.date}</p>
                <span className={`text-xs ${log.success ? "text-green-600" : "text-red-600"}`}>
                  {log.success ? "Succès" : "Échec"}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Actions admin */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <div className="border-b bg-gray-50 p-4 dark:border-slate-700 dark:bg-slate-800">
          <h3 className="font-semibold">Audit des actions administrateurs</h3>
        </div>
        <div className="divide-y">
          {adminActions.length === 0 && (
            <div className="p-6 text-center text-sm text-slate-500">Aucune action admin enregistree.</div>
          )}
          {adminActions.map((action, index) => (
            <div key={index} className="p-4">
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-medium">{action.adminNom}</p>
                  <p className="text-sm text-gray-600 dark:text-slate-300">{action.action}</p>
                  <p className="text-xs text-gray-400 dark:text-slate-500">Cible: {action.target}</p>
                </div>
                <p className="text-sm text-gray-500 dark:text-slate-400">{action.date}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </PageShell>
  );
}