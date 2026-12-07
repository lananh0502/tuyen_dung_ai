import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Search,
  MapPin,
  Building2,
  Wallet,
  Clock3,
  ArrowRight,
  BriefcaseBusiness,
  Users,
  X,
  UserPlus,
  FileUp,
  Send,
  CalendarCheck,
} from "lucide-react";
import { timKiemTin } from "../../services/tinTuyenDungService";
import {
  salary,
  workTypes,
  dateTime,
  ngay,
  conLai,
  kyHieuPhongBan,
} from "../../utils/format";
import { Loading, ErrorBox, Empty } from "../../components/common/Feedback";
import PhanTrang from "../../components/common/PhanTrang";
import { useAuth } from "../../contexts/useAuth";
import TrangChu from "./TrangChu";
import "./CongKhai.css";

// Muc do gap cua han nop: "het" (da qua han), "gap" (<= 3 ngay), "" (binh thuong)
function mucHan(han, now) {
  const t = han ? new Date(han).getTime() : NaN;
  if (Number.isNaN(t)) return "";
  const soNgay = Math.ceil((t - now) / 86400000);
  if (soNgay < 0) return "het";
  return soNgay <= 3 ? "gap" : "";
}

const BUOC = [
  { icon: UserPlus, tieuDe: "Tạo tài khoản", moTa: "Đăng ký tài khoản ứng viên miễn phí." },
  { icon: FileUp, tieuDe: "Tải CV PDF", moTa: "Lưu CV trong hồ sơ để dùng lại khi ứng tuyển." },
  { icon: Send, tieuDe: "Gửi hồ sơ", moTa: "Chọn vị trí phù hợp và gửi kèm thư giới thiệu." },
  { icon: CalendarCheck, tieuDe: "Theo dõi kết quả", moTa: "Xem trạng thái, lịch và kết quả phỏng vấn." },
];

export default function ViecLam({ home = false }) {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const showResults = !home || params.has("trang");
  const key = params.get("tuKhoa") || "",
    location = params.get("diaDiem") || "";
  const page = Math.max(
    0,
    Number.parseInt(params.get("trang") || "0", 10) || 0,
  );
  const [keyword, setKeyword] = useState(key),
    [place, setPlace] = useState(location);
  const [result, setResult] = useState(null),
    [error, setError] = useState(""),
    [loading, setLoading] = useState(true),
    [retry, setRetry] = useState(0);
  const [now] = useState(() => Date.now());
  useEffect(() => {
    if (!showResults) return;
    const controller = new AbortController();
    let active = true;
    timKiemTin(
      { tuKhoa: key, diaDiem: location, trang: page },
      controller.signal,
    )
      .then((data) => {
        if (active) {
          setResult(data);
          setError("");
          setLoading(false);
        }
      })
      .catch((e) => {
        if (active && e.name !== "AbortError") {
          setError(e.message);
          setLoading(false);
        }
      });
    return () => {
      active = false;
      controller.abort();
    };
  }, [key, location, page, retry, showResults]);
  function search(e) {
    e.preventDefault();
    setLoading(true);
    setParams({ tuKhoa: keyword.trim(), diaDiem: place.trim(), trang: "0" });
    setRetry((v) => v + 1);
  }
  function clearFilters() {
    setKeyword("");
    setPlace("");
    setLoading(true);
    setParams({ tuKhoa: "", diaDiem: "", trang: "0" });
    setRetry((v) => v + 1);
  }
  function changePage(p) {
    setLoading(true);
    setParams({ tuKhoa: key, diaDiem: location, trang: String(p) });
    document.getElementById("ket-qua")?.scrollIntoView({ behavior: "smooth" });
  }
  const searchForm = (
    <form className="search-form" onSubmit={search}>
      <label>
        <Search size={19} />
        <input
          aria-label="Từ khóa công việc"
          placeholder="Vị trí hoặc từ khóa"
          maxLength={200}
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
        />
      </label>
      <label>
        <MapPin size={19} />
        <input
          aria-label="Địa điểm làm việc"
          placeholder="Địa điểm làm việc"
          maxLength={200}
          value={place}
          onChange={(e) => setPlace(e.target.value)}
        />
      </label>
      <button className="btn primary" type="submit">
        <Search size={17} />
        Tìm kiếm
      </button>
    </form>
  );
  const coLoc = Boolean(key || location);
  const kichThuoc = result?.kichThuoc || 10;
  const results = (
    <section id="ket-qua" className="results ck-results">
      <div className="ck-results-head">
        <div>
          <h2>{home ? "Cơ hội việc làm" : "Việc làm đang tuyển"}</h2>
          <p>
            {result && !loading && !error ? (
              <>
                <strong>{result.tongBanGhi}</strong> vị trí phù hợp
              </>
            ) : (
              "Các vị trí đang mở và còn hạn ứng tuyển"
            )}
          </p>
        </div>
        <span className="ck-sort">
          <Clock3 size={14} />
          Mới nhất trước
        </span>
      </div>
      {coLoc && (
        <div className="ck-filters" aria-label="Điều kiện đang lọc">
          {key && (
            <span className="ck-filter-chip">
              <Search size={13} />
              {key}
            </span>
          )}
          {location && (
            <span className="ck-filter-chip">
              <MapPin size={13} />
              {location}
            </span>
          )}
          <button type="button" className="ck-filter-clear" onClick={clearFilters}>
            <X size={14} />
            Xóa bộ lọc
          </button>
        </div>
      )}
      {loading ? (
        <Loading />
      ) : error ? (
        <ErrorBox
          message={error}
          retry={() => {
            setLoading(true);
            setRetry((v) => v + 1);
          }}
        />
      ) : result?.noiDung?.length ? (
        <>
          <div className="ck-job-list">
            {result.noiDung.map((job, index) => {
              const muc = mucHan(job.hanNopHoSo, now);
              return (
                <article className="ck-job" key={job.idTinTuyenDung}>
                  <div className={`ck-job-logo ck-tone-${index % 3}`} aria-hidden="true">
                    {kyHieuPhongBan(job.tenPhongBan)}
                  </div>
                  <div className="ck-job-body">
                    <div className="ck-job-top">
                      <Link
                        className="ck-job-title"
                        to={`/tin/${job.idTinTuyenDung}`}
                      >
                        {job.tieuDe}
                      </Link>
                      {job.hanNopHoSo && (
                        <span className={`ck-due ${muc ? `ck-due-${muc}` : ""}`}>
                          {conLai(job.hanNopHoSo)}
                        </span>
                      )}
                    </div>
                    <p className="ck-job-dept">
                      <Building2 size={15} />
                      {job.tenPhongBan}
                      {job.ngayDang && (
                        <span className="ck-job-posted">
                          · Đăng ngày {ngay(job.ngayDang)}
                        </span>
                      )}
                    </p>
                    {job.moTa && <p className="ck-job-excerpt">{job.moTa}</p>}
                    <div className="ck-chips">
                      <span className="ck-chip ck-chip-salary">
                        <Wallet size={14} />
                        {salary(job)}
                      </span>
                      <span className="ck-chip">
                        <MapPin size={14} />
                        {job.diaDiem}
                      </span>
                      <span className="ck-chip">
                        <BriefcaseBusiness size={14} />
                        {workTypes[job.hinhThucLamViec] || job.hinhThucLamViec}
                      </span>
                      <span className="ck-chip">
                        <Users size={14} />
                        Tuyển {job.soLuongTuyen} người
                      </span>
                    </div>
                  </div>
                  <div className="ck-job-side">
                    <div className="ck-job-deadline">
                      <span>Hạn nộp hồ sơ</span>
                      <strong>{dateTime(job.hanNopHoSo)}</strong>
                    </div>
                    <Link
                      className="btn outline ck-job-btn"
                      to={`/tin/${job.idTinTuyenDung}`}
                    >
                      Xem chi tiết
                      <ArrowRight size={15} />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
          <PhanTrang
            trang={page}
            soTrang={result.tongTrang || 1}
            tongSo={result.tongBanGhi}
            kichThuoc={kichThuoc}
            batDau={page * kichThuoc}
            setTrang={changePage}
            donVi="vị trí"
          />
        </>
      ) : (
        <Empty
          title="Chưa tìm thấy vị trí phù hợp"
          text="Thử từ khóa khác hoặc bỏ bớt điều kiện tìm kiếm."
        />
      )}
    </section>
  );

  if (home) {
    return <TrangChu searchForm={searchForm}>{showResults && results}</TrangChu>;
  }

  return (
    <div className="jobs-page ck-jobs">
      <section className="ck-jobs-hero">
        <div className="container">
          <p className="ck-eyebrow">Tuyển dụng tại AT</p>
          <h1 className="ck-jobs-title">Tìm vị trí phù hợp với bạn</h1>
          <p className="ck-jobs-sub">
            Tìm theo vị trí, kỹ năng hoặc địa điểm. Danh sách chỉ gồm các tin
            đang mở và còn hạn nộp hồ sơ.
          </p>
          {searchForm}
        </div>
      </section>
      <div className="container ck-jobs-grid">
        {results}
        <aside className="ck-jobs-aside">
          <section className="ck-card ck-steps">
            <h3>Ứng tuyển tại AT</h3>
            <ol>
              {BUOC.map(({ icon: Icon, tieuDe, moTa }) => (
                <li key={tieuDe}>
                  <span className="ck-step-icon">
                    <Icon size={16} />
                  </span>
                  <div>
                    <strong>{tieuDe}</strong>
                    <p>{moTa}</p>
                  </div>
                </li>
              ))}
            </ol>
            {!user && (
              <Link className="btn primary full" to="/dang-ky">
                Tạo tài khoản ứng viên
              </Link>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}
