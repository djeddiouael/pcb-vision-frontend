import { isAdmin } from "../services/auth";
import UserDashboard from "../pages/UserDashboard";
import AdminDashboard from "../pages/admin/AdminDashboard";

export default function RoleDashboard() {
  if (isAdmin()) {
    return <AdminDashboard />;
  }
  return <UserDashboard />;
}
