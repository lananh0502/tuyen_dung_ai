import {
  Link,
  NavLink,
  Outlet,
  useNavigate,
} from "react-router-dom";
import { Building2 } from "lucide-react";
import { BarChart3 } from "lucide-react";
import {
  LayoutDashboard,
  Search,
  LogOut,
  CalendarDays,
  BriefcaseBusiness,
  Files,
  ClipboardCheck,
  UserRound,
  Users,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "../contexts/useAuth";
import { homeByRole, roleNames } from "../utils/roles";
import Logo from "../components/navigation/Logo";
import AnhDaiDien from "../components/common/AnhDaiDien";
export default function RoleLayout() {
  const { user, logout } = useAuth(),
    navigate = useNavigate();
  function exit() {
    logout();
    navigate("/", { replace: true });
  }
  return (
    <div className="dashboard-shell">
      <aside className="sidebar">
        <Logo />
        <div className="sidebar-label">{roleNames[user.maVaiTro]}</div>
        <nav>
          <NavLink to={homeByRole[user.maVaiTro]}>
            <LayoutDashboard size={18} />
            Tổng quan
          </NavLink>

          {user.maVaiTro === "UNG_VIEN" && (
            <NavLink to="/ung-vien/ho-so">
              <UserRound size={18} />
              Hồ sơ & CV
            </NavLink>
          )}

          {user.maVaiTro === "UNG_VIEN" && (
            <NavLink to="/ung-vien/ung-tuyen">
              <Files size={18} />
              Hồ sơ ứng tuyển
            </NavLink>
          )}
          {user.maVaiTro === "UNG_VIEN" && (
            <NavLink to="/ung-vien/lich-phong-van">
              <CalendarDays size={18} />
              Lịch phỏng vấn
            </NavLink>
          )}
          {user.maVaiTro === "UNG_VIEN" && (
            <NavLink to="/ung-vien/ket-qua-phong-van">
              <ClipboardCheck size={18} />
              Kết quả phỏng vấn
            </NavLink>
          )}
          {user.maVaiTro === "NHAN_VIEN_TUYEN_DUNG" && (
            <NavLink to="/nhan-vien/tin-tuyen-dung">
              <BriefcaseBusiness size={18} />
              Tin tuyển dụng
            </NavLink>
          )}
          {user.maVaiTro === "NHAN_VIEN_TUYEN_DUNG" && (
            <NavLink to="/nhan-vien/ho-so-ung-tuyen">
              <Files size={18} />
              Hồ sơ ứng tuyển
            </NavLink>
          )}
          {user.maVaiTro === "NHAN_VIEN_TUYEN_DUNG" && (
            <NavLink to="/nhan-vien/lich-phong-van">
              <CalendarDays size={18} />
              Lịch phỏng vấn
            </NavLink>
          )}
          {user.maVaiTro === "NHAN_VIEN_TUYEN_DUNG" && (
            <NavLink to="/nhan-vien/ket-qua-phong-van">
              <ClipboardCheck size={18} />
              Kết quả phỏng vấn
            </NavLink>
          )}
          {user.maVaiTro === "QUAN_TRI" && (
            <NavLink to="/quan-tri/tai-khoan">
              <Users size={18} />
              Quản lý tài khoản
            </NavLink>
          )}
          {user.maVaiTro === "QUAN_TRI" && (
            <NavLink to="/quan-tri/phong-ban">
              <Building2 size={18} />
              Phòng ban
            </NavLink>
          )}
          {user.maVaiTro === "QUAN_TRI" && (
            <NavLink to="/quan-tri/thong-ke">
              <BarChart3 size={18} />
              Thống kê
            </NavLink>
          )}
          {user.maVaiTro === "QUAN_TRI" && (
            <NavLink to="/quan-tri/vai-tro">
              <ShieldCheck size={18} />
              Vai trò & phân quyền
            </NavLink>
          )}
          <Link to="/viec-lam">
            <Search size={18} />
            Xem tin tuyển dụng
          </Link>
        </nav>
        <button className="sidebar-logout" onClick={exit}>
          <LogOut size={18} />
          Đăng xuất
        </button>
      </aside>
      <div className="dashboard-main">
        <header className="dashboard-header">
          <span>Khu vực {roleNames[user.maVaiTro].toLowerCase()}</span>
          <span className="account">
            <AnhDaiDien user={user} />
            {user.hoTen}
          </span>
        </header>
        <main className="dashboard-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
