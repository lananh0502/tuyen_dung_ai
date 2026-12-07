import { useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import Logo from "./Logo";
import { useAuth } from "../../contexts/useAuth";
import { homeByRole } from "../../utils/roles";
import "../../pages/public/CongKhai.css";

export default function Header() {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  // Luu duong dan luc mo menu: khi chuyen trang menu tu dong dong
  const [menuTai, setMenuTai] = useState(null);
  const menuMo = menuTai === pathname;
  const dong = () => setMenuTai(null);
  return (
    <header className={`public-header ck-header${menuMo ? " ck-menu-open" : ""}`}>
      <div className="container ck-header-inner">
        <Logo wordmark />
        <button
          type="button"
          className="ck-menu-toggle"
          aria-label={menuMo ? "Đóng menu" : "Mở menu"}
          aria-expanded={menuMo}
          aria-controls="ck-header-menu"
          onClick={() => setMenuTai(menuMo ? null : pathname)}
        >
          {menuMo ? <X size={22} /> : <Menu size={22} />}
        </button>
        <div className="ck-header-menu" id="ck-header-menu">
          <nav aria-label="Điều hướng chính">
            <NavLink to="/" end onClick={dong}>
              Trang chủ
            </NavLink>
            <NavLink to="/viec-lam" onClick={dong}>
              Việc làm
            </NavLink>
            <NavLink to="/gioi-thieu" onClick={dong}>
              Về AT
            </NavLink>
          </nav>
          <div className="ck-header-actions">
            {user ? (
              <>
                <Link
                  className="btn outline"
                  to={homeByRole[user.maVaiTro]}
                  onClick={dong}
                >
                  Khu vực của tôi
                </Link>
                <button
                  className="btn soft"
                  onClick={() => {
                    dong();
                    logout();
                  }}
                >
                  Đăng xuất
                </button>
              </>
            ) : (
              <>
                <Link className="btn outline" to="/dang-nhap" onClick={dong}>
                  Đăng nhập
                </Link>
                <Link className="btn primary" to="/dang-ky" onClick={dong}>
                  Đăng ký
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
