import { Link, NavLink } from "react-router-dom";
import Logo from "./Logo";
import { useAuth } from "../../contexts/useAuth";
import { homeByRole } from "../../utils/roles";
export default function Header() {
  const { user, logout } = useAuth();
  return (
    <header className="public-header">
      <div className="container header-inner">
        <Logo />
        <nav aria-label="Điều hướng chính">
          <NavLink to="/" end>Trang chủ</NavLink>
          <NavLink to="/viec-lam">Việc làm</NavLink>
          <NavLink to="/gioi-thieu">Về AT</NavLink>
        </nav>
        <div className="header-actions">
          {user ? (
            <>
              <Link className="btn outline" to={homeByRole[user.maVaiTro]}>
                Khu vực của tôi
              </Link>
              <button className="btn soft" onClick={logout}>
                Đăng xuất
              </button>
            </>
          ) : (
            <>
              <Link className="btn outline" to="/dang-nhap">
                Đăng nhập
              </Link>
              <Link className="btn primary" to="/dang-ky">
                Đăng ký
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
