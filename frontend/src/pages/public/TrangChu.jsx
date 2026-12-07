import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BadgeCheck,
  Briefcase,
  Building2,
  CalendarCheck,
  Clock3,
  FileUp,
  MapPin,
  Scale,
  Send,
  Sparkles,
  UserCheck,
  Wallet,
} from "lucide-react";
import { api } from "../../services/apiClient";
import { conLai, kyHieuPhongBan, salary, workTypes } from "../../utils/format";
import { useAuth } from "../../contexts/useAuth";
import "./TrangChu.css";

const TU_KHOA_GOI_Y = ["Java", "ReactJS", "Dữ liệu", "Marketing", "Thực tập"];

const QUY_TRINH = [
  {
    icon: FileUp,
    tieuDe: "Tạo hồ sơ & tải CV",
    moTa: "Đăng ký tài khoản, cập nhật thông tin cá nhân và tải CV định dạng PDF.",
  },
  {
    icon: Send,
    tieuDe: "Nộp hồ sơ",
    moTa: "Chọn vị trí phù hợp và nộp hồ sơ chỉ với vài thao tác.",
  },
  {
    icon: CalendarCheck,
    tieuDe: "Phỏng vấn",
    moTa: "Nhận lịch phỏng vấn ngay trên hệ thống, xem thời gian và hình thức.",
  },
  {
    icon: BadgeCheck,
    tieuDe: "Nhận kết quả",
    moTa: "Theo dõi trạng thái hồ sơ và kết quả phỏng vấn ở một nơi.",
  },
];

const KICH_THUOC = 50;

