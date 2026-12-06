import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../contexts/useAuth";
import { homeByRole } from "../utils/roles";
export default function ProtectedRoute({ role }) {
  const { user } = useAuth(),
    location = useLocation();
  if (!user)
    return (
      <Navigate to="/dang-nhap" replace state={{ from: location.pathname }} />
    );
  if (user.maVaiTro !== role)
    return <Navigate to={homeByRole[user.maVaiTro] || "/"} replace />;
  return <Outlet />;
}
