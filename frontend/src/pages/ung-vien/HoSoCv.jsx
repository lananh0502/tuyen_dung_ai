import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../services/apiClient";
import { useAuth } from "../../contexts/useAuth";
import { dateTime } from "../../utils/format";
import { Loading } from "../../components/common/Feedback";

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

  return (
    <>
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
          <div className="profile-grid">
            <section className="panel">
              <h2>Thông tin cá nhân</h2>

              <div className="profile-avatar">
                {anhUrl ? (
                  <img src={anhUrl} alt="Ảnh đại diện của bạn" />
                ) : (
                  <span>{user.hoTen?.slice(0, 1)}</span>
                )}
              </div>

              <form ref={formAnh} onSubmit={taiAnh}>
                <label className="field">
                  Ảnh đại diện
                  <input
                    type="file"
                    accept="image/jpeg,image/png"
                    required
                    disabled={!!busy}
                    onChange={(e) =>
                      setTepAnh(e.target.files[0] || null)
                    }
                  />
                  <small>JPG/PNG, tối đa 2 MB.</small>
                </label>

                <button
                  className="btn outline"
                  disabled={!!busy || !tepAnh}
                >
                  {busy === "anh" ? "Đang tải…" : "Lưu ảnh"}
                </button>
              </form>

              <form onSubmit={luuNgaySinh}>
                <label className="field">
                  Ngày sinh
                  <input
                    type="date"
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

              <label className="field">
                Email
                <input value={user.thuDienTu || ""} readOnly />
              </label>
            </section>

            <section className="panel">
              <h2>Hồ sơ nghề nghiệp</h2>

              <form onSubmit={luuHoSo}>
                {truongHoSo.map(([key, label, max], index) => (
                  <label className="field" key={key}>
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

                <button className="btn primary" disabled={!!busy}>
                  {busy === "ho-so" ? "Đang lưu…" : "Lưu hồ sơ"}
                </button>
              </form>
            </section>

            <section className="panel">
              <h2>Đổi mật khẩu</h2>
              <p className="muted">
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

          <section className="panel">
            <h2>CV của tôi</h2>

            <p className="muted">
              CV đã ẩn không xuất hiện trong danh sách này.
              Hồ sơ đã nộp vẫn giữ CV đã chọn.
            </p>

            <form
              ref={formCv}
              onSubmit={taiCv}
              className="cv-upload-form"
            >
              <label className="field">
                Tải CV mới
                <input
                  type="file"
                  accept="application/pdf,.pdf"
                  required
                  disabled={!!busy}
                  onChange={(e) =>
                    setTepCv(e.target.files[0] || null)
                  }
                />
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
              <p>Bạn chưa có CV đang sử dụng.</p>
            ) : (
              <div className="cv-list">
                {cvs.map((cv) => (
                  <article className="cv-item" key={cv.idCv}>
                    <div>
                      <strong>{cv.tenTepGoc}</strong>
                      <small>
                        {dungLuong(cv.kichThuocByte)} ·{" "}
                        {dateTime(cv.ngayTao)}
                      </small>
                    </div>

                    <div className="cv-actions">
                      <button
                        type="button"
                        className="btn outline"
                        disabled={!!busy}
                        onClick={() => moCv(cv, false)}
                      >
                        Xem
                      </button>

                      <button
                        type="button"
                        className="btn outline"
                        disabled={!!busy}
                        onClick={() => moCv(cv, true)}
                      >
                        Tải xuống
                      </button>

                      <button
                        type="button"
                        className="btn danger-outline"
                        disabled={!!busy}
                        onClick={() => anCv(cv)}
                      >
                        Ẩn CV
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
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
    </>
  );
}