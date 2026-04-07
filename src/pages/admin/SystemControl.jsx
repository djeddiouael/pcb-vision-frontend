import { useState, useEffect } from "react";
import { Server, Database, Cpu, RefreshCw, Power, Activity } from "lucide-react";
import api from "../../services/api";
import useAsyncAction from "../../hooks/useAsyncAction";
import PageShell from "../../components/PageShell";
import LoadingState from "../../components/LoadingState";
import EmptyState from "../../components/EmptyState";
import ErrorState from "../../components/ErrorState";
import ConfirmModal from "../../components/ConfirmModal";
import { getApiErrorMessage } from "../../services/auth";
import "./SystemControl.css";

export default function SystemControl() {
  const [services, setServices] = useState({
    backend: { status: true, uptime: "3j 12h", latency: "45ms" },
    iaService: { status: true, uptime: "2j 8h", latency: "120ms" },
    database: { status: true, uptime: "30j", latency: "5ms" },
  });
  const [logs, setLogs] = useState([]);
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [confirmState, setConfirmState] = useState({ open: false, type: "", serviceName: "" });
  const [confirmLoading, setConfirmLoading] = useState(false);
  const { run: runAction } = useAsyncAction(async (fn) => fn());

  useEffect(() => {
    fetchSystemStatus();
    fetchLogs();
  }, []);

  const fetchSystemStatus = async () => {
    try {
      const response = await api.get("/admin/system/status");
      setServices(response.data.services);
      setMaintenanceMode(response.data.maintenanceMode);
      setError("");
    } catch (error) {
      setError(getApiErrorMessage(error, "Impossible de charger le statut systeme."));
    } finally {
      setLoading(false);
    }
  };

  const fetchLogs = async () => {
    try {
      const response = await api.get("/admin/system/logs");
      setLogs(response.data);
    } catch (error) {
      setError(getApiErrorMessage(error, "Impossible de charger les logs systeme."));
    }
  };

  const restartService = async (serviceName) => {
    setConfirmState({ open: true, type: "restart", serviceName });
  };

  const toggleMaintenance = async () => {
    setConfirmState({ open: true, type: "maintenance", serviceName: "" });
  };
  const closeConfirm = () => setConfirmState({ open: false, type: "", serviceName: "" });
  const confirmAction = async () => {
    setConfirmLoading(true);
    try {
      if (confirmState.type === "restart") {
        await runAction(() => api.post(`/admin/system/restart/${confirmState.serviceName}`));
        setSuccessMessage(`${confirmState.serviceName} redemarre avec succes.`);
        fetchSystemStatus();
      } else {
        await runAction(() =>
          api.post("/admin/system/maintenance", {
            enabled: !maintenanceMode,
          })
        );
        setMaintenanceMode(!maintenanceMode);
        setSuccessMessage(`Mode maintenance ${!maintenanceMode ? "active" : "desactive"}.`);
      }
      closeConfirm();
    } catch (error) {
      setError(
        getApiErrorMessage(
          error,
          confirmState.type === "restart"
            ? `Erreur lors du redemarrage de ${confirmState.serviceName}.`
            : "Impossible de modifier le mode maintenance."
        )
      );
    } finally {
      setConfirmLoading(false);
    }
  };

  const serviceIcons = {
    backend: Server,
    iaService: Cpu,
    database: Database,
  };

  return (
    <PageShell
      title="Controle systeme"
      subtitle="Supervisez les services techniques et le mode maintenance."
      actions={
        <button
          onClick={fetchSystemStatus}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 transition hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          <RefreshCw className="h-4 w-4" />
          Actualiser
        </button>
      }
    >

      {loading ? <LoadingState label="Chargement du controle systeme..." /> : null}
      {!loading && error ? (
        <ErrorState
          message={error}
          action={
            <button
              type="button"
              onClick={fetchSystemStatus}
              className="rounded-lg bg-rose-600 px-3 py-2 text-sm text-white hover:bg-rose-700"
            >
              Reessayer
            </button>
          }
        />
      ) : null}
      {!loading && !error ? (
      <>
      {successMessage ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {successMessage}
        </div>
      ) : null}
      {/* Mode maintenance */}
      <div className={`rounded-2xl border p-6 shadow-sm ${maintenanceMode ? "border-red-200 bg-red-50 dark:border-red-900/50 dark:bg-red-950/20" : "border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900"}`}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <Power className={`w-6 h-6 ${maintenanceMode ? "text-red-600" : "text-gray-600"}`} />
            <div>
              <h3 className="font-semibold">Mode maintenance</h3>
              <p className="text-sm text-gray-500 dark:text-slate-400">Bloque tous les utilisateurs sauf les admins</p>
            </div>
          </div>
          <button onClick={toggleMaintenance} className={`px-4 py-2 rounded-lg text-white ${maintenanceMode ? "bg-green-600 hover:bg-green-700" : "bg-red-600 hover:bg-red-700"}`}>
            {maintenanceMode ? "Désactiver" : "Activer"}
          </button>
        </div>
      </div>

      {/* Services */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {Object.entries(services).map(([name, data]) => {
          const Icon = serviceIcons[name];
          return (
            <div key={name} className="system-service-card rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-900">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Icon className="w-5 h-5 text-gray-600 dark:text-slate-400" />
                  <h3 className="font-semibold capitalize">{name}</h3>
                </div>
                <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${data.status ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"}`}>
                  {data.status ? "En ligne" : "Hors ligne"}
                </span>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-gray-500 dark:text-slate-400">Uptime:</span><span className="dark:text-slate-200">{data.uptime}</span></div>
                <div className="flex justify-between"><span className="text-gray-500 dark:text-slate-400">Latence:</span><span className="dark:text-slate-200">{data.latency}</span></div>
              </div>
              <button onClick={() => restartService(name)} className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg border border-gray-300 py-2 hover:bg-gray-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800">
                <RefreshCw className="w-4 h-4" /> Redémarrer
              </button>
            </div>
          );
        })}
      </div>

      {/* Logs système */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b bg-gray-50 p-4 dark:border-slate-700 dark:bg-slate-800">
          <h3 className="font-semibold flex items-center gap-2"><Activity className="w-4 h-4" /> Logs système</h3>
          <button onClick={fetchLogs} className="text-sm text-blue-600 hover:underline dark:text-blue-400">Rafraichir</button>
        </div>
        <div className="divide-y">
          {logs.map((log, index) => (
            <div key={index} className="p-3 font-mono text-sm">
              <span className="text-gray-400 dark:text-slate-500">{log.timestamp}</span>
              <span className={`ml-3 ${log.level === "error" ? "text-red-600" : log.level === "warning" ? "text-yellow-600" : "text-gray-600"}`}>
                [{log.level.toUpperCase()}]
              </span>
              <span className="ml-3 text-gray-800 dark:text-slate-200">{log.message}</span>
            </div>
          ))}
          {logs.length === 0 && <EmptyState title="Aucun log disponible" description="Les derniers evenements systeme apparaitront ici." />}
        </div>
      </div>
      </>
      ) : null}
      <ConfirmModal
        open={confirmState.open}
        title={confirmState.type === "restart" ? "Redemarrer le service" : "Modifier le mode maintenance"}
        message={
          confirmState.type === "restart"
            ? `Confirmer le redemarrage du service ${confirmState.serviceName} ?`
            : `Confirmer ${maintenanceMode ? "la desactivation" : "l'activation"} du mode maintenance ?`
        }
        confirmLabel={confirmState.type === "restart" ? "Redemarrer" : maintenanceMode ? "Desactiver" : "Activer"}
        confirmTone={confirmState.type === "restart" ? "warning" : "danger"}
        loading={confirmLoading}
        onConfirm={confirmAction}
        onCancel={closeConfirm}
      />
    </PageShell>
  );
}