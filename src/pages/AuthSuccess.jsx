import { Navigate } from "react-router-dom";

export default function AuthSuccess() {
  return <Navigate to="/dashboard" replace />;
}
