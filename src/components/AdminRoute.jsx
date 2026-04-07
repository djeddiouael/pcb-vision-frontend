import { Navigate, useLocation } from "react-router-dom";
import { getUser, isAuthenticated, isAdmin } from "../services/auth";
import "./AdminRoute.css";

export default function AdminRoute({ children }) {
  const location = useLocation();

  if (!isAuthenticated()) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  if (!getUser()) {
    return <Navigate to="/login" replace />;
  }
  if (!isAdmin()) {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
}