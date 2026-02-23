import { Navigate } from "react-router-dom";

const AdminRoute = ({ children }) => {
  const userData = JSON.parse(localStorage.getItem("userData"));
  const isAdmin = userData?.isAdmin === 1;

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default AdminRoute;