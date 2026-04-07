import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { UserPlus, Mail, Lock, User, AlertCircle, CheckCircle, Eye, EyeOff } from "lucide-react";
import api from "../services/api";
import { getApiErrorMessage } from "../services/auth";
import AuthThemeToggle from "../components/AuthThemeToggle";
import { useAppPreferences } from "../context/AppPreferencesContext";
import "./Login.css";

export default function Register() {
  const { language } = useAppPreferences();
  const t = language === "fr"
    ? {
        title: "Creer un compte",
        subtitle: "Inscrivez-vous pour commencer",
        fullName: "Nom complet",
        email: "Email",
        password: "Mot de passe",
        confirmPassword: "Confirmer mot de passe",
        loading: "Inscription...",
        submit: "S'inscrire",
        haveAccount: "Deja un compte ?",
        login: "Se connecter",
      }
    : {
        title: "Create account",
        subtitle: "Sign up to get started",
        fullName: "Full name",
        email: "Email",
        password: "Password",
        confirmPassword: "Confirm password",
        loading: "Signing up...",
        submit: "Sign up",
        haveAccount: "Already have an account?",
        login: "Sign in",
      };
  const [formData, setFormData] = useState({
    nom: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    if (formData.password !== formData.confirmPassword) {
      setError("Les mots de passe ne correspondent pas");
      setLoading(false);
      return;
    }

    if (formData.password.length < 6) {
      setError("Le mot de passe doit contenir au moins 6 caractères");
      setLoading(false);
      return;
    }

    try {
      await api.post("/register", {
        nom: formData.nom.trim(),
        email: formData.email.trim(),
        password: formData.password,
      });

      setSuccess("Compte créé avec succès ! Redirection...");
      setTimeout(() => navigate("/login"), 2000);
    } catch (err) {
      setError(getApiErrorMessage(err, "Erreur lors de l'inscription"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="blobs-container">
        <div className="blob blob-purple"></div>
        <div className="blob blob-blue"></div>
        <div className="blob blob-indigo"></div>
      </div>

      <div className="login-wrapper">
        <AuthThemeToggle />
        <div className="login-card">
          <div className="login-header">
            <div className="login-logo">
              <UserPlus size={40} color="white" />
            </div>
            <h1 className="login-title">{t.title}</h1>
            <p className="login-subtitle">{t.subtitle}</p>
          </div>

          {error && (
            <div className="login-error">
              <AlertCircle size={16} />
              <p>{error}</p>
            </div>
          )}
          {success && (
            <div className="login-success">
              <CheckCircle size={16} />
              <p>{success}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="login-form">
            <div className="form-group">
              <label htmlFor="nom" className="form-label">{t.fullName}</label>
              <div className="input-wrapper">
                <User className="input-icon" size={18} />
                <input
                  id="nom"
                  name="nom"
                  type="text"
                  required
                  value={formData.nom}
                  onChange={handleChange}
                  className="form-input"
                  placeholder="Jean Dupont"
                  disabled={loading}
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="email" className="form-label">{t.email}</label>
              <div className="input-wrapper">
                <Mail className="input-icon" size={18} />
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  className="form-input"
                  placeholder="exemple@email.com"
                  disabled={loading}
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="password" className="form-label">{t.password}</label>
              <div className="input-wrapper">
                <Lock className="input-icon" size={18} />
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  value={formData.password}
                  onChange={handleChange}
                  className="form-input form-input--password"
                  placeholder="••••••••"
                  disabled={loading}
                />
                <button type="button" onClick={() => setShowPassword((v) => !v)} className="password-toggle" disabled={loading}>
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="confirmPassword" className="form-label">{t.confirmPassword}</label>
              <div className="input-wrapper">
                <Lock className="input-icon" size={18} />
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  required
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className="form-input form-input--password"
                  placeholder="••••••••"
                  disabled={loading}
                />
                <button type="button" onClick={() => setShowConfirmPassword((v) => !v)} className="password-toggle" disabled={loading}>
                  {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading} className="login-btn">
              {loading ? (
                <span className="btn-loading">
                  <span className="spinner"></span>
                  {t.loading}
                </span>
              ) : (
                t.submit
              )}
            </button>
          </form>

          <div className="divider">
            <span className="divider-text">ou</span>
          </div>

          <p className="register-link">
            {t.haveAccount}{" "}
            <Link to="/login" className="register-link__anchor">{t.login}</Link>
          </p>
        </div>
      </div>
    </div>
  );
}