import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { useAuth } from "../../contexts/useAuth";
import { ErrorBox } from "../../components/common/Feedback";
import Logo from "../../components/navigation/Logo";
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
    <div className="auth-page auth-sign-in">
      <section className="auth-card">
        <Logo />
        <h1>Đăng nhập</h1>
        <p className="muted">Chào mừng bạn quay lại!</p>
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
