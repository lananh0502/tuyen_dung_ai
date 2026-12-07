import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../services/apiClient";
import { useAuth } from "../../contexts/useAuth";
import { dateTime, ngay } from "../../utils/format";
import { Loading } from "../../components/common/Feedback";
import usePhanTrang from "../../utils/usePhanTrang";
import PhanTrang from "../../components/common/PhanTrang";
import {
  Camera,
  Download,
  Eye,
  EyeOff,
  FileText,
  KeyRound,
  Mail,
  MapPin,
  Phone,
  UploadCloud,
  UserRound,
} from "lucide-react";
import "./HoSoCv.css";

const truongHoSo = [
  ["hoTen", "Họ và tên", 150],
  ["soDienThoai", "Số điện thoại", 20],
  ["tieuDeHoSo", "Tiêu đề hồ sơ", 200],
  ["diaChi", "Địa chỉ", 255],
  ["gioiThieu", "Giới thiệu bản thân", 10000],
  ["hocVan", "Học vấn", 10000],
  ["kinhNghiem", "Kinh nghiệm làm việc", 10000],
  ["kyNang", "Kỹ năng", 10000],
];

function ngayHienTai() {
  const d = new Date();

  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}

function dungLuong(soByte) {
  return `${(Number(soByte) / 1024 / 1024).toFixed(2)} MB`;
}

function chuyenHoSo(duLieu) {
  return Object.fromEntries(
    truongHoSo.map(([key]) => [key, duLieu[key] || ""]),
  );
}

