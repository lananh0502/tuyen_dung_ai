import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../contexts/useAuth";
import { api } from "../../services/apiClient";
import { roleNames } from "../../utils/roles";
import { Loading, ErrorBox } from "../../components/common/Feedback";
import TongQuanHr from "../nhan-vien/TongQuanHr";
const sources = {
  UNG_VIEN: [
    ["CV đang sử dụng", "/cv/cua-toi"],
    ["Hồ sơ đã nộp", "/ho-so-ung-tuyen/cua-toi"],
    ["Lịch phỏng vấn", "/lich-phong-van"],
  ],
  NHAN_VIEN_TUYEN_DUNG: [
    ["Tin phụ trách", "/tin-tuyen-dung/cua-toi"],
    ["Hồ sơ ứng tuyển", "/ho-so-ung-tuyen"],
    ["Lịch phỏng vấn", "/lich-phong-van"],
  ],
  QUAN_TRI: [
    ["Tài khoản", "/admin/nguoi-dung"],
    ["Phòng ban", "/admin/phong-ban"],
    ["Hồ sơ ứng tuyển", "/ho-so-ung-tuyen"],
  ],
};
function TongQuanCoBan() {
  const { user } = useAuth();
  const [cards, setCards] = useState(null),
    [error, setError] = useState(""),
    [retry, setRetry] = useState(0);
  useEffect(() => {
    const c = new AbortController();
    let active = true;
    Promise.all(
      sources[user.maVaiTro].map(async ([label, path]) => ({
        label,
        count: (await api(path, { signal: c.signal })).length,
      })),
    )
      .then((data) => {
        if (active) {
          setCards(data);
          setError("");
        }
      })
      .catch((e) => {
        if (active && e.name !== "AbortError") setError(e.message);
      });
    return () => {
      active = false;
      c.abort();
    };
  }, [user.maVaiTro, retry]);
  return (
    <>
      <header className="workspace-intro overview-intro">
        <span className="eyebrow">{roleNames[user.maVaiTro]}</span>
        <h1>Xin chào, {user.hoTen}</h1>
        <p className="muted">Chào mừng bạn đến với AT.</p>
      </header>
      {error ? (
        <ErrorBox
          message={error}
          retry={() => {
            setError("");
            setCards(null);
            setRetry((v) => v + 1);
          }}
        />
      ) : !cards ? (
        <Loading />
      ) : (
        <div className="stats-grid">
          {cards.map((c) => (
            <section className="panel stat" key={c.label}>
              <span>{c.label}</span>
              <strong>{c.count}</strong>
            </section>
          ))}
        </div>
      )}
      <section className="panel welcome-panel">
        <h2>Cơ hội tuyển dụng</h2>
        <p>Xem các vị trí đang mở và thông tin công việc.</p>
        <Link className="btn primary" to="/viec-lam">
          Xem tin tuyển dụng
        </Link>
      </section>
    </>
  );
}
export default function TongQuan() {
  const { user } = useAuth();

  if (user.maVaiTro === "NHAN_VIEN_TUYEN_DUNG") {
    return <TongQuanHr />;
  }

  return <TongQuanCoBan />;
}
