import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { dangKy } from "../../services/authService";
import { useAuth } from "../../contexts/useAuth";
import { homeByRole } from "../../utils/roles";
import { ErrorBox } from "../../components/common/Feedback";
import { ThuongHieuAuth } from "./DangNhap";
import "./CongKhai.css";
export default function DangKy() {
  const { user } = useAuth(),
    navigate = useNavigate();
  const [form, setForm] = useState({
      hoTen: "",
      thuDienTu: "",
      soDienThoai: "",
      matKhau: "",
      xacNhan: "",
    }),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  if (user) return <Navigate to={homeByRole[user.maVaiTro]} replace />;
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    if (form.matKhau !== form.xacNhan) {
      setError("Mật khẩu xác nhận không khớp.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await dangKy({
        hoTen: form.hoTen.trim(),
        thuDienTu: form.thuDienTu.trim(),
        soDienThoai: form.soDienThoai.trim() || null,
        matKhau: form.matKhau,
      });
      navigate("/dang-nhap", { replace: true, state: { registered: true } });
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="ck-auth ck-auth-register">
      <ThuongHieuAuth
        tieuDe="Bắt đầu ứng tuyển tại AT chỉ trong vài phút"
        diemManh={[
          "Tạo tài khoản ứng viên miễn phí",
          "Lưu CV PDF để dùng lại cho nhiều vị trí",
          "CV được hỗ trợ sàng lọc bằng AI, nhà tuyển dụng phản hồi nhanh hơn",
        ]}
      />
      <section className="ck-auth-card">
        <h1>Tạo tài khoản ứng viên</h1>
        <p className="muted">Tạo tài khoản để bắt đầu hành trình ứng tuyển.</p>
        <form onSubmit={submit}>
          <label className="field">
            Họ và tên
            <input
              name="hoTen"
              required
              maxLength={150}
              autoComplete="name"
              value={form.hoTen}
              onChange={change}
            />
          </label>
          <div className="ck-field-row">
            <label className="field">
              Email
              <input
                name="thuDienTu"
                type="email"
                required
                maxLength={191}
                autoComplete="email"
                value={form.thuDienTu}
                onChange={change}
              />
            </label>
            <label className="field">
              Số điện thoại
              <input
                name="soDienThoai"
                type="tel"
                maxLength={20}
                autoComplete="tel"
                value={form.soDienThoai}
                onChange={change}
              />
            </label>
          </div>
          <div className="ck-field-row">
            <label className="field">
              Mật khẩu
              <input
                name="matKhau"
                type="password"
                required
                minLength={8}
                maxLength={64}
                autoComplete="new-password"
                value={form.matKhau}
                onChange={change}
              />
              <small>Độ dài từ 8 đến 64 ký tự.</small>
            </label>
            <label className="field">
              Xác nhận mật khẩu
              <input
                name="xacNhan"
                type="password"
                required
                autoComplete="new-password"
                value={form.xacNhan}
                onChange={change}
              />
            </label>
          </div>
          {error && <ErrorBox message={error} />}
          <button className="btn primary full" type="submit" disabled={busy}>
            {busy ? "Đang tạo tài khoản…" : "Tạo tài khoản"}
          </button>
        </form>
        <p className="auth-bottom">
          Đã có tài khoản? <Link to="/dang-nhap">Đăng nhập</Link>
        </p>
      </section>
    </div>
  );
}