export default function HoSoCv() {
  const { user, logout, capNhatTaiKhoan } = useAuth();
  const navigate = useNavigate();

  const [hoSo, setHoSo] = useState(null);
  const [ngaySinh, setNgaySinh] = useState("");
  const [cvs, setCvs] = useState([]);
  const [anhUrl, setAnhUrl] = useState("");

  const [loading, setLoading] = useState(true);
  const [retry, setRetry] = useState(0);
  const [loi, setLoi] = useState("");
  const [thanhCong, setThanhCong] = useState("");
  const [busy, setBusy] = useState("");

  const [tepAnh, setTepAnh] = useState(null);
  const [tepCv, setTepCv] = useState(null);
  const [xemCv, setXemCv] = useState(null);

  const [matKhau, setMatKhau] = useState({
    hienTai: "",
    moi: "",
    xacNhan: "",
  });

  const anhHienTai = useRef("");
  const conHienThi = useRef(true);
  const khoaTacVu = useRef(false);
  const formAnh = useRef(null);
  const formCv = useRef(null);
  const dialog = useRef(null);

  const ptCv = usePhanTrang(cvs, 5);

  const hienAnh = useCallback((blob) => {
    if (!conHienThi.current) return;

    if (anhHienTai.current) {
      URL.revokeObjectURL(anhHienTai.current);
    }

    anhHienTai.current = blob ? URL.createObjectURL(blob) : "";
    setAnhUrl(anhHienTai.current);
  }, []);

  // Đọc hồ sơ, ngày sinh, danh sách CV và ảnh đại diện.
  useEffect(() => {
    conHienThi.current = true;

    const controller = new AbortController();
    let active = true;

    async function load() {
      try {
        const [profile, date, list, avatar] = await Promise.all([
          api("/ho-so-ung-vien/cua-toi", {
            signal: controller.signal,
          }),
          api("/tai-khoan/toi/ngay-sinh", {
            signal: controller.signal,
          }),
          api("/cv/cua-toi", {
            signal: controller.signal,
          }),
          api("/tai-khoan/toi/anh-dai-dien", {
            signal: controller.signal,
            responseType: "blob",
          }).catch((error) => {
            // Chưa có ảnh là trạng thái bình thường.
            if (error.status === 404) return null;
            throw error;
          }),
        ]);

        if (!active) return;

        setHoSo(chuyenHoSo(profile));
        setNgaySinh(date.ngaySinh || "");
        setCvs(list);
        hienAnh(avatar);
        setLoi("");
      } catch (error) {
        if (active && error.name !== "AbortError") {
          setLoi(error.message);
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    load();

    return () => {
      active = false;
      conHienThi.current = false;
      controller.abort();

      if (anhHienTai.current) {
        URL.revokeObjectURL(anhHienTai.current);
      }

      anhHienTai.current = "";
    };
  }, [retry, hienAnh]);

  // Cửa sổ xem PDF; thu hồi URL khi đóng.
  useEffect(() => {
    const element = dialog.current;

    if (!xemCv) {
      if (element?.open) element.close();
      return;
    }

    element.showModal();

    return () => URL.revokeObjectURL(xemCv.url);
  }, [xemCv]);

  async function thucHien(ten, congViec, thongBao) {
    if (khoaTacVu.current) return;

    khoaTacVu.current = true;
    setBusy(ten);
    setLoi("");
    setThanhCong("");

    try {
      await congViec();

      if (thongBao) {
        setThanhCong(thongBao);
      }
    } catch (error) {
      setLoi(error.message);
    } finally {
      khoaTacVu.current = false;
      setBusy("");
    }
  }

  function luuHoSo(event) {
    event.preventDefault();

    thucHien(
      "ho-so",
      async () => {
        const result = await api("/ho-so-ung-vien/cua-toi", {
          method: "PUT",
          body: {
            ...hoSo,
            hoTen: hoSo.hoTen.trim(),
          },
        });

        setHoSo(chuyenHoSo(result));

        capNhatTaiKhoan({
          hoTen: result.hoTen,
          soDienThoai: result.soDienThoai,
        });
      },
      "Đã lưu hồ sơ cá nhân.",
    );
  }

  function luuNgaySinh(event) {
    event.preventDefault();

    thucHien(
      "ngay-sinh",
      async () => {
        const result = await api("/tai-khoan/toi/ngay-sinh", {
          method: "PUT",
          body: { ngaySinh: ngaySinh || null },
        });

        setNgaySinh(result.ngaySinh || "");
      },
      "Đã lưu ngày sinh.",
    );
  }

  function taiAnh(event) {
    event.preventDefault();
    if (!tepAnh) return;

    if (
      !/\.(png|jpe?g)$/i.test(tepAnh.name) ||
      tepAnh.size > 2 * 1024 * 1024
    ) {
      setLoi("Chọn ảnh JPG/PNG tối đa 2 MB.");
      setThanhCong("");
      return;
    }

    thucHien(
      "anh",
      async () => {
        const data = new FormData();
        data.append("tep", tepAnh);

        await api("/tai-khoan/toi/anh-dai-dien", {
          method: "POST",
          body: data,
        });
        window.dispatchEvent(new Event("avatar-updated"));
        setTepAnh(null);
        formAnh.current.reset();

        try {
          hienAnh(
            await api("/tai-khoan/toi/anh-dai-dien", {
              responseType: "blob",
            }),
          );
        } catch (error) {
          throw new Error(
            `Ảnh đã lưu, nhưng chưa hiển thị được: ${error.message}`,
            { cause: error },
          );
        }
      },
      "Đã cập nhật ảnh đại diện.",
    );
  }

  function doiMatKhau(event) {
    event.preventDefault();

    if (matKhau.moi !== matKhau.xacNhan) {
      setLoi("Mật khẩu xác nhận không khớp.");
      setThanhCong("");
      return;
    }

    thucHien("mat-khau", async () => {
      await api("/tai-khoan/toi/doi-mat-khau", {
        method: "POST",
        body: {
          matKhauHienTai: matKhau.hienTai,
          matKhauMoi: matKhau.moi,
        },
      });

      logout();

      navigate("/dang-nhap", {
        replace: true,
        state: {
          notice:
            "Đổi mật khẩu thành công. Hãy đăng nhập bằng mật khẩu mới.",
        },
      });
    });
  }

  function taiCv(event) {
    event.preventDefault();
    if (!tepCv) return;

    if (
      !/\.pdf$/i.test(tepCv.name) ||
      tepCv.size > 5 * 1024 * 1024
    ) {
      setLoi("Chọn CV PDF tối đa 5 MB.");
      setThanhCong("");
      return;
    }

    thucHien(
      "cv",
      async () => {
        const data = new FormData();
        data.append("tep", tepCv);

        await api("/cv/tai-len", {
          method: "POST",
          body: data,
        });

        setTepCv(null);
        formCv.current.reset();

        try {
          setCvs(await api("/cv/cua-toi"));
        } catch (error) {
          throw new Error(
            `CV đã tải lên, nhưng chưa tải lại được danh sách: ${error.message}`,
            { cause: error },
          );
        }
      },
      "Đã tải CV lên.",
    );
  }

  function moCv(cv, taiXuong) {
    thucHien(`cv-${cv.idCv}`, async () => {
      const blob = await api(`/cv/${cv.idCv}/tai-xuong`, {
        responseType: "blob",
      });

      if (!conHienThi.current) return;

      const url = URL.createObjectURL(blob);

      if (taiXuong) {
        const link = document.createElement("a");
        link.href = url;
        link.download = cv.tenTepGoc;

        document.body.appendChild(link);
        link.click();
        link.remove();

        setTimeout(() => URL.revokeObjectURL(url), 1000);
      } else {
        setXemCv({ url, ten: cv.tenTepGoc });
      }
    });
  }

  function anCv(cv) {
    if (busy) return;

    const dongY = window.confirm(
      `Ẩn ${cv.tenTepGoc}? CV này sẽ không dùng được để ứng tuyển mới. Hồ sơ đã nộp vẫn giữ CV.`,
    );

    if (!dongY) return;

    thucHien(
      `cv-${cv.idCv}`,
      async () => {
        await api(`/cv/${cv.idCv}/an`, { method: "PATCH" });

        setCvs((list) =>
          list.filter((item) => item.idCv !== cv.idCv),
        );
      },
      "Đã ẩn CV.",
    );
  }

  const daDien = hoSo
    ? truongHoSo.filter(([key]) => String(hoSo[key] || "").trim()).length +
      (ngaySinh ? 1 : 0) +
      (anhUrl ? 1 : 0) +
      (cvs.length ? 1 : 0)
    : 0;
  const tongMuc = truongHoSo.length + 3;
  const phanTram = Math.round((daDien / tongMuc) * 100);

  return (
    <div className="hscv-page">
      <header className="workspace-intro profile-intro">
        <h1>Hồ sơ & CV</h1>
        <p className="muted">
          Cập nhật thông tin cá nhân và quản lý CV của bạn.
        </p>
      </header>

      {loi && (
        <div className="error-box" role="alert">
          {loi}
        </div>
      )}

      {thanhCong && (
        <div className="success-box" role="status">
          {thanhCong}
        </div>
      )}

      {loading ? (
        <Loading />
      ) : !hoSo ? (
        <button
          className="btn outline"
          onClick={() => {
            setLoading(true);
            setRetry((v) => v + 1);
          }}
        >
          Thử lại
        </button>
      ) : (
        <>
          <section className="hscv-summary">
            <div className="hscv-avatar">
              {anhUrl ? (
                <img src={anhUrl} alt="Ảnh đại diện của bạn" />
              ) : (
                <span>{user.hoTen?.slice(0, 1)}</span>
              )}
            </div>

            <div className="hscv-summary-info">
              <h2>{hoSo.hoTen || user.hoTen}</h2>
              <p className="hscv-headline">
                {hoSo.tieuDeHoSo || "Chưa có tiêu đề hồ sơ"}
              </p>
              <ul>
                <li>
                  <Mail size={14} /> {user.thuDienTu || "Chưa cập nhật"}
                </li>
                <li>
                  <Phone size={14} /> {hoSo.soDienThoai || "Chưa cập nhật"}
                </li>
                <li>
                  <MapPin size={14} /> {hoSo.diaChi || "Chưa cập nhật"}
                </li>
                {ngaySinh && (
                  <li>
                    <UserRound size={14} /> Sinh ngày {ngay(ngaySinh)}
                  </li>
                )}
              </ul>
            </div>

            <div className="hscv-progress">
              <div className="hscv-progress-head">
                <span>Mức hoàn thiện hồ sơ</span>
                <strong>{phanTram}%</strong>
              </div>
              <div className="hscv-progress-bar">
                <span style={{ width: `${phanTram}%` }} />
              </div>
              <small>
                Đã điền {daDien}/{tongMuc} mục (thông tin, ảnh, ngày sinh, CV).
              </small>
            </div>
          </section>

          <div className="hscv-grid">
            <div className="hscv-col">
              <section className="hscv-card">
                <h2 className="hscv-card-title">
                  <Camera size={18} /> Ảnh & thông tin tài khoản
                </h2>

                <form ref={formAnh} onSubmit={taiAnh}>
                  <label className="field">
                    Ảnh đại diện
                    <span className="hscv-file">
                      <input
                        type="file"
                        accept="image/jpeg,image/png"
                        required
                        disabled={!!busy}
                        onChange={(e) =>
                          setTepAnh(e.target.files[0] || null)
                        }
                      />
                      <span className="hscv-file-btn">Chọn ảnh</span>
                      <span className="hscv-file-name">
                        {tepAnh?.name || "Chưa chọn tệp"}
                      </span>
                    </span>
                    <small>JPG/PNG, tối đa 2 MB.</small>
                  </label>

                  <button
                    className="btn outline"
                    disabled={!!busy || !tepAnh}
                  >
                    {busy === "anh" ? "Đang tải…" : "Lưu ảnh"}
                  </button>
                </form>

                <form onSubmit={luuNgaySinh} className="hscv-divider">
                  <label className="field">
                    Ngày sinh
                    <input
                      type="date"
                      lang="vi"
                      max={ngayHienTai()}
                      value={ngaySinh}
                      disabled={!!busy}
                      onChange={(e) => setNgaySinh(e.target.value)}
                    />
                  </label>

                  <button className="btn outline" disabled={!!busy}>
                    {busy === "ngay-sinh"
                      ? "Đang lưu…"
                      : "Lưu ngày sinh"}
                  </button>
                </form>

                <label className="field hscv-divider">
                  Email đăng nhập
                  <input value={user.thuDienTu || ""} readOnly />
                </label>
              </section>

              <section className="hscv-card">
                <h2 className="hscv-card-title">
                  <KeyRound size={18} /> Đổi mật khẩu
                </h2>
                <p className="muted hscv-card-desc">
                  Sau khi đổi, bạn cần đăng nhập lại.
                </p>

                <form onSubmit={doiMatKhau}>
                  {[
                    ["hienTai", "Mật khẩu hiện tại"],
                    ["moi", "Mật khẩu mới"],
                    ["xacNhan", "Xác nhận mật khẩu mới"],
                  ].map(([key, label]) => (
                    <label className="field" key={key}>
                      {label}
                      <input
                        type="password"
                        required
                        minLength={key === "hienTai" ? 1 : 8}
                        maxLength={64}
                        autoComplete={
                          key === "hienTai"
                            ? "current-password"
                            : "new-password"
                        }
                        value={matKhau[key]}
                        disabled={!!busy}
                        onChange={(e) =>
                          setMatKhau({
                            ...matKhau,
                            [key]: e.target.value,
                          })
                        }
                      />
                    </label>
                  ))}

                  <button className="btn primary" disabled={!!busy}>
                    {busy === "mat-khau"
                      ? "Đang đổi…"
                      : "Đổi mật khẩu"}
                  </button>
                </form>
              </section>
            </div>

            <div className="hscv-col">
              <section className="hscv-card">
                <h2 className="hscv-card-title">
                  <FileText size={18} /> CV của tôi
                </h2>
                <p className="muted hscv-card-desc">
                  CV đã ẩn không xuất hiện trong danh sách này.
                  Hồ sơ đã nộp vẫn giữ CV đã chọn.
                </p>

                <form
                  ref={formCv}
                  onSubmit={taiCv}
                  className="hscv-upload"
                >
                  <span className="hscv-upload-icon">
                    <UploadCloud size={22} />
                  </span>
                  <label className="field">
                    Tải CV mới
                    <span className="hscv-file">
                      <input
                        type="file"
                        accept="application/pdf,.pdf"
                        required
                        disabled={!!busy}
                        onChange={(e) =>
                          setTepCv(e.target.files[0] || null)
                        }
                      />
                      <span className="hscv-file-btn">Chọn tệp PDF</span>
                      <span className="hscv-file-name">
                        {tepCv?.name || "Chưa chọn tệp"}
                      </span>
                    </span>
                    <small>PDF, tối đa 5 MB.</small>
                  </label>

                  <button
                    className="btn primary"
                    disabled={!!busy || !tepCv}
                  >
                    {busy === "cv" ? "Đang tải CV…" : "Tải CV lên"}
                  </button>
                </form>

                {!cvs.length ? (
                  <div className="hscv-empty">
                    <FileText size={22} />
                    <p>Bạn chưa có CV đang sử dụng. Tải CV dạng PDF để bắt đầu ứng tuyển.</p>
                  </div>
                ) : (
                  <>
                    <div className="hscv-cv-list">
                      {ptCv.phanTu.map((cv) => (
                        <article className="hscv-cv" key={cv.idCv}>
                          <span className="hscv-pdf">PDF</span>
                          <div className="hscv-cv-info">
                            <strong>{cv.tenTepGoc}</strong>
                            <small>
                              {dungLuong(cv.kichThuocByte)} · Tải lên{" "}
                              {dateTime(cv.ngayTao)}
                            </small>
                          </div>

                          <div className="hscv-cv-actions">
                            <button
                              type="button"
                              className="btn outline"
                              disabled={!!busy}
                              onClick={() => moCv(cv, false)}
                            >
                              <Eye size={15} /> Xem
                            </button>

                            <button
                              type="button"
                              className="btn outline"
                              disabled={!!busy}
                              onClick={() => moCv(cv, true)}
                            >
                              <Download size={15} /> Tải xuống
                            </button>

                            <button
                              type="button"
                              className="btn danger-outline"
                              disabled={!!busy}
                              onClick={() => anCv(cv)}
                            >
                              <EyeOff size={15} /> Ẩn CV
                            </button>
                          </div>
                        </article>
                      ))}
                    </div>
                    <PhanTrang {...ptCv} donVi="CV" />
                  </>
                )}
              </section>

              <section className="hscv-card">
                <h2 className="hscv-card-title">
                  <UserRound size={18} /> Hồ sơ nghề nghiệp
                </h2>
                <p className="muted hscv-card-desc">
                  Thông tin này giúp nhà tuyển dụng hiểu rõ hơn về bạn.
                </p>

                <form onSubmit={luuHoSo}>
                  <div className="hscv-form-grid">
                    {truongHoSo.map(([key, label, max], index) => (
                      <label
                        className={`field${index < 4 ? "" : " hscv-wide"}`}
                        key={key}
                      >
                        {label}

                        {index < 4 ? (
                          <input
                            type={
                              key === "soDienThoai" ? "tel" : "text"
                            }
                            required={key === "hoTen"}
                            maxLength={max}
                            value={hoSo[key]}
                            disabled={!!busy}
                            onChange={(e) =>
                              setHoSo({
                                ...hoSo,
                                [key]: e.target.value,
                              })
                            }
                          />
                        ) : (
                          <textarea
                            rows={3}
                            maxLength={max}
                            value={hoSo[key]}
                            disabled={!!busy}
                            onChange={(e) =>
                              setHoSo({
                                ...hoSo,
                                [key]: e.target.value,
                              })
                            }
                          />
                        )}
                      </label>
                    ))}
                  </div>

                  <div className="hscv-form-foot">
                    <button className="btn primary" disabled={!!busy}>
                      {busy === "ho-so" ? "Đang lưu…" : "Lưu hồ sơ"}
                    </button>
                  </div>
                </form>
              </section>
            </div>
          </div>
        </>
      )}

      <dialog
        ref={dialog}
        className="pdf-dialog"
        onClose={() => setXemCv(null)}
      >
        <div className="pdf-dialog-head">
          <strong>{xemCv?.ten}</strong>

          <button
            className="btn outline"
            type="button"
            onClick={() => dialog.current.close()}
          >
            Đóng
          </button>
        </div>

        {xemCv && (
          <iframe
            src={xemCv.url}
            title="Xem nội dung CV PDF"
          />
        )}

        <p className="muted">
          Nếu trình duyệt không hiển thị PDF, đóng cửa sổ
          và dùng nút Tải xuống.
        </p>
      </dialog>
    </div>
  );
}
