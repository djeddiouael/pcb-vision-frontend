import { useMemo, useState, useEffect } from "react";
import { Search, Plus, Edit2, Trash2, Ban, X, Users, UserCheck, UserX, ArrowUpDown } from "lucide-react";
import api from "../../services/api";
import PageShell from "../../components/PageShell";
import ConfirmModal from "../../components/ConfirmModal";
import "./ManageUsers.css";

export default function ManageUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [sortBy, setSortBy] = useState("nom");
  const [sortDir, setSortDir] = useState("asc");
  const [page, setPage] = useState(1);
  const [actionModal, setActionModal] = useState({ open: false, type: "", user: null });
  const [actionLoading, setActionLoading] = useState(false);
  const pageSize = 8;
  const [formData, setFormData] = useState({
    nom: "",
    email: "",
    password: "",
    role: "user",
  });

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await api.get("/admin/users");
      setUsers(response.data);
    } catch (error) {
      console.error("Erreur chargement utilisateurs:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editingUser) {
        await api.put(`/admin/users/${editingUser.id}`, formData);
      } else {
        await api.post("/admin/users", formData);
      }
      fetchUsers();
      setShowModal(false);
      setEditingUser(null);
      setFormData({ nom: "", email: "", password: "", role: "user" });
    } catch (error) {
      console.error("Erreur sauvegarde:", error);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/admin/users/${id}`);
      fetchUsers();
    } catch (error) {
      console.error("Erreur suppression:", error);
    }
  };

  const handleBan = async (id, isBanned) => {
    try {
      await api.patch(`/admin/users/${id}/ban`, { banned: !isBanned });
      fetchUsers();
    } catch (error) {
      console.error("Erreur:", error);
    }
  };

  const filteredUsers = useMemo(
    () =>
      users.filter(
        (user) =>
          user.nom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          user.email?.toLowerCase().includes(searchTerm.toLowerCase())
      ),
    [users, searchTerm]
  );
  const sortedUsers = useMemo(() => {
    const list = [...filteredUsers];
    list.sort((a, b) => {
      const av = (a[sortBy] ?? "").toString().toLowerCase();
      const bv = (b[sortBy] ?? "").toString().toLowerCase();
      if (av < bv) return sortDir === "asc" ? -1 : 1;
      if (av > bv) return sortDir === "asc" ? 1 : -1;
      return 0;
    });
    return list;
  }, [filteredUsers, sortBy, sortDir]);
  const totalPages = Math.max(1, Math.ceil(sortedUsers.length / pageSize));
  const pagedUsers = useMemo(
    () => sortedUsers.slice((page - 1) * pageSize, page * pageSize),
    [sortedUsers, page]
  );
  const activeUsers = users.filter((user) => !user.banned).length;
  const bannedUsers = users.filter((user) => user.banned).length;
  const toggleSort = (field) => {
    if (sortBy === field) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
      return;
    }
    setSortBy(field);
    setSortDir("asc");
  };
  const openDeleteModal = (user) => setActionModal({ open: true, type: "delete", user });
  const openBanModal = (user) => setActionModal({ open: true, type: "ban", user });
  const closeActionModal = () => setActionModal({ open: false, type: "", user: null });
  const runModalAction = async () => {
    if (!actionModal.user) return;
    setActionLoading(true);
    try {
      if (actionModal.type === "delete") {
        await handleDelete(actionModal.user.id);
      } else {
        await handleBan(actionModal.user.id, actionModal.user.banned);
      }
      closeActionModal();
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <PageShell
      title="Gestion des utilisateurs"
      subtitle="Administrez les comptes, les roles et les statuts d'acces."
      actions={
        <button
          onClick={() => {
            setEditingUser(null);
            setFormData({ nom: "", email: "", password: "", role: "user" });
            setShowModal(true);
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
        >
          <Plus className="w-4 h-4" />
          Ajouter
        </button>
      }
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900">
          <p className="text-xs text-slate-500">Total utilisateurs</p>
          <div className="mt-2 flex items-center gap-2">
            <Users className="h-4 w-4 text-slate-500" />
            <p className="text-xl font-semibold text-slate-900">{users.length}</p>
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900">
          <p className="text-xs text-slate-500">Actifs</p>
          <div className="mt-2 flex items-center gap-2">
            <UserCheck className="h-4 w-4 text-emerald-600" />
            <p className="text-xl font-semibold text-emerald-700">{activeUsers}</p>
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900">
          <p className="text-xs text-slate-500">Bannis</p>
          <div className="mt-2 flex items-center gap-2">
            <UserX className="h-4 w-4 text-rose-600" />
            <p className="text-xl font-semibold text-rose-700">{bannedUsers}</p>
          </div>
        </div>
      </div>

      {/* Recherche */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 transform text-gray-400 dark:text-slate-500" />
          <input
            type="text"
            placeholder="Rechercher par nom ou email..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setPage(1);
            }}
            className="w-full rounded-lg border border-gray-300 py-2 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
          />
        </div>
      </div>

      {/* Tableau */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <div className="overflow-x-auto">
        <table className="min-w-full">
          <thead className="border-b bg-gray-50 dark:border-slate-700 dark:bg-slate-800">
            <tr>
              <th className="text-left p-4 text-gray-600 font-medium">
                <button onClick={() => toggleSort("nom")} className="inline-flex items-center gap-1">
                  Nom <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" />
                </button>
              </th>
              <th className="text-left p-4 text-gray-600 font-medium">
                <button onClick={() => toggleSort("email")} className="inline-flex items-center gap-1">
                  Email <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" />
                </button>
              </th>
              <th className="text-left p-4 text-gray-600 font-medium">
                <button onClick={() => toggleSort("role")} className="inline-flex items-center gap-1">
                  Rôle <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" />
                </button>
              </th>
              <th className="text-left p-4 text-gray-600 font-medium">Statut</th>
              <th className="text-left p-4 text-gray-600 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {loading ? (
              <tr><td colSpan="5" className="p-8 text-center">Chargement...</td></tr>
            ) : sortedUsers.length === 0 ? (
              <tr>
                <td colSpan="5" className="p-8 text-center text-sm text-slate-500">
                  Aucun utilisateur ne correspond a votre recherche.
                </td>
              </tr>
            ) : pagedUsers.map((user) => (
              <tr key={user.id} className="users-table-row hover:bg-gray-50 dark:hover:bg-slate-800/70">
                <td className="p-4 font-medium text-gray-800 dark:text-slate-200">{user.nom}</td>
                <td className="p-4 text-gray-600 dark:text-slate-400">{user.email}</td>
                <td className="p-4">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    user.role === "admin" ? "bg-purple-100 text-purple-800" : "bg-gray-100 text-gray-800"
                  }`}>
                    {user.role}
                  </span>
                </td>
                <td className="p-4">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    user.banned ? "bg-red-100 text-red-800" : "bg-green-100 text-green-800"
                  }`}>
                    {user.banned ? "Banni" : "Actif"}
                  </span>
                </td>
                <td className="p-4">
                  <div className="flex gap-2">
                    <button onClick={() => {
                      setEditingUser(user);
                      setFormData({ nom: user.nom, email: user.email, password: "", role: user.role });
                      setShowModal(true);
                    }} className="p-1 text-blue-600 hover:bg-blue-50 rounded">
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => openBanModal(user)}
                      className={`p-1 rounded ${user.banned ? "text-emerald-600 hover:bg-emerald-50" : "text-yellow-600 hover:bg-yellow-50"}`}
                    >
                      <Ban className="w-4 h-4" />
                    </button>
                    <button onClick={() => openDeleteModal(user)} className="p-1 text-red-600 hover:bg-red-50 rounded">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      </div>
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

      {/* Modal Ajout/Modification */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="users-modal w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">{editingUser ? "Modifier" : "Ajouter"} un utilisateur</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600 dark:hover:text-slate-200">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              <input type="text" placeholder="Nom" value={formData.nom} onChange={(e) => setFormData({...formData, nom: e.target.value})} className="w-full rounded-xl border border-slate-300 p-2.5 dark:border-slate-600 dark:bg-slate-800" required />
              <input type="email" placeholder="Email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} className="w-full rounded-xl border border-slate-300 p-2.5 dark:border-slate-600 dark:bg-slate-800" required />
              {!editingUser && <input type="password" placeholder="Mot de passe" value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} className="w-full rounded-xl border border-slate-300 p-2.5 dark:border-slate-600 dark:bg-slate-800" required />}
              <select value={formData.role} onChange={(e) => setFormData({...formData, role: e.target.value})} className="w-full rounded-xl border border-slate-300 p-2.5 dark:border-slate-600 dark:bg-slate-800">
                <option value="user">Utilisateur</option>
                <option value="admin">Administrateur</option>
              </select>
              <button type="submit" className="w-full rounded-xl bg-blue-600 py-2.5 text-white transition hover:bg-blue-700">Enregistrer</button>
            </form>
          </div>
        </div>
      )}
      <ConfirmModal
        open={actionModal.open}
        title={actionModal.type === "delete" ? "Supprimer utilisateur" : "Modifier statut utilisateur"}
        message={
          actionModal.type === "delete"
            ? `Supprimer ${actionModal.user?.nom || "cet utilisateur"} definitivement ?`
            : actionModal.user?.banned
            ? `Reactiver ${actionModal.user?.nom || "cet utilisateur"} ?`
            : `Bannir ${actionModal.user?.nom || "cet utilisateur"} ?`
        }
        confirmLabel={actionModal.type === "delete" ? "Supprimer" : actionModal.user?.banned ? "Reactiver" : "Bannir"}
        confirmTone={actionModal.type === "delete" ? "danger" : "warning"}
        loading={actionLoading}
        onConfirm={runModalAction}
        onCancel={closeActionModal}
      />
    </PageShell>
  );
}