import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { Eye, EyeOff, CheckCircle2, Sparkles } from "lucide-react";
import { useAuth } from "../../contexts/useAuth";
import { ErrorBox } from "../../components/common/Feedback";
import "./CongKhai.css";

const BUOC_MO_PHONG = ["Đã nộp", "Đang xét", "Phỏng vấn", "Kết quả"];

// Khung thuong hieu ben trai trang dang nhap / dang ky (chi hien tren man hinh rong)
export function ThuongHieuAuth({ tieuDe, diemManh }) {
  return (
    <aside className="ck-auth-brand" aria-hidden="true">
      <div className="ck-auth-brand-top">
        <span className="ck-auth-brand-mark">
          <img src="/at-logo.svg" alt="" width="36" height="36" />
          AT Careers
        </span>
        <h2>{tieuDe}</h2>
        <ul>
          {diemManh.map((d) => (
            <li key={d}>
              <CheckCircle2 size={18} />
              {d}
            </li>
          ))}
        </ul>
      </div>
      <div className="ck-mock">
        <div className="ck-mock-head">
          <span className="ck-mock-avatar" />
          <div className="ck-mock-lines">
            <span />
            <span />
          </div>
          <span className="ck-mock-ai">
            <Sparkles size={12} />
            AI đã chấm
          </span>
        </div>
        <div className="ck-mock-bar">
          <span />
        </div>
        <ol className="ck-mock-steps">
          {BUOC_MO_PHONG.map((b, i) => (
            <li key={b} className={i < 3 ? "xong" : ""}>
              <span />
              {b}
            </li>
          ))}
        </ol>
      </div>
    </aside>
  );
}
export default function DangNhap() {
  const { user, login } = useAuth(),
    location = useLocation();
  const [email, setEmail] = useState(""),
    [password, setPassword] = useState(""),
    [show, setShow] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  if (user) return <Navigate to="/" replace />;
  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await login({
        thuDienTu: email.trim(),
        matKhau: password,
      });
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="ck-auth">
      <ThuongHieuAuth
        tieuDe="Theo dõi trọn vẹn hành trình ứng tuyển của bạn"
        diemManh={[
          "Tìm các vị trí đang mở theo từ khóa và địa điểm",
          "Gửi CV PDF và theo dõi trạng thái hồ sơ",
          "Nhận lịch hẹn và kết quả phỏng vấn ngay trên hệ thống",
        ]}
      />
      <section className="ck-auth-card">
        <h1>Đăng nhập</h1>
        <p className="muted">Chào mừng bạn quay lại! Đăng nhập để tiếp tục.</p>
        {location.state?.notice && (
          <div className="success-box" role="status">
            {location.state.notice}
          </div>
        )}
        {location.state?.registered && (
          <div className="success-box">
            Đăng ký thành công. Hãy đăng nhập để tiếp tục.
          </div>
        )}
        <form onSubmit={submit}>
          <label className="field">
            Email
            <input
              type="email"
              required
              maxLength={191}
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email của bạn"
            />
          </label>
          <label className="field">
            Mật khẩu
            <div className="password-field">
              <input
                type={show ? "text" : "password"}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                aria-label={show ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                onClick={() => setShow(!show)}
              >
                {show ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </label>
          {error && <ErrorBox message={error} />}
          <button className="btn primary full" type="submit" disabled={busy}>
            {busy ? "Đang đăng nhập…" : "Đăng nhập"}
          </button>
        </form>
        <p className="auth-bottom">
          Chưa có tài khoản? <Link to="/dang-ky">Đăng ký ngay</Link>
        </p>
      </section>
    </div>
  );
}
