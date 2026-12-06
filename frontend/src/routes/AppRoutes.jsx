import {
  Routes,
  Route,
  Link,
  useParams,
  useSearchParams,
} from "react-router-dom";
import NopHoSo from "../pages/ung-vien/NopHoSo.jsx";
import PublicLayout from "../layouts/PublicLayout";
import RoleLayout from "../layouts/RoleLayout";
import ProtectedRoute from "./ProtectedRoute";
import HoSoUngTuyen from "../pages/ung-vien/HoSoUngTuyen.jsx";
import ViecLam from "../pages/public/ViecLam";
import ChiTietTin from "../pages/public/ChiTietTin";
import DangNhap from "../pages/public/DangNhap";
import DangKy from "../pages/public/DangKy";
import GioiThieu from "../pages/public/GioiThieu";
import TongQuan from "../pages/shared/TongQuan";
import HoSoCv from "../pages/ung-vien/HoSoCv.jsx";
import LichPhongVan from "../pages/ung-vien/LichPhongVan.jsx";
import QuanLyTin from "../pages/nhan-vien/QuanLyTin.jsx";
import { useAuth } from "../contexts/useAuth";
import HoSoUngTuyenHr from "../pages/nhan-vien/HoSoUngTuyenHr";
import LichPhongVanHr from "../pages/nhan-vien/LichPhongVanHr";
import KetQuaPhongVan from "../pages/nhan-vien/KetQuaPhongVan";
import KetQuaPhongVanUngVien from "../pages/ung-vien/KetQuaPhongVanUngVien";
import QuanLyTaiKhoan from "../pages/quan-tri/QuanLyTaiKhoan";
import QuanLyPhongBan from "../pages/quan-tri/QuanLyPhongBan";
import ThongKeQuanTri from "../pages/quan-tri/ThongKeQuanTri";
import VaiTro from "../pages/quan-tri/VaiTro";
import {
  Loading,
  ErrorBox,
} from "../components/common/Feedback";

function ViecLamRoute({ home = false }) {
  const [params] = useSearchParams();

  return <ViecLam key={params.toString()} home={home} />;
}

function ChiTietRoute() {
  const { id } = useParams();
  const { user } = useAuth();

  return (
    <ChiTietTin
      key={`${id}-${user?.idNguoiDung || "khach"}`}
    />
  );
}

export default function AppRoutes() {
  const { loading, error, retry, logout } = useAuth();

  if (loading) {
    return <Loading text="Đang kiểm tra tài khoản…" />;
  }

  if (error) {
    return (
      <div className="container page">
        <ErrorBox message={error} retry={retry} />

        <button
          className="btn outline"
          onClick={logout}
        >
          Đăng xuất và tiếp tục
        </button>
      </div>
    );
  }

  return (
    <Routes>
      {/* Trang công khai */}
      <Route element={<PublicLayout />}>
        <Route index element={<ViecLamRoute home />} />
        <Route path="viec-lam" element={<ViecLamRoute />} />

        <Route
          path="tin/:id"
          element={<ChiTietRoute />}
        />

        <Route
          path="dang-nhap"
          element={<DangNhap />}
        />

        <Route
          path="dang-ky"
          element={<DangKy />}
        />

        <Route
          path="gioi-thieu"
          element={<GioiThieu />}
        />
      </Route>

      {/* Khu vực ứng viên */}
      <Route element={<ProtectedRoute role="UNG_VIEN" />}>
        <Route element={<RoleLayout />}>
          <Route
            path="ung-vien/tong-quan"
            element={<TongQuan />}
          />

          <Route
            path="ung-vien/ho-so"
            element={<HoSoCv />}
          />

          <Route
            path="ung-vien/ung-tuyen"
            element={<HoSoUngTuyen />}
          />

          <Route
            path="ung-vien/lich-phong-van"
            element={<LichPhongVan />}
          />

          <Route
            path="ung-vien/nop-ho-so/:id"
            element={<NopHoSo key={window.location.pathname} />}
          />
          <Route
            path="ung-vien/ket-qua-phong-van"
            element={<KetQuaPhongVanUngVien />}
          />
        </Route>
      </Route>

      {/* Khu vực nhân viên tuyển dụng */}
      <Route element={<ProtectedRoute role="NHAN_VIEN_TUYEN_DUNG" />}>
        <Route element={<RoleLayout />}>
          <Route
            path="nhan-vien/tong-quan"
            element={<TongQuan />}
          />

          <Route
            path="nhan-vien/tin-tuyen-dung"
            element={<QuanLyTin />}
          />

          <Route
            path="nhan-vien/ho-so-ung-tuyen"
            element={<HoSoUngTuyenHr />}
          />

          <Route
            path="nhan-vien/lich-phong-van"
            element={<LichPhongVanHr />}
          />

          <Route
            path="nhan-vien/ket-qua-phong-van"
            element={<KetQuaPhongVan />}
          />
        </Route>
      </Route>

      {/* Khu vực quản trị */}
      <Route
        element={<ProtectedRoute role="QUAN_TRI" />}
      >
        <Route element={<RoleLayout />}>
          <Route
            path="quan-tri/tong-quan"
            element={<TongQuan />}
          />
          <Route
            path="quan-tri/tai-khoan"
            element={<QuanLyTaiKhoan />}
          />
          <Route
            path="quan-tri/phong-ban"
            element={<QuanLyPhongBan />}
          />
          <Route
            path="quan-tri/thong-ke"
            element={<ThongKeQuanTri />}
          />
          <Route
            path="quan-tri/vai-tro"
            element={<VaiTro />}
          />
        </Route>
      </Route>

      {/* Đường dẫn không tồn tại */}
      <Route
        path="*"
        element={
          <div className="container page">
            <h1>Không tìm thấy trang</h1>

            <Link className="btn primary" to="/">
              Về trang chủ
            </Link>
          </div>
        }
      />
    </Routes>
  );
}