import { useState } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { Mail, Lock, Eye, EyeOff, Shield, TriangleAlert } from "lucide-react";
import api from "../services/api";
import { getApiErrorMessage, setSession } from "../services/auth";
import AuthThemeToggle from "../components/AuthThemeToggle";
import { useAppPreferences } from "../context/AppPreferencesContext";
import './Login.css';

export default function Login() {
  const { language } = useAppPreferences();
  const t = language === "fr"
    ? {
        subtitle: "Connectez-vous a votre compte",
        email: "Adresse Email",
        password: "Mot de passe",
        remember: "Se souvenir de moi",
        forgot: "Mot de passe oublie ?",
        loading: "Connexion...",
        submit: "Se connecter",
        noAccount: "Pas encore de compte ?",
        createAccount: "Creer un compte",
        caps: "Verr. Maj activee",
        footer: "Systeme de detection de defauts PCB v1.0",
      }
    : {
        subtitle: "Sign in to your account",
        email: "Email Address",
        password: "Password",
        remember: "Remember me",
        forgot: "Forgot password?",
        loading: "Signing in...",
        submit: "Sign in",
        noAccount: "Don't have an account yet?",
        createAccount: "Create account",
        caps: "Caps Lock is on",
        footer: "PCB defect detection system v1.0",
      };
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [capsLockOn, setCapsLockOn] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await api.post("/login", {
        email: email.trim(),
        password,
      });

      const { token, user } = response.data;
      const defaultPath = user.role === "admin" ? "/admin" : "/dashboard";
      const targetPath = location.state?.from?.pathname || defaultPath;

      setSession({ token, user, rememberMe });
      navigate(targetPath, { replace: true });
    } catch (err) {
      setError(getApiErrorMessage(err, "Email ou mot de passe incorrect"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      {/* Animated background blobs */}
      <div className="blobs-container">
        <div className="blob blob-purple"></div>
        <div className="blob blob-blue"></div>
        <div className="blob blob-indigo"></div>
      </div>

      <div className="login-wrapper">
        <AuthThemeToggle />
        {/* Glass card */}
        <div className="login-card">

          {/* Header */}
          <div className="login-header">
            <div className="login-logo">
              <Shield size={40} color="white" />
            </div>
            <h1 className="login-title">PCB Defect Detection</h1>
            <p className="login-subtitle">{t.subtitle}</p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="login-form">

            {/* Error message */}
            {error && (
              <div className="login-error">
                <span className="error-dot"></span>
                {error}
              </div>
            )}

            {/* Email field */}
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
                  disabled={loading}
                  required
                />
              </div>
            </div>

            {/* Password field */}
            <div className="form-group">
              <label className="form-label">{t.password}</label>
              <div className="input-wrapper">
                <Lock className="input-icon" size={20} />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onKeyUp={(e) => setCapsLockOn(e.getModifierState("CapsLock"))}
                  className="form-input form-input--password"
                  placeholder="••••••••"
                  disabled={loading}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="password-toggle"
                  disabled={loading}
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
              {capsLockOn && (
                <div className="caps-warning">
                  <TriangleAlert size={14} />
                  {t.caps}
                </div>
              )}
            </div>

            {/* Remember me + forgot password */}
            <div className="form-options">
              <label className="remember-me">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="remember-checkbox"
                  disabled={loading}
                />
                <span>{t.remember}</span>
              </label>
              <Link to="/forgot-password" className="forgot-link">
                {t.forgot}
              </Link>
            </div>

            {/* Submit button */}
            <button
              type="submit"
              disabled={loading}
              className="login-btn"
            >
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

          {/* Divider */}
          <div className="divider">
            <span className="divider-text">ou</span>
          </div>

          {/* Register link */}
          <p className="register-link">
            {t.noAccount}{" "}
            <Link to="/register" className="register-link__anchor">
              {t.createAccount}
            </Link>
          </p>
        </div>

        {/* Footer */}
        <p className="login-footer">{t.footer}</p>
      </div>
    </div>
  );
}