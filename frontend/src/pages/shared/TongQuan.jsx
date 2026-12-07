import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BarChart3,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  ClipboardCheck,
  Clock3,
  ExternalLink,
  FileText,
  FolderOpen,
  MapPin,
  Search,
  ShieldCheck,
  Upload,
  Users,
  Video,
} from "lucide-react";
import { useAuth } from "../../contexts/useAuth";
import { api } from "../../services/apiClient";
import { roleNames } from "../../utils/roles";
import { conLai, dateTime, gio, ngay, salary } from "../../utils/format";
import { Loading, ErrorBox } from "../../components/common/Feedback";
import TongQuanHr from "../nhan-vien/TongQuanHr";
import "./TongQuan.css";

const TRANG_THAI_HO_SO = {
  DA_NOP: "Đã nộp",
  SANG_LOC: "Sàng lọc",
  PHONG_VAN: "Phỏng vấn",
  DE_NGHI_TUYEN: "Đề nghị tuyển",
  TRUNG_TUYEN: "Trúng tuyển",
  TU_CHOI: "Từ chối",
  DA_RUT: "Đã rút",
};

const CAC_BUOC = ["DA_NOP", "SANG_LOC", "PHONG_VAN", "DE_NGHI_TUYEN", "TRUNG_TUYEN"];
const DANG_XU_LY = ["DA_NOP", "SANG_LOC", "PHONG_VAN", "DE_NGHI_TUYEN"];

const THU = ["Chủ nhật", "Thứ hai", "Thứ ba", "Thứ tư", "Thứ năm", "Thứ sáu", "Thứ bảy"];

function thoiGian(value) {
  const t = new Date(value || "").getTime();
  return Number.isNaN(t) ? 0 : t;
}

