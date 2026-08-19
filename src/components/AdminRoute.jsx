import { Navigate } from "react-router-dom";

function AdminRoute({ children }) {
  const admin = localStorage.getItem("currentAdmin");
  if (!admin) {
    return <Navigate to="/admin-login" replace />;
  }
  return children;
}

export default AdminRoute;
