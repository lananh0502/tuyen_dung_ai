import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Header from "../components/navigation/Header";
export default function PublicLayout() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <>
      <Header />
      <main>
        <Outlet />
      </main>
      <footer className="footer">
        <div className="container">
          AT <span>Kết nối cơ hội · Đồng hành cùng ứng viên</span>
        </div>
      </footer>
    </>
  );
}