// Bo dau va viet thuong de dem dia diem khong bi trung ("Ha Noi" va "Hà Nội").
const chuanHoa = (s) =>
  (s || "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .trim();

function taiTrang(trang, signal) {
  const params = new URLSearchParams({
    tuKhoa: "",
    diaDiem: "",
    trang: String(trang),
    kichThuoc: String(KICH_THUOC),
  });
  return api(`/tin-tuyen-dung/tim-kiem?${params}`, { signal, auth: false });
}

// Lay toan bo tin con nhan ho so (dang mo, con han), sap xep moi nhat truoc.
async function taiTatCaTin(signal) {
  const dau = await taiTrang(0, signal);
  const conLaiTrang = Array.from(
    { length: Math.max(0, (dau.tongTrang || 1) - 1) },
    (_, i) => taiTrang(i + 1, signal),
  );
  const sau = await Promise.all(conLaiTrang);
  return {
    tong: dau.tongBanGhi ?? 0,
    ds: [dau, ...sau].flatMap((p) => p.noiDung || []),
  };
}

function thongKe({ tong, ds }) {
  return {
    tin: tong,
    phongBan: new Set(ds.map((j) => j.idPhongBan ?? j.tenPhongBan)).size,
    diaDiem: new Set(ds.map((j) => chuanHoa(j.diaDiem)).filter(Boolean)).size,
  };
}

export default function TrangChu({ searchForm, children }) {
  const { user } = useAuth() || {};
  const [duLieu, setDuLieu] = useState(null);
  const [trangThai, setTrangThai] = useState("loading");

  useEffect(() => {
    const controller = new AbortController();
    taiTatCaTin(controller.signal)
      .then((kq) => {
        setDuLieu(kq);
        setTrangThai("ok");
      })
      .catch((e) => {
        if (e.name !== "AbortError") setTrangThai("error");
      });
    return () => controller.abort();
  }, []);

  const so = duLieu ? thongKe(duLieu) : null;
  const moiNhat = duLieu ? duLieu.ds.slice(0, 6) : [];

  return (
    <div className="tc">
      <section className="tc-hero" aria-labelledby="home-title">
        <div className="container tc-hero-grid">
          <div className="tc-hero-copy">
            <span className="tc-pill">
              <Sparkles size={14} /> Tuyển dụng minh bạch, có AI hỗ trợ sàng lọc
            </span>
            <h1 id="home-title">
              Tìm công việc <em>phù hợp</em> với bạn tại AT
            </h1>
            <p>
              Khám phá các vị trí đang tuyển, nộp hồ sơ trực tuyến và theo dõi
              tiến độ ứng tuyển — từ lúc gửi CV đến khi nhận kết quả.
            </p>
            <div className="tc-search">{searchForm}</div>
            <div className="tc-chips">
              <span>Gợi ý:</span>
              {TU_KHOA_GOI_Y.map((tu) => (
                <Link
                  key={tu}
                  to={`/viec-lam?${new URLSearchParams({ tuKhoa: tu, diaDiem: "", trang: "0" })}`}
                >
                  {tu}
                </Link>
              ))}
            </div>
          </div>
          <figure className="tc-hero-anh" aria-hidden="true">
            <img
              src="/at-hero.png"
              alt=""
              width="612"
              height="459"
              fetchPriority="high"
            />
          </figure>
        </div>

        {trangThai !== "error" && (
          <div className="container">
            <dl className="tc-stats" aria-busy={trangThai === "loading"}>
              <div>
                <dt>
                  <Briefcase size={18} />
                </dt>
                <dd>
                  <strong>{so ? so.tin : "–"}</strong>
                  <span>Vị trí đang nhận hồ sơ</span>
                </dd>
              </div>
              <div>
                <dt>
                  <Building2 size={18} />
                </dt>
                <dd>
                  <strong>{so ? so.phongBan : "–"}</strong>
                  <span>Phòng ban đang tuyển</span>
                </dd>
              </div>
              <div>
                <dt>
                  <MapPin size={18} />
                </dt>
                <dd>
                  <strong>{so ? so.diaDiem : "–"}</strong>
                  <span>Địa điểm làm việc</span>
                </dd>
              </div>
            </dl>
          </div>
        )}
      </section>

      {children && <div className="container tc-results">{children}</div>}

      {trangThai === "ok" && moiNhat.length > 0 && (
        <section className="container tc-section" aria-labelledby="tc-moi-nhat">
          <div className="tc-section-head">
            <div>
              <span className="tc-eyebrow">Cơ hội mới</span>
              <h2 id="tc-moi-nhat">Việc làm mới nhất</h2>
              <p>Các vị trí vừa được đăng và vẫn còn hạn nộp hồ sơ.</p>
            </div>
            <Link className="btn outline" to="/viec-lam">
              Xem tất cả việc làm <ArrowRight size={16} />
            </Link>
          </div>
          <div className="tc-jobs">
            {moiNhat.map((job, i) => (
              <Link
                key={job.idTinTuyenDung}
                to={`/tin/${job.idTinTuyenDung}`}
                className="tc-job"
              >
                <div className="tc-job-top">
                  <span className={`tc-job-logo tone-${i % 3}`}>
                    {kyHieuPhongBan(job.tenPhongBan)}
                  </span>
                  <span className="tc-job-type">
                    {workTypes[job.hinhThucLamViec] || job.hinhThucLamViec}
                  </span>
                </div>
                <h3>{job.tieuDe}</h3>
                <span className="tc-job-dept">{job.tenPhongBan}</span>
                <div className="tc-job-meta">
                  <span>
                    <Wallet size={14} /> {salary(job)}
                  </span>
                  <span>
                    <MapPin size={14} /> {job.diaDiem}
                  </span>
                </div>
                <div className="tc-job-foot">
                  <span>
                    <Clock3 size={14} /> {conLai(job.hanNopHoSo)}
                  </span>
                  <ArrowRight size={16} className="tc-job-arrow" />
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="tc-band" aria-labelledby="tc-quy-trinh">
        <div className="container">
          <div className="tc-section-head tc-center">
            <div>
              <span className="tc-eyebrow">Quy trình ứng tuyển</span>
              <h2 id="tc-quy-trinh">4 bước từ hồ sơ đến kết quả</h2>
              <p>Mọi bước đều được cập nhật trên tài khoản ứng viên của bạn.</p>
            </div>
          </div>
          <ol className="tc-steps">
            {QUY_TRINH.map(({ icon: Icon, tieuDe, moTa }, i) => (
              <li key={tieuDe}>
                <div className="tc-step-icon">
                  <Icon size={22} />
                  <span>{i + 1}</span>
                </div>
                <h3>{tieuDe}</h3>
                <p>{moTa}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="container tc-section" aria-labelledby="tc-ai">
        <div className="tc-ai">
          <div className="tc-ai-copy">
            <span className="tc-eyebrow">
              <Sparkles size={14} /> AI hỗ trợ sàng lọc
            </span>
            <h2 id="tc-ai">Đối chiếu CV với yêu cầu công việc nhanh hơn</h2>
            <p>
              Khi cần, nhân viên tuyển dụng có thể yêu cầu hệ thống dùng mô hình
              Gemini để so sánh nội dung CV với mô tả và yêu cầu của tin tuyển
              dụng.
            </p>
            <ul className="tc-ai-list">
              <li>
                <Sparkles size={16} />
                <span>
                  <strong>Điểm phù hợp</strong> trên thang 100 cho từng hồ sơ.
                </span>
              </li>
              <li>
                <UserCheck size={16} />
                <span>
                  <strong>Điểm mạnh và điểm còn thiếu</strong> so với yêu cầu vị
                  trí.
                </span>
              </li>
              <li>
                <Scale size={16} />
                <span>
                  <strong>Chỉ mang tính tham khảo</strong> — quyết định tuyển
                  dụng luôn do người phụ trách đưa ra.
                </span>
              </li>
            </ul>
            <Link className="tc-link" to="/gioi-thieu#ai">
              Tìm hiểu cách AI được sử dụng <ArrowRight size={15} />
            </Link>
          </div>
          <div className="tc-ai-panel" aria-hidden="true">
            <div className="tc-ai-panel-head">
              <strong>
                <Sparkles size={15} /> Đánh giá bằng AI
              </strong>
              <span>Hoàn thành</span>
            </div>
            <div className="tc-ai-score">
              <strong>86</strong>
              <span>/ 100</span>
              <small>Mức độ phù hợp tham khảo</small>
            </div>
            <div className="tc-ai-text ok">
              <h4>Điểm phù hợp</h4>
              <p>Có 2 năm làm việc với React, REST API và Git; đúng mô tả vị trí.</p>
            </div>
            <div className="tc-ai-text gap">
              <h4>Điểm còn thiếu</h4>
              <p>Chưa thể hiện kinh nghiệm viết kiểm thử tự động.</p>
            </div>
            <p className="tc-ai-note">
              <Scale size={14} /> Ví dụ minh họa · HR xem xét và quyết định
            </p>
          </div>
        </div>
      </section>

      <section className="container tc-section tc-cta-wrap">
        <div className="tc-cta">
          <div>
            <h2>Sẵn sàng cho bước tiếp theo trong sự nghiệp?</h2>
            <p>
              {user
                ? "Xem các vị trí đang tuyển và nộp hồ sơ ngay hôm nay."
                : "Tạo tài khoản miễn phí để nộp hồ sơ và theo dõi tiến độ ứng tuyển."}
            </p>
          </div>
          <div className="tc-cta-actions">
            {!user && (
              <Link className="btn tc-btn-light" to="/dang-ky">
                Đăng ký tài khoản
              </Link>
            )}
            <Link className="btn tc-btn-ghost" to="/viec-lam">
              Xem việc làm <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
