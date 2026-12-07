import {
  ShieldCheck,
  BriefcaseBusiness,
  UserRound,
  Check,
  LockKeyhole,
  Minus,
  Eye,
  Target,
  CircleDot,
} from "lucide-react";
import "./VaiTro.css";

const vaiTro = [
  {
    ma: "QUAN_TRI",
    ten: "Quản trị",
    moTa: "Quản lý tài khoản, phòng ban và theo dõi hệ thống.",
    Icon: ShieldCheck,
    mau: "admin",
    quyen: [
      "Xem danh sách tài khoản",
      "Tạo tài khoản nhân viên tuyển dụng",
      "Khóa và mở khóa tài khoản theo quy định",
      "Thêm, sửa và cập nhật trạng thái phòng ban",
      "Xem thống kê tuyển dụng",
      "Mở và đóng tin tuyển dụng",
      "Xem hồ sơ ứng tuyển và tải CV",
      "Quản lý lịch phỏng vấn",
      "Xem đánh giá nội bộ và công bố kết quả",
      "Yêu cầu và xem đánh giá AI",
    ],
    luuY:
      "Không được tự khóa tài khoản hoặc khóa tài khoản quản trị. " +
      "Việc chấm điểm phỏng vấn vẫn yêu cầu được phân công phỏng vấn.",
  },
  {
    ma: "NHAN_VIEN_TUYEN_DUNG",
    ten: "Nhân viên tuyển dụng",
    moTa: "Đăng tin, xử lý hồ sơ và tổ chức phỏng vấn.",
    Icon: BriefcaseBusiness,
    mau: "hr",
    quyen: [
      "Đăng và xem tin tuyển dụng phụ trách",
      "Mở và đóng tin tuyển dụng phụ trách",
      "Xem hồ sơ ứng tuyển thuộc phạm vi phụ trách",
      "Tải CV đã nộp trong hồ sơ ứng tuyển",
      "Cập nhật trạng thái và xem lịch sử hồ sơ",
      "Yêu cầu và xem đánh giá AI của hồ sơ phụ trách",
      "Tạo và hủy lịch phỏng vấn trong phạm vi được phép",
      "Hoàn thành lịch và đánh giá khi được phân công",
      "Xem đánh giá theo phạm vi được phép",
      "Công bố kết quả cho hồ sơ phụ trách",
    ],
    luuY:
      "Quyền thao tác còn phụ thuộc người phụ trách tin, " +
      "người tạo lịch, người được phân công và trạng thái hồ sơ.",
  },
  {
    ma: "UNG_VIEN",
    ten: "Ứng viên",
    moTa: "Quản lý hồ sơ cá nhân và theo dõi quá trình ứng tuyển.",
    Icon: UserRound,
    mau: "candidate",
    quyen: [
      "Tìm kiếm và xem tin tuyển dụng công khai",
      "Cập nhật hồ sơ cá nhân",
      "Tải lên, xem, tải xuống và ẩn CV của mình",
      "Nộp hồ sơ với CV hợp lệ của mình",
      "Xem danh sách hồ sơ đã nộp",
      "Rút hồ sơ khi trạng thái cho phép",
      "Xem lịch phỏng vấn của mình",
      "Xem kết luận và lời nhắn đã được công bố",
    ],
    luuY:
      "Chỉ truy cập dữ liệu của mình. Không xem điểm chấm, " +
      "nhận xét nội bộ hoặc đánh giá AI của bộ phận tuyển dụng.",
  },
];

// Muc quyen cho ma tran: du = toan quyen, pham-vi = theo pham vi phu trach,
// mot-phan = chi mot so thao tac, cua-minh = chi du lieu cua minh, xem = chi xem, khong = khong co quyen.
const MUC_QUYEN = {
  du: { nhan: "Toàn quyền", Icon: Check },
  "mot-phan": { nhan: "Một phần", Icon: CircleDot },
  "pham-vi": { nhan: "Theo phạm vi", Icon: Target },
  "cua-minh": { nhan: "Của mình", Icon: UserRound },
  xem: { nhan: "Chỉ xem", Icon: Eye },
  khong: { nhan: "Không", Icon: Minus },
};

