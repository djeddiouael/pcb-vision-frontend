import { useState, useEffect } from "react";
import { User, Mail, Lock, Save, AlertCircle, CheckCircle } from "lucide-react";
import { getUser } from "../services/auth";
import api from "../services/api";
import './Profile.css';

export default function Profile() {
  const [user, setUser] = useState(null);
  const [formData, setFormData] = useState({ nom: "", email: "" });
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({ analyses: 0, defauts: 0, precision: 0 });
  const [message, setMessage] = useState({ type: "", text: "" });

  useEffect(() => {
    const currentUser = getUser();
    setUser(currentUser);
    setFormData({
      nom: currentUser?.nom || "",
      email: currentUser?.email || "",
    });
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await api.get("/history");
      const analyses = response.data || [];
      const totalAnalyses = analyses.length;
      const totalDefauts = analyses.reduce((sum, item) => sum + (item.nbDefauts || 0), 0);
      const validAnalyses = analyses.filter((item) => (item.nbDefauts || 0) === 0).length;
      const precision = totalAnalyses > 0 ? Math.round((validAnalyses / totalAnalyses) * 100) : 0;
      setStats({ analyses: totalAnalyses, defauts: totalDefauts, precision });
    } catch {
      setStats({ analyses: 0, defauts: 0, precision: 0 });
    }
  };

  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: "", text: "" }), 3000);
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.put("/profile", formData);
      const updatedUser = { ...user, ...formData };
      localStorage.setItem("user", JSON.stringify(updatedUser));
      setUser(updatedUser);
      showMessage("success", "Profil mis à jour avec succès");
    } catch (error) {
      showMessage("error", error.response?.data?.message || "Erreur lors de la mise à jour");
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordUpdate = async (e) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      return showMessage("error", "Les nouveaux mots de passe ne correspondent pas");
    }
    if (passwordData.newPassword.length < 6) {
      return showMessage("error", "Le mot de passe doit contenir au moins 6 caractères");
    }
    setLoading(true);
    try {
      await api.put("/profile/password", {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
      });
      showMessage("success", "Mot de passe mis à jour");
      setPasswordData({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (error) {
      showMessage("error", error.response?.data?.message || "Erreur");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="profile-page">
      <h1 className="profile-heading">Mon profil</h1>

      {/* Alert message */}
      {message.text && (
        <div className={`profile-alert profile-alert--${message.type}`}>
          {message.type === "success"
            ? <CheckCircle size={18} />
            : <AlertCircle size={18} />}
          <span>{message.text}</span>
        </div>
      )}

      <div className="profile-grid">

        {/* ===== Informations ===== */}
        <div className="profile-card">
          <h2 className="card-title">
            <User size={18} />
            Informations
          </h2>
          <form onSubmit={handleProfileUpdate} className="profile-form">
            <div className="form-group">
              <label className="form-label">Nom complet</label>
              <div className="input-wrapper">
                <User className="input-icon" size={16} />
                <input
                  type="text"
                  value={formData.nom}
                  onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
                  className="form-input"
                  required
                />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Email</label>
              <div className="input-wrapper">
                <Mail className="input-icon" size={16} />
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="form-input"
                  required
                />
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn btn-blue">
              <Save size={16} />
              Enregistrer
            </button>
          </form>
        </div>

        {/* ===== Sécurité ===== */}
        <div className="profile-card">
          <h2 className="card-title">
            <Lock size={18} />
            Sécurité
          </h2>
          <form onSubmit={handlePasswordUpdate} className="profile-form">
            <div className="form-group">
              <label className="form-label">Mot de passe actuel</label>
              <input
                type="password"
                value={passwordData.currentPassword}
                onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                className="form-input form-input--no-icon"
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Nouveau mot de passe</label>
              <input
                type="password"
                value={passwordData.newPassword}
                onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                className="form-input form-input--no-icon"
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Confirmer</label>
              <input
                type="password"
                value={passwordData.confirmPassword}
                onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                className="form-input form-input--no-icon"
                required
              />
            </div>
            <button type="submit" disabled={loading} className="btn btn-dark">
              Changer mot de passe
            </button>
          </form>
        </div>
      </div>

      {/* ===== Stats ===== */}
      <div className="profile-stats">
        <h3 className="stats-title">Statistiques du compte</h3>
        <div className="stats-grid">
          <div className="stat-item">
            <span className="stat-value stat-value--blue">{stats.analyses}</span>
            <span className="stat-label">Analyses</span>
          </div>
          <div className="stat-item">
            <span className="stat-value stat-value--yellow">{stats.defauts}</span>
            <span className="stat-label">Défauts</span>
          </div>
          <div className="stat-item">
            <span className="stat-value stat-value--green">{stats.precision}%</span>
            <span className="stat-label">Précision</span>
          </div>
        </div>
      </div>
    </div>
  );
}