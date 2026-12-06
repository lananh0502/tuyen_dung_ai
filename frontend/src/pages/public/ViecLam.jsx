import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Search,
  MapPin,
  Building2,
  Wallet,
  Clock3,
  ArrowRight,
} from "lucide-react";
import { timKiemTin } from "../../services/tinTuyenDungService";
import { salary, workTypes, dateTime } from "../../utils/format";
import { Loading, ErrorBox, Empty } from "../../components/common/Feedback";
import TrangChu from "./TrangChu";

export default function ViecLam({ home = false }) {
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
  const Heading = home ? "h2" : "h1";
  const results = (

    <section id="ket-qua" className="results">
      <div className="section-heading">
        <div>
          <Heading>Cơ hội việc làm</Heading>
          <p>
            {result && !loading && !error
              ? `${result.tongBanGhi} vị trí phù hợp`
              : "Các vị trí đang mở và còn hạn ứng tuyển"}
          </p>
        </div>
        <span className="sort-note">Mới nhất trước</span>
      </div>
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
          <div className="job-list">
            {result.noiDung.map((job, index) => (
              <article className="job-card" key={job.idTinTuyenDung}>
                <div className={`department-logo tone-${index % 3}`}>
                  {(job.tenPhongBan || "TD").slice(0, 2).toUpperCase()}
                </div>
                <div className="job-main">
                  <Link
                    className="job-title"
                    to={`/tin/${job.idTinTuyenDung}`}
                  >
                    {job.tieuDe}
                  </Link>
                  <div className="job-meta">
                    <span>
                      <Building2 size={15} />
                      {job.tenPhongBan}
                    </span>
                    <span>
                      <Wallet size={15} />
                      {salary(job)}
                    </span>
                    <span>
                      <MapPin size={15} />
                      {job.diaDiem}
                    </span>
                  </div>
                  <div className="job-tags">
                    <span>
                      {workTypes[job.hinhThucLamViec] || job.hinhThucLamViec}
                    </span>
                    <span>Tuyển {job.soLuongTuyen} người</span>
                  </div>
                </div>
                <div className="job-side">
                  <small>
                    <Clock3 size={14} />
                    Hạn: {dateTime(job.hanNopHoSo)}
                  </small>
                  <Link
                    className="btn outline"
                    to={`/tin/${job.idTinTuyenDung}`}
                  >
                    Xem chi tiết
                    <ArrowRight size={15} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
          <div className="pagination">
            <button
              className="btn outline"
              disabled={page === 0}
              onClick={() => changePage(page - 1)}
            >
              Trang trước
            </button>
            <span>
              Trang {page + 1} / {result.tongTrang || 1}
            </span>
            <button
              className="btn outline"
              disabled={page + 1 >= result.tongTrang}
              onClick={() => changePage(page + 1)}
            >
              Trang sau
            </button>
          </div>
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
    <div className="container page jobs-page">
      {searchForm}
      {results}
    </div>
  );
}