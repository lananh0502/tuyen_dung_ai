import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ArrowRight,
  Briefcase,
  CircleSlash,
  ShieldCheck,
  Sparkles,
  Undo2,
  UserRound,
  Users,
  Scale,
  FileText,
  ListChecks,
} from "lucide-react";
import "./GioiThieu.css";

const VAI_TRO = [
  {
    icon: UserRound,
    ten: "Ứng viên",
    moTa: "Tìm việc và theo dõi hồ sơ của chính mình.",
    tinhNang: [
      "Tìm kiếm việc làm theo từ khóa và địa điểm",
      "Quản lý hồ sơ cá nhân, tải CV định dạng PDF",
      "Nộp hồ sơ và rút hồ sơ khi cần",
      "Theo dõi trạng thái, lịch phỏng vấn và kết quả",
    ],
  },
  {
    icon: Briefcase,
    ten: "Nhân viên tuyển dụng",
    moTa: "Đăng tin và xử lý hồ sơ của phòng ban phụ trách.",
    tinhNang: [
      "Đăng, sửa, mở hoặc đóng tin tuyển dụng",
      "Xem hồ sơ ứng tuyển và cập nhật trạng thái",
      "Yêu cầu AI đánh giá mức độ phù hợp của CV",
      "Xếp lịch phỏng vấn và ghi nhận kết quả",
    ],
  },
  {
    icon: ShieldCheck,
    ten: "Quản trị",
    moTa: "Vận hành hệ thống và theo dõi số liệu chung.",
    tinhNang: [
      "Quản lý tài khoản người dùng",
      "Quản lý phòng ban và vai trò",
      "Theo dõi thống kê tuyển dụng toàn hệ thống",
      "Xem tổng quan hoạt động của hệ thống",
    ],
  },
];

const LUONG_CHINH = [
  { ma: "DA_NOP", ten: "Đã nộp", moTa: "Ứng viên gửi hồ sơ cho vị trí." },
  { ma: "SANG_LOC", ten: "Sàng lọc", moTa: "HR xem xét CV, có thể dùng AI để tham khảo." },
  { ma: "PHONG_VAN", ten: "Phỏng vấn", moTa: "Lịch phỏng vấn được gửi tới ứng viên." },
  { ma: "DE_NGHI_TUYEN", ten: "Đề nghị tuyển", moTa: "Ứng viên đạt yêu cầu, chờ chốt kết quả." },
  { ma: "TRUNG_TUYEN", ten: "Trúng tuyển", moTa: "Hồ sơ hoàn tất với kết quả trúng tuyển." },
];

export default function GioiThieu() {
  const { hash } = useLocation();

  // PublicLayout cuon len dau khi doi trang; cuon toi muc #... sau khi render.
  useEffect(() => {
    if (!hash) return;
    const id = decodeURIComponent(hash.slice(1));
    const timer = setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
    return () => clearTimeout(timer);
  }, [hash]);

  return (
    <div className="gt">
      <section className="gt-hero">
        <div className="container">
          <span className="gt-eyebrow">Về AT</span>
          <h1>Kết nối cơ hội, đồng hành cùng ứng viên</h1>
          <p>
            AT là hệ thống tuyển dụng giúp ứng viên tìm vị trí phù hợp, nộp hồ
            sơ và theo dõi lịch phỏng vấn; đồng thời giúp đội ngũ tuyển dụng
            đăng tin, sàng lọc hồ sơ và ra quyết định trên cùng một nền tảng.
          </p>
          <nav className="gt-nav" aria-label="Mục lục trang">
            <a href="#vai-tro">
              <Users size={15} /> Vai trò người dùng
            </a>
            <a href="#quy-trinh">
              <ListChecks size={15} /> Quy trình tuyển dụng
            </a>
            <a href="#ai">
              <Sparkles size={15} /> AI hỗ trợ đánh giá
            </a>
          </nav>
        </div>
      </section>

      <section id="vai-tro" className="container gt-section">
        <div className="gt-head">
          <span className="gt-eyebrow">Vai trò</span>
          <h2>Một hệ thống, ba vai trò</h2>
          <p>Mỗi người dùng chỉ thấy đúng những chức năng cần cho công việc của mình.</p>
        </div>
        <div className="gt-roles">
          {VAI_TRO.map(({ icon: Icon, ten, moTa, tinhNang }) => (
            <article key={ten} className="gt-role">
              <div className="gt-role-icon">
                <Icon size={22} />
              </div>
              <h3>{ten}</h3>
              <p>{moTa}</p>
              <ul>
                {tinhNang.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section id="quy-trinh" className="gt-band">
        <div className="container">
          <div className="gt-head">
            <span className="gt-eyebrow">Quy trình tuyển dụng</span>
            <h2>Hồ sơ đi qua những trạng thái nào?</h2>
            <p>
              Mỗi lần trạng thái thay đổi, ứng viên đều thấy ngay trong mục hồ sơ
              ứng tuyển của mình.
            </p>
          </div>
          <ol className="gt-flow">
            {LUONG_CHINH.map((b, i) => (
              <li key={b.ma} className={`gt-flow-${b.ma}`}>
                <span className="gt-flow-dot">{i + 1}</span>
                <strong>{b.ten}</strong>
                <p>{b.moTa}</p>
              </li>
            ))}
          </ol>
          <div className="gt-exits">
            <div className="gt-exit gt-exit-red">
              <CircleSlash size={18} />
              <div>
                <strong>Từ chối</strong>
                <p>HR có thể kết thúc hồ sơ ở bất kỳ bước nào trước khi trúng tuyển nếu chưa phù hợp.</p>
              </div>
            </div>
            <div className="gt-exit gt-exit-gray">
              <Undo2 size={18} />
              <div>
                <strong>Đã rút</strong>
                <p>Ứng viên có thể tự rút hồ sơ khi không còn nhu cầu ứng tuyển.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="ai" className="container gt-section">
        <div className="gt-ai">
          <div>
            <span className="gt-eyebrow">
              <Sparkles size={14} /> AI hỗ trợ đánh giá
            </span>
            <h2>AI là trợ lý, không phải người quyết định</h2>
            <p>
              Khi cần, nhân viên tuyển dụng bấm “Đánh giá bằng AI” trên một hồ
              sơ. Hệ thống gửi nội dung CV cùng tin tuyển dụng tới mô hình Gemini
              và nhận lại kết quả đối chiếu.
            </p>
          </div>
          <div className="gt-ai-grid">
            <div>
              <FileText size={20} />
              <strong>Đầu vào</strong>
              <p>Nội dung CV của ứng viên và tin tuyển dụng đã lưu khi ứng tuyển.</p>
            </div>
            <div>
              <Sparkles size={20} />
              <strong>Kết quả</strong>
              <p>Điểm phù hợp trên thang 100, kèm điểm mạnh và điểm còn thiếu.</p>
            </div>
            <div>
              <Scale size={20} />
              <strong>Quyết định</strong>
              <p>Chỉ để tham khảo. Việc chuyển trạng thái hay tuyển dụng do HR thực hiện.</p>
            </div>
          </div>
          <p className="gt-ai-note">
            <ShieldCheck size={16} />
            AI không tự động loại hay chọn ứng viên. Ứng viên không thấy điểm AI;
            kết quả chỉ hiển thị cho nhân viên tuyển dụng.
          </p>
        </div>
      </section>

      <section className="container gt-section gt-last">
        <div className="gt-cta">
          <h2>Bắt đầu tìm công việc phù hợp</h2>
          <Link className="btn primary" to="/viec-lam">
            Xem việc làm đang tuyển <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    </div>
  );
}
