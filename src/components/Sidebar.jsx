import { Link, useLocation, useNavigate } from "react-router-dom";
import { 
  LayoutDashboard, Upload, History, User,
  LogOut, Settings, Users, BarChart3, X, ShieldAlert
} from "lucide-react";
import { isAdmin, logout } from "../services/auth";
import { useAppPreferences } from "../context/AppPreferencesContext";
import "./Sidebar.css";

export default function Sidebar({ isOpen = false, onClose }) {
  const location = useLocation();
  const navigate = useNavigate();
  const admin = isAdmin();
  const { language } = useAppPreferences();
  const t = language === "fr"
    ? {
        brandSubtitle: "Plateforme Controle Qualite",
        main: "Principal",
        administration: "Administration",
        dashboard: "Dashboard",
        upload: "Upload",
        history: "Historique",
        profile: "Profil",
        adminDashboard: "Dashboard Admin",
        users: "Utilisateurs",
        analyses: "Analyses",
        system: "Systeme",
        security: "Securite",
        logout: "Deconnexion",
      }
    : {
        brandSubtitle: "Quality Control Platform",
        main: "Main",
        administration: "Administration",
        dashboard: "Dashboard",
        upload: "Upload",
        history: "History",
        profile: "Profile",
        adminDashboard: "Admin Dashboard",
        users: "Users",
        analyses: "Analyses",
        system: "System",
        security: "Security",
        logout: "Sign out",
      };

  const userLinks = [
    { path: "/dashboard", icon: LayoutDashboard, label: t.dashboard },
    { path: "/upload", icon: Upload, label: t.upload },
    { path: "/history", icon: History, label: t.history },
    { path: "/profile", icon: User, label: t.profile },
  ];

  const adminLinks = [
    { path: "/admin", icon: BarChart3, label: t.adminDashboard },
    { path: "/admin/users", icon: Users, label: t.users },
    { path: "/admin/analyses", icon: Upload, label: t.analyses },
    { path: "/admin/system", icon: Settings, label: t.system },
    { path: "/admin/security", icon: ShieldAlert, label: t.security },
  ];

  const handleLogout = () => {
    logout(navigate);
  };

  const isActive = (path) => location.pathname === path;

  return (
    <>
      <div
        className={`fixed inset-0 z-30 bg-slate-950/40 backdrop-blur-sm transition-opacity lg:hidden ${
          isOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={onClose}
      />
      <aside
        className={`sidebar-panel fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-slate-800/60 text-slate-200 shadow-2xl transition-transform duration-300 lg:static lg:z-auto lg:w-72 lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
      <div className="flex items-center justify-between border-b border-slate-800 p-5">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-white">PCB Detector</h1>
          <p className="text-xs text-slate-400">{t.brandSubtitle}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-md p-1 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-6 overflow-y-auto p-4">
        <div>
          <p className="mb-2 px-2 text-xs font-semibold uppercase tracking-wide text-slate-500">{t.main}</p>
        {userLinks.map((link) => (
          <Link
            key={link.path}
            to={link.path}
              onClick={onClose}
            className={`sidebar-nav-link flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
              isActive(link.path)
                ? "bg-blue-600 text-white shadow-sm shadow-blue-950/50"
                : "text-slate-300 hover:bg-slate-800/90 hover:text-white"
            }`}
          >
              <link.icon className="h-4 w-4" />
            <span>{link.label}</span>
          </Link>
        ))}
        </div>

        {admin && (
          <div>
            <p className="mb-2 mt-2 px-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
              {t.administration}
            </p>
            {adminLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                  onClick={onClose}
                  className={`sidebar-nav-link flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  isActive(link.path)
                    ? "bg-blue-600 text-white shadow-sm shadow-blue-950/50"
                    : "text-slate-300 hover:bg-slate-800/90 hover:text-white"
                }`}
              >
                  <link.icon className="h-4 w-4" />
                <span>{link.label}</span>
              </Link>
            ))}
          </div>
        )}
      </nav>

      <div className="border-t border-slate-800 p-4">
        <button
          onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-rose-600/90 hover:text-white"
        >
            <LogOut className="h-4 w-4" />
          <span>{t.logout}</span>
        </button>
      </div>
      </aside>
    </>
  );
}