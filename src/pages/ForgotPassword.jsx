import { useState } from "react";
import { Link } from "react-router-dom";
import { Mail, Send, Shield, CheckCircle } from "lucide-react";
import AuthThemeToggle from "../components/AuthThemeToggle";
import { useAppPreferences } from "../context/AppPreferencesContext";
import "./Login.css";

export default function ForgotPassword() {
  const { language } = useAppPreferences();
  const t = language === "fr"
    ? {
        title: "Mot de passe oublie",
        subtitle: "Recevez un lien de reinitialisation",
        sent: "Un email a ete envoye a",
        email: "Adresse Email",
        loading: "Envoi...",
        submit: "Envoyer le lien",
        or: "ou",
        back: "Retour a",
        login: "la connexion",
      }
    : {
        title: "Forgot password",
        subtitle: "Receive a reset link",
        sent: "An email was sent to",
        email: "Email Address",
        loading: "Sending...",
        submit: "Send link",
        or: "or",
        back: "Back to",
        login: "sign in",
      };
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 900));
    setLoading(false);
    setSent(true);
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
              <Shield size={40} color="white" />
            </div>
            <h1 className="login-title">{t.title}</h1>
            <p className="login-subtitle">{t.subtitle}</p>
          </div>

          <form onSubmit={handleSubmit} className="login-form">
            {sent ? (
              <div className="login-success">
                <CheckCircle size={18} />
                {t.sent} <strong>{email}</strong>.
              </div>
            ) : null}

            <div className="form-group">
              <label className="form-label">{t.email}</label>
              <div className="input-wrapper">
                <Mail className="input-icon" size={20} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="form-input"
                  placeholder="exemple@email.com"
                  required
                  disabled={loading || sent}
                />
              </div>
            </div>

            <button type="submit" disabled={loading || sent} className="login-btn">
              {loading ? (
                <span className="btn-loading">
                  <span className="spinner"></span>
                  {t.loading}
                </span>
              ) : (
                <span className="btn-loading">
                  <Send size={16} />
                  {t.submit}
                </span>
              )}
            </button>
          </form>

          <div className="divider">
            <span className="divider-text">{t.or}</span>
          </div>
          <p className="register-link">
            {t.back}{" "}
            <Link to="/login" className="register-link__anchor">
              {t.login}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