function linkHopHopLe(value) {
  try {
    const url = new URL(value);
    return ["https:", "http:"].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}

function dungLuong(soByte) {
  return `${(Number(soByte) / 1024 / 1024).toFixed(2)} MB`;
}

function TieuDe({ user, hienTai, moTa, children }) {
  const homNay = new Date(hienTai);
  return (
    <header className="tq-hero">
      <div>
        <span className="tq-eyebrow">
          {roleNames[user.maVaiTro]} · {THU[homNay.getDay()]}, {ngay(homNay)}
        </span>
        <h1>Xin chào, {user.hoTen}</h1>
        <p>{moTa}</p>
      </div>
      {children && <div className="tq-hero-actions">{children}</div>}
    </header>
  );
}

function TheSoLieu({ icon: Icon, nhan, giaTri, phu, mau = "brand", to }) {
  const noiDung = (
    <>
      <span className={`tq-stat-icon tq-tone-${mau}`}>
        <Icon size={20} />
      </span>
      <div>
        <span className="tq-stat-label">{nhan}</span>
        <strong>{giaTri}</strong>
        {phu && <small>{phu}</small>}
      </div>
    </>
  );
  return to ? (
    <Link className="tq-stat" to={to}>
      {noiDung}
    </Link>
  ) : (
    <section className="tq-stat">{noiDung}</section>
  );
}

function DauKhung({ tieuDe, moTa, to, nhanLink = "Xem tất cả" }) {
  return (
    <div className="tq-card-head">
      <div>
        <h2>{tieuDe}</h2>
        {moTa && <p>{moTa}</p>}
      </div>
      {to && (
        <Link className="tq-link" to={to}>
          {nhanLink} <ArrowRight size={15} />
        </Link>
      )}
    </div>
  );
}

/* ---------------------------- Ung vien ---------------------------- */

function TienDo({ trangThai }) {
  const dung = trangThai === "TU_CHOI" || trangThai === "DA_RUT";
  const viTri = CAC_BUOC.indexOf(trangThai);
  return (
    <ol
      className={`tq-pipe${dung ? ` tq-pipe-stop tq-pipe-${trangThai}` : ""}`}
      aria-label={`Tiến độ: ${TRANG_THAI_HO_SO[trangThai] || trangThai}`}
    >
      {CAC_BUOC.map((buoc, i) => {
        const lop = dung
          ? ""
          : i < viTri
            ? "done"
            : i === viTri
              ? "current"
              : "";
        return (
          <li key={buoc} className={lop}>
            <span className="tq-pipe-dot" />
            <span className="tq-pipe-label">{TRANG_THAI_HO_SO[buoc]}</span>
          </li>
        );
      })}
    </ol>
  );
}

function TongQuanUngVien({ user }) {
  const [duLieu, setDuLieu] = useState(null);
  const [viecLam, setViecLam] = useState([]);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [hienTai] = useState(() => Date.now());

  useEffect(() => {
    const c = new AbortController();
    let active = true;
    const opt = { signal: c.signal };

    Promise.all([
      api("/cv/cua-toi", opt),
      api("/ho-so-ung-tuyen/cua-toi", opt),
      api("/lich-phong-van", opt),
      api("/danh-gia-phong-van/cua-toi", opt).catch((e) => {
        if (e.name === "AbortError") throw e;
        return [];
      }),
    ])
      .then(async ([cvs, hoSo, lich, ketQua]) => {
        const ganDay = [...hoSo]
          .sort((a, b) => thoiGian(b.ngayNop) - thoiGian(a.ngayNop))
          .slice(0, 4);
        // Lay ten phong ban cua cac tin trong ho so gan day (API cong khai)
        const ids = [...new Set(ganDay.map((h) => h.idTinTuyenDung))];
        const chiTiet = await Promise.all(
          ids.map((id) =>
            api(`/tin-tuyen-dung/chi-tiet/${encodeURIComponent(id)}`, {
              ...opt,
              auth: false,
            }).catch(() => null),
          ),
        );
        const phongBan = new Map(
          chiTiet.filter(Boolean).map((t) => [t.idTinTuyenDung, t.tenPhongBan]),
        );
        if (active) {
          setDuLieu({ cvs, hoSo, lich, ketQua, ganDay, phongBan });
          setError("");
        }
      })
      .catch((e) => {
        if (active && e.name !== "AbortError") setError(e.message);
      });

    api("/tin-tuyen-dung/tim-kiem?trang=0&kichThuoc=3", { ...opt, auth: false })
      .then((d) => {
        if (active) setViecLam(d?.noiDung || []);
      })
      .catch(() => {});

    return () => {
      active = false;
      c.abort();
    };
  }, [retry]);

  if (error) {
    return (
      <>
        <TieuDe user={user} hienTai={hienTai} moTa="Theo dõi hành trình ứng tuyển của bạn." />
        <ErrorBox
          message={error}
          retry={() => {
            setError("");
            setDuLieu(null);
            setRetry((v) => v + 1);
          }}
        />
      </>
    );
  }

  if (!duLieu) {
    return (
      <>
        <TieuDe user={user} hienTai={hienTai} moTa="Theo dõi hành trình ứng tuyển của bạn." />
        <Loading />
      </>
    );
  }

  const { cvs, hoSo, lich, ketQua, ganDay, phongBan } = duLieu;
  const tenViTri = new Map(hoSo.map((h) => [String(h.idHoSoUngTuyen), h.tieuDeTin]));
  const sapToi = lich
    .filter((l) => l.trangThai === "DA_LEN_LICH" && thoiGian(l.thoiGianKetThuc) > hienTai)
    .sort((a, b) => thoiGian(a.thoiGianBatDau) - thoiGian(b.thoiGianBatDau));
  const dangXuLy = hoSo.filter((h) => DANG_XU_LY.includes(h.trangThai)).length;
  const soDat = ketQua.filter((k) => k.ketLuan === "DAT").length;
  const cvMoi = [...cvs].sort((a, b) => thoiGian(b.ngayTao) - thoiGian(a.ngayTao))[0];

  const moTa =
    hoSo.length === 0
      ? "Bạn chưa ứng tuyển vị trí nào. Hãy bắt đầu bằng việc khám phá các vị trí đang mở."
      : `Bạn có ${dangXuLy} hồ sơ đang được xử lý` +
        (sapToi.length ? ` và ${sapToi.length} lịch phỏng vấn sắp tới.` : ".");

  return (
    <div className="tq-page">
      <TieuDe user={user} hienTai={hienTai} moTa={moTa}>
        <Link className="btn outline" to="/ung-vien/ho-so">
          <FileText size={16} /> Cập nhật hồ sơ
        </Link>
        <Link className="btn primary" to="/viec-lam">
          <Search size={16} /> Tìm việc làm
        </Link>
      </TieuDe>

      <div className="tq-stats">
        <TheSoLieu
          icon={FileText}
          nhan="CV đang sử dụng"
          giaTri={cvs.length}
          phu={cvs.length ? "Sẵn sàng để ứng tuyển" : "Chưa có CV"}
          to="/ung-vien/ho-so"
        />
        <TheSoLieu
          icon={FolderOpen}
          nhan="Hồ sơ đã nộp"
          giaTri={hoSo.length}
          phu={`${dangXuLy} đang xử lý`}
          mau="blue"
          to="/ung-vien/ung-tuyen"
        />
        <TheSoLieu
          icon={CalendarDays}
          nhan="Phỏng vấn sắp tới"
          giaTri={sapToi.length}
          phu={
            sapToi.length
              ? `Gần nhất: ${ngay(sapToi[0].thoiGianBatDau)}`
              : "Chưa có lịch mới"
          }
          mau="amber"
          to="/ung-vien/lich-phong-van"
        />
        <TheSoLieu
          icon={ClipboardCheck}
          nhan="Kết quả đã công bố"
          giaTri={ketQua.length}
          phu={ketQua.length ? `${soDat} kết quả đạt` : "Chưa có kết quả"}
          mau="green"
          to="/ung-vien/ket-qua-phong-van"
        />
      </div>

      <div className="tq-grid">
        <section className="tq-card tq-span">
          <DauKhung
            tieuDe="Hồ sơ gần đây"
            moTa="Tiến độ xử lý các hồ sơ bạn nộp gần nhất."
            to="/ung-vien/ung-tuyen"
          />
          {ganDay.length === 0 ? (
            <div className="tq-empty">
              <span className="tq-empty-icon">
                <FolderOpen size={24} />
              </span>
              <strong>Chưa có hồ sơ ứng tuyển</strong>
              <p>Khi bạn nộp hồ sơ, tiến độ xử lý sẽ hiển thị tại đây.</p>
              <Link className="btn primary" to="/viec-lam">
                Xem việc làm đang tuyển
              </Link>
            </div>
          ) : (
            <ul className="tq-apps">
              {ganDay.map((h) => (
                <li key={h.idHoSoUngTuyen} className="tq-app">
                  <div className="tq-app-top">
                    <div className="tq-app-info">
                      <Link to={`/tin/${h.idTinTuyenDung}`} className="tq-app-title">
                        {h.tieuDeTin}
                      </Link>
                      <span className="tq-app-meta">
                        {phongBan.get(h.idTinTuyenDung) && (
                          <>
                            <Building2 size={14} />
                            {phongBan.get(h.idTinTuyenDung)}
                            <i aria-hidden="true">·</i>
                          </>
                        )}
                        Nộp ngày {ngay(h.ngayNop)}
                      </span>
                    </div>
                    <span className={`tq-badge tq-badge-${h.trangThai}`}>
                      {TRANG_THAI_HO_SO[h.trangThai] || h.trangThai}
                    </span>
                  </div>
                  <TienDo trangThai={h.trangThai} />
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="tq-side">
          <section className="tq-card">
            <DauKhung tieuDe="Lịch phỏng vấn sắp tới" to="/ung-vien/lich-phong-van" />
            {sapToi.length === 0 ? (
              <div className="tq-empty tq-empty-sm">
                <span className="tq-empty-icon">
                  <CalendarDays size={22} />
                </span>
                <strong>Chưa có lịch sắp tới</strong>
                <p>Lịch hẹn sẽ xuất hiện khi nhà tuyển dụng đặt lịch cho bạn.</p>
              </div>
            ) : (
              <ul className="tq-interviews">
                {sapToi.slice(0, 3).map((l) => {
                  const bd = new Date(l.thoiGianBatDau);
                  const trucTuyen = l.hinhThuc === "TRUC_TUYEN";
                  const link = trucTuyen && linkHopHopLe(l.duongDanCuocHop);
                  return (
                    <li key={l.idLichPhongVan}>
                      <div className="tq-date">
                        <small>Th{bd.getMonth() + 1}</small>
                        <strong>{bd.getDate()}</strong>
                      </div>
                      <div className="tq-iv-body">
                        <strong>
                          {tenViTri.get(String(l.idHoSoUngTuyen)) ||
                            `Hồ sơ #${l.idHoSoUngTuyen}`}
                        </strong>
                        <span>
                          <Clock3 size={14} /> Vòng {l.soVong} · {gio(l.thoiGianBatDau)} –{" "}
                          {gio(l.thoiGianKetThuc)}
                        </span>
                        <span>
                          {trucTuyen ? <Video size={14} /> : <MapPin size={14} />}
                          {trucTuyen ? "Trực tuyến" : l.diaDiem || "Trực tiếp"}
                        </span>
                        {link && (
                          <a
                            className="tq-link"
                            href={link}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            Mở cuộc họp <ExternalLink size={13} />
                          </a>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section className="tq-card">
            <DauKhung tieuDe="CV của bạn" to="/ung-vien/ho-so" nhanLink="Quản lý" />
            {cvMoi ? (
              <div className="tq-cv">
                <span className="tq-cv-icon">PDF</span>
                <div>
                  <strong>{cvMoi.tenTepGoc}</strong>
                  <small>
                    {dungLuong(cvMoi.kichThuocByte)} · Tải lên {dateTime(cvMoi.ngayTao)}
                  </small>
                </div>
              </div>
            ) : (
              <div className="tq-cv tq-cv-empty">
                <span className="tq-cv-icon">
                  <Upload size={18} />
                </span>
                <div>
                  <strong>Chưa có CV</strong>
                  <small>Tải CV dạng PDF để bắt đầu ứng tuyển.</small>
                </div>
              </div>
            )}
            {cvs.length > 1 && (
              <p className="tq-note">Bạn đang có {cvs.length} CV có thể dùng để ứng tuyển.</p>
            )}
          </section>
        </div>
      </div>

      <section className="tq-card">
        <DauKhung
          tieuDe="Việc làm mới nhất"
          moTa="Các vị trí vừa được đăng tại AT."
          to="/viec-lam"
        />
        {viecLam.length === 0 ? (
          <div className="tq-cta">
            <BriefcaseBusiness size={22} />
            <p>Khám phá các vị trí đang mở và tìm công việc phù hợp với bạn.</p>
            <Link className="btn primary" to="/viec-lam">
              Xem việc làm
            </Link>
          </div>
        ) : (
          <div className="tq-jobs">
            {viecLam.map((job) => (
              <Link key={job.idTinTuyenDung} className="tq-job" to={`/tin/${job.idTinTuyenDung}`}>
                <strong>{job.tieuDe}</strong>
                <span className="tq-job-dept">{job.tenPhongBan}</span>
                <span className="tq-job-meta">
                  <MapPin size={14} /> {job.diaDiem}
                </span>
                <div className="tq-job-foot">
                  <span className="tq-job-salary">{salary(job)}</span>
                  {job.hanNopHoSo && <small>{conLai(job.hanNopHoSo)}</small>}
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

/* ---------------------------- Quan tri ---------------------------- */

const VAI_TRO = ["UNG_VIEN", "NHAN_VIEN_TUYEN_DUNG", "QUAN_TRI"];

function BieuDoThanh({ dong }) {
  const lonNhat = Math.max(1, ...dong.map((d) => d.giaTri));
  const tong = dong.reduce((s, d) => s + d.giaTri, 0);
  return (
    <ul className="tq-bars">
      {dong.map((d) => (
        <li key={d.nhan} title={`${d.nhan}: ${d.giaTri}`}>
          <span className="tq-bar-label">{d.nhan}</span>
          <span className="tq-bar-track">
            <span
              className="tq-bar-fill"
              style={{ width: `${(d.giaTri / lonNhat) * 100}%` }}
            />
          </span>
          <span className="tq-bar-value">
            {d.giaTri}
            <small>{tong ? Math.round((d.giaTri / tong) * 100) : 0}%</small>
          </span>
        </li>
      ))}
    </ul>
  );
}

const LOI_TAT = [
  ["/quan-tri/tai-khoan", Users, "Quản lý tài khoản", "Tạo tài khoản nhân viên, khóa hoặc mở khóa người dùng."],
  ["/quan-tri/phong-ban", Building2, "Phòng ban", "Thêm, sửa và quản lý trạng thái các phòng ban."],
  ["/quan-tri/thong-ke", BarChart3, "Thống kê", "Báo cáo tuyển dụng theo tháng và phòng ban."],
  ["/quan-tri/vai-tro", ShieldCheck, "Vai trò & phân quyền", "Xem quyền hạn của từng vai trò trong hệ thống."],
];

function TongQuanQuanTri({ user }) {
  const [duLieu, setDuLieu] = useState(null);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [hienTai] = useState(() => Date.now());

  useEffect(() => {
    const c = new AbortController();
    let active = true;
    Promise.all([
      api("/admin/nguoi-dung", { signal: c.signal }),
      api("/admin/phong-ban", { signal: c.signal }),
      api("/ho-so-ung-tuyen", { signal: c.signal }),
    ])
      .then(([taiKhoan, phongBan, hoSo]) => {
        if (active) {
          setDuLieu({ taiKhoan, phongBan, hoSo });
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
  }, [retry]);

  const moTa = "Tình hình tài khoản, phòng ban và hồ sơ ứng tuyển trên hệ thống.";

  let noiDung;
  if (error) {
    noiDung = (
      <ErrorBox
        message={error}
        retry={() => {
          setError("");
          setDuLieu(null);
          setRetry((v) => v + 1);
        }}
      />
    );
  } else if (!duLieu) {
    noiDung = <Loading />;
  } else {
    const { taiKhoan, phongBan, hoSo } = duLieu;
    const tkHoatDong = taiKhoan.filter((t) => t.trangThai === "HOAT_DONG").length;
    const pbHoatDong = phongBan.filter((p) => p.trangThai === "HOAT_DONG").length;
    const hsXuLy = hoSo.filter((h) => DANG_XU_LY.includes(h.trangThai)).length;
    const hsTrung = hoSo.filter((h) => h.trangThai === "TRUNG_TUYEN").length;

    noiDung = (
      <>
        <div className="tq-stats">
          <TheSoLieu
            icon={Users}
            nhan="Tài khoản"
            giaTri={taiKhoan.length}
            phu={`${tkHoatDong} hoạt động · ${taiKhoan.length - tkHoatDong} bị khóa`}
            to="/quan-tri/tai-khoan"
          />
          <TheSoLieu
            icon={Building2}
            nhan="Phòng ban"
            giaTri={phongBan.length}
            phu={`${pbHoatDong} đang hoạt động`}
            mau="blue"
            to="/quan-tri/phong-ban"
          />
          <TheSoLieu
            icon={FolderOpen}
            nhan="Hồ sơ ứng tuyển"
            giaTri={hoSo.length}
            phu={`${hsXuLy} đang xử lý`}
            mau="amber"
            to="/quan-tri/thong-ke"
          />
          <TheSoLieu
            icon={ClipboardCheck}
            nhan="Trúng tuyển"
            giaTri={hsTrung}
            phu={
              hoSo.length
                ? `${Math.round((hsTrung / hoSo.length) * 100)}% tổng số hồ sơ`
                : "Chưa có hồ sơ"
            }
            mau="green"
            to="/quan-tri/thong-ke"
          />
        </div>

        <div className="tq-grid tq-grid-even">
          <section className="tq-card">
            <DauKhung tieuDe="Tài khoản & phòng ban" to="/quan-tri/tai-khoan" nhanLink="Quản lý" />
            <BieuDoThanh
              dong={VAI_TRO.map((v) => ({
                nhan: roleNames[v],
                giaTri: taiKhoan.filter((t) => t.maVaiTro === v).length,
              }))}
            />
            <h3 className="tq-sub">Trạng thái tài khoản</h3>
            <BieuDoThanh
              dong={[
                { nhan: "Đang hoạt động", giaTri: tkHoatDong },
                { nhan: "Bị khóa", giaTri: taiKhoan.length - tkHoatDong },
              ]}
            />
            <h3 className="tq-sub">Phòng ban</h3>
            <BieuDoThanh
              dong={[
                { nhan: "Đang hoạt động", giaTri: pbHoatDong },
                { nhan: "Ngừng hoạt động", giaTri: phongBan.length - pbHoatDong },
              ]}
            />
          </section>
          <section className="tq-card">
            <DauKhung tieuDe="Hồ sơ theo trạng thái" to="/quan-tri/thong-ke" nhanLink="Thống kê" />
            <BieuDoThanh
              dong={Object.entries(TRANG_THAI_HO_SO).map(([ma, ten]) => ({
                nhan: ten,
                giaTri: hoSo.filter((h) => h.trangThai === ma).length,
              }))}
            />
          </section>
        </div>
      </>
    );
  }

  return (
    <div className="tq-page">
      <TieuDe user={user} hienTai={hienTai} moTa={moTa} />
      {noiDung}
      <section className="tq-card">
        <DauKhung tieuDe="Truy cập nhanh" moTa="Các chức năng quản trị thường dùng." />
        <div className="tq-actions">
          {LOI_TAT.map(([to, Icon, ten, mt]) => (
            <Link key={to} className="tq-action" to={to}>
              <span className="tq-stat-icon tq-tone-brand">
                <Icon size={20} />
              </span>
              <strong>{ten}</strong>
              <p>{mt}</p>
              <span className="tq-link">
                Mở <ArrowRight size={14} />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

function TongQuanCoBan() {
  const { user } = useAuth();
  return user.maVaiTro === "QUAN_TRI" ? (
    <TongQuanQuanTri user={user} />
  ) : (
    <TongQuanUngVien user={user} />
  );
}

export default function TongQuan() {
  const { user } = useAuth();

  if (user.maVaiTro === "NHAN_VIEN_TUYEN_DUNG") {
    return <TongQuanHr />;
  }

  return <TongQuanCoBan />;
}
