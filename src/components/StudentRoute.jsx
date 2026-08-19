import { Navigate } from "react-router-dom";

function StudentRoute({ children }) {
  const user = localStorage.getItem("currentUser");
  if (!user) {
    return <Navigate to="/" replace />;
  }
  return children;
}

export default StudentRoute;
