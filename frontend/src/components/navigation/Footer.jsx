import { Link } from "react-router-dom";
import { Mail, MapPin } from "lucide-react";

const NAM = new Date().getFullYear();

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container site-footer-grid">
        <div className="site-footer-brand">
          <Link to="/" className="logo" aria-label="AT — Trang chủ">
            <img src="/at-logo.svg" alt="" width="36" height="36" />
            <span>AT Careers</span>
          </Link>
          <p>
            Hệ thống tuyển dụng nội bộ: đăng tin, nhận hồ sơ, xếp lịch phỏng vấn
            và hỗ trợ sàng lọc CV bằng AI.
          </p>
        </div>
        <div>
          <h3>Ứng viên</h3>
          <Link to="/viec-lam">Việc làm đang tuyển</Link>
          <Link to="/dang-ky">Tạo tài khoản</Link>
          <Link to="/dang-nhap">Theo dõi hồ sơ</Link>
        </div>
        <div>
          <h3>Về AT</h3>
          <Link to="/gioi-thieu">Giới thiệu</Link>
          <Link to="/gioi-thieu#quy-trinh">Quy trình tuyển dụng</Link>
          <Link to="/gioi-thieu#ai">AI hỗ trợ đánh giá</Link>
        </div>
        <div>
          <h3>Liên hệ</h3>
          <span><MapPin size={15} /> Hà Nội, Việt Nam</span>
          <span><Mail size={15} /> tuyendung@at.local</span>
        </div>
      </div>
      <div className="container site-footer-bottom">
        <span>© {NAM} AT. Đồ án chuyên ngành — dữ liệu minh họa.</span>
        <span>Kết nối cơ hội · Đồng hành cùng ứng viên</span>
      </div>
    </footer>
  );
}