// Tong hop tu danh sach chuc nang o tren: [nhom chuc nang, quan tri, HR, ung vien]
const MA_TRAN = [
  ["Tài khoản người dùng", "du", "khong", "khong"],
  ["Phòng ban", "du", "khong", "khong"],
  ["Thống kê tuyển dụng", "du", "khong", "khong"],
  ["Tin tuyển dụng", "mot-phan", "pham-vi", "xem"],
  ["Hồ sơ ứng tuyển & CV", "du", "pham-vi", "cua-minh"],
  ["Đánh giá AI", "du", "pham-vi", "khong"],
  ["Lịch phỏng vấn", "du", "pham-vi", "cua-minh"],
  ["Kết quả phỏng vấn", "mot-phan", "pham-vi", "cua-minh"],
  ["Hồ sơ cá nhân & CV của mình", "khong", "khong", "du"],
];

function OQuyen({ muc }) {
  const { nhan, Icon } = MUC_QUYEN[muc];
  return (
    <span className={`role-level role-level--${muc}`}>
      <Icon size={14} aria-hidden="true" />
      {nhan}
    </span>
  );
}

export default function VaiTro() {
  return (
    <div className="roles-page">
      <div className="roles-heading">
        <div>
          <h1>Vai trò & phân quyền</h1>
          <p>
            Xem phạm vi chức năng của các vai trò trong hệ thống.
          </p>
        </div>

        <span className="roles-total">
          <ShieldCheck size={18} />
          {vaiTro.length} vai trò
        </span>
      </div>

      <div className="roles-notice">
        <LockKeyhole size={18} />
        <p>
          Các quyền được cấu hình trong backend. Trang này hiển thị
          phạm vi chức năng và không thay đổi quyền truy cập.
        </p>
      </div>

      <div className="roles-grid">
        {vaiTro.map(({ ma, ten, moTa, Icon, mau, quyen, luuY }) => (
          <section className={`role-card role-card--${mau}`} key={ma}>
            <div className="role-card-heading">
              <span className="role-card-icon">
                <Icon size={22} />
              </span>

              <div>
                <h2>{ten}</h2>
                <span className="role-code">{ma}</span>
              </div>
            </div>

            <p className="role-description">{moTa}</p>

            <div className="role-permissions-title">
              Chức năng được phép
              <span>{quyen.length}</span>
            </div>

            <ul className="role-permissions">
              {quyen.map((noiDung) => (
                <li key={noiDung}>
                  <Check size={16} aria-hidden="true" />
                  <span>{noiDung}</span>
                </li>
              ))}
            </ul>

            <div className="role-limit">
              <strong>Điều kiện truy cập</strong>
              <p>{luuY}</p>
            </div>
          </section>
        ))}
      </div>

      <section className="roles-matrix">
        <div className="roles-matrix-heading">
          <div>
            <h2>Ma trận phân quyền</h2>
            <p>Tóm tắt quyền của từng vai trò theo nhóm chức năng.</p>
          </div>
          <ul className="roles-legend" aria-label="Chú giải">
            {Object.keys(MUC_QUYEN).map((muc) => (
              <li key={muc}>
                <OQuyen muc={muc} />
              </li>
            ))}
          </ul>
        </div>

        <div className="roles-matrix-wrap">
          <table className="roles-table">
            <thead>
              <tr>
                <th>Nhóm chức năng</th>
                {vaiTro.map(({ ma, ten, mau }) => (
                  <th key={ma} className={`roles-th--${mau}`}>
                    {ten}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {MA_TRAN.map(([nhom, ...cacMuc]) => (
                <tr key={nhom}>
                  <th scope="row">{nhom}</th>
                  {cacMuc.map((muc, i) => (
                    <td key={vaiTro[i].ma} data-label={vaiTro[i].ten}>
                      <OQuyen muc={muc} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
