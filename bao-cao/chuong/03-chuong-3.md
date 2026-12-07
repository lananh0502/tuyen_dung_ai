# CHƯƠNG 3. THIẾT KẾ HỆ THỐNG

Chương này trình bày thiết kế của hệ thống quản lý tuyển dụng và hỗ trợ đánh giá ứng viên bằng trí tuệ nhân tạo trên bốn khía cạnh: kiến trúc tổng thể, hành vi của hệ thống (biểu đồ hoạt động và biểu đồ tuần tự), thiết kế cơ sở dữ liệu và thiết kế giao diện. Các nội dung được mô tả dựa trên mã nguồn thực tế của đề tài, gồm phần máy chủ viết bằng Spring Boot, phần giao diện viết bằng React và lược đồ cơ sở dữ liệu MySQL trong tệp `database/schema.sql`.

## 3.1. Kiến trúc hệ thống

### 3.1.1. Mô hình kiến trúc tổng thể

Hệ thống được xây dựng theo mô hình khách – chủ (client – server) ba tầng, trong đó phần giao diện và phần máy chủ tách biệt hoàn toàn và chỉ giao tiếp với nhau qua giao diện lập trình ứng dụng dạng REST (REST API) trao đổi dữ liệu JSON. Kiến trúc tổng thể được thể hiện như Hình 3.1.

![Hình 3.1. Kiến trúc tổng thể của hệ thống](so-do/kien-truc.png)

Các thành phần chính gồm:

- **Tầng giao diện (frontend):** ứng dụng trang đơn (Single Page Application) viết bằng React 19, đóng gói bằng Vite, chạy trên trình duyệt của người dùng. Ứng dụng dùng thư viện `react-router-dom` để điều hướng giữa các màn hình và gọi API thông qua hàm dùng chung `api()` trong tệp `frontend/src/services/apiClient.js`. Địa chỉ gốc của API mặc định là `http://localhost:8081/api/v1` và có thể thay đổi bằng biến môi trường `VITE_API_BASE_URL`.
- **Tầng nghiệp vụ (backend):** ứng dụng Spring Boot 3.5 chạy trên Java 17, lắng nghe ở cổng 8081. Tầng này tiếp nhận yêu cầu HTTP, xác thực mã thông báo JWT, kiểm tra quyền, thực hiện các quy tắc nghiệp vụ tuyển dụng, đọc nội dung tệp CV bằng thư viện Apache PDFBox và gọi dịch vụ AI bên ngoài.
- **Tầng dữ liệu:** hệ quản trị cơ sở dữ liệu MySQL 8.4 chạy trong Docker, cơ sở dữ liệu `tuyen_dung_ai` gồm 14 bảng. Phần máy chủ truy cập dữ liệu qua Spring Data JPA (Hibernate) với chế độ `ddl-auto: validate`, nghĩa là Hibernate chỉ kiểm tra ánh xạ thực thể khớp với lược đồ có sẵn chứ không tự tạo hay sửa bảng. Lược đồ do nhóm quản lý trực tiếp bằng tệp `schema.sql`.
- **Hệ thống lưu trữ tệp:** tệp CV dạng PDF được lưu trên ổ đĩa máy chủ trong thư mục `uploads/cv` với tên ngẫu nhiên dạng UUID; cơ sở dữ liệu chỉ lưu đường dẫn, tên tệp gốc, kích thước và văn bản đã trích xuất.
- **Dịch vụ ngoài Gemini API:** mô hình ngôn ngữ lớn `gemini-3.1-flash-lite` của Google, được gọi qua HTTPS tại địa chỉ `https://generativelanguage.googleapis.com/v1beta/interactions` để đối chiếu nội dung CV với yêu cầu của tin tuyển dụng. Khóa API được cấu hình bằng biến môi trường, không ghi trong mã nguồn.

### 3.1.2. Phân tầng phía máy chủ

Phần máy chủ được tổ chức theo kiến trúc phân tầng (layered architecture) quen thuộc của Spring Boot. Mỗi tầng chỉ gọi tầng ngay bên dưới, giúp tách biệt trách nhiệm và dễ kiểm thử:

- **Tầng điều khiển (Controller):** các lớp đánh dấu `@RestController` nhận yêu cầu HTTP, kiểm tra dữ liệu đầu vào bằng Bean Validation (`@Valid`, `@NotBlank`, `@Size`...), kiểm tra vai trò bằng chú thích `@PreAuthorize` và chuyển yêu cầu xuống tầng dịch vụ. Tầng này không chứa quy tắc nghiệp vụ.
- **Tầng dịch vụ (Service):** chứa toàn bộ quy tắc nghiệp vụ như điều kiện nộp hồ sơ, luồng chuyển trạng thái hồ sơ, kiểm tra trùng lịch phỏng vấn, kiểm tra người phụ trách tin tuyển dụng. Các phương thức thay đổi dữ liệu được đánh dấu `@Transactional` để bảo đảm tính nguyên tử.
- **Tầng truy cập dữ liệu (Repository):** các giao diện kế thừa `JpaRepository`, dùng truy vấn sinh tự động theo tên phương thức và một số truy vấn JPQL có khóa dòng (`@Lock(PESSIMISTIC_WRITE)`).
- **Tầng mô hình (Model):** các lớp thực thể `@Entity`, mỗi lớp ánh xạ một bảng trong cơ sở dữ liệu. Có 11 lớp thực thể cho 11 bảng được ứng dụng sử dụng; ba bảng `quyen`, `vai_tro_quyen` và `ket_qua_phong_van` không có lớp thực thể tương ứng (xem mục 3.4.3).

Cấu trúc gói mã nguồn phía máy chủ được tóm tắt trong Bảng 3.1.

Bảng 3.1. Cấu trúc gói mã nguồn phía máy chủ

| Gói | Vai trò |
| --- | --- |
| `com.example.recruitment` | Gói gốc, chứa lớp khởi động `RecruitmentApplication` |
| `com.example.recruitment.config` | Cấu hình bảo mật (`SecurityConfig`: chuỗi bộ lọc, giải mã JWT, CORS, bộ mã hóa mật khẩu PBKDF2) và cấu hình tài liệu API (`OpenApiConfig`) |
| `com.example.recruitment.security` | Tạo mã JWT (`JwtService`) và kiểm tra bổ sung mã JWT theo trạng thái tài khoản (`TaiKhoanTokenValidator`) |
| `com.example.recruitment.controller` | 16 lớp điều khiển REST, ví dụ `DangNhapController`, `TinTuyenDungController`, `HoSoUngTuyenController`, `DanhGiaAiController`, `LichPhongVanController`, `QuanTriController` |
| `com.example.recruitment.service` | 17 lớp dịch vụ chứa nghiệp vụ, ví dụ `HoSoUngTuyenService`, `DanhGiaAiService`, `XuLyDanhGiaAiService`, `GeminiService`, `DocPdfService`, `LichPhongVanService` |
| `com.example.recruitment.repository` | 11 giao diện truy cập dữ liệu kế thừa `JpaRepository` |
| `com.example.recruitment.model` | 11 lớp thực thể JPA ánh xạ các bảng nghiệp vụ |
| `com.example.recruitment.dto` | Các lớp đối tượng truyền dữ liệu (DTO) cho yêu cầu và phản hồi, ví dụ `DangNhapRequest`, `TaoHoSoUngTuyenRequest`, `KetQuaDanhGiaAiResponse` |
| `com.example.recruitment.exception` | Lớp `GlobalExceptionHandler` chuyển các ngoại lệ thành phản hồi JSON thống nhất kèm mã trạng thái HTTP |

Phía giao diện được tổ chức theo thư mục chức năng như Bảng 3.2.

Bảng 3.2. Cấu trúc thư mục mã nguồn phía giao diện

| Thư mục | Vai trò |
| --- | --- |
| `frontend/src/routes` | Khai báo tuyến đường (`AppRoutes.jsx`) và thành phần bảo vệ tuyến theo vai trò (`ProtectedRoute.jsx`) |
| `frontend/src/layouts` | Bố cục trang công khai (`PublicLayout`) và bố cục khu vực làm việc có thanh bên (`RoleLayout`) |
| `frontend/src/pages` | Các màn hình, chia theo nhóm `public`, `ung-vien`, `nhan-vien`, `quan-tri`, `shared` |
| `frontend/src/components` | Thành phần dùng chung: thanh điều hướng, chân trang, phân trang, ảnh đại diện, bảng đánh giá AI (`DanhGiaAiHoSo`) |
| `frontend/src/contexts` | Ngữ cảnh xác thực (`AuthContext`) lưu thông tin người dùng đang đăng nhập |
| `frontend/src/services` | Hàm gọi API dùng chung và các hàm gọi API theo chức năng |
| `frontend/src/utils` | Hàm định dạng ngày giờ, mức lương; hằng số vai trò; hook phân trang dùng chung |
| `frontend/src/styles` | Tệp định dạng chung `global.css` |

Các API của hệ thống đều có tiền tố `/api/v1` và được nhóm theo tài nguyên như Bảng 3.3.

Bảng 3.3. Các nhóm API chính của hệ thống

| Đường dẫn gốc | Lớp điều khiển | Vai trò được phép |
| --- | --- | --- |
| `/api/v1/auth` | `DangKyController`, `DangNhapController` | Khách (đăng ký, đăng nhập) |
| `/api/v1/tai-khoan/toi` | `TaiKhoanController`, `TaiKhoanBoSungController` | Mọi người dùng đã đăng nhập (đổi mật khẩu, ảnh đại diện); ngày sinh chỉ dành cho ứng viên |
| `/api/v1/ho-so-ung-vien/cua-toi`, `/api/v1/cv` | `HoSoCaNhanController`, `CvController` | Ứng viên |
| `/api/v1/tin-tuyen-dung` | `TinTuyenDungController` | Khách (tin đang mở, tìm kiếm, chi tiết); nhân viên tuyển dụng (đăng tin, xem tin của mình); nhân viên và quản trị (sửa, xóa tin nháp, mở, đóng tin) |
| `/api/v1/ho-so-ung-tuyen` | `HoSoUngTuyenController` | Ứng viên (nộp, xem, rút hồ sơ của mình); nhân viên và quản trị (xem, chuyển trạng thái, lịch sử, tải CV) |
| `/api/v1/danh-gia-ai` | `DanhGiaAiController` | Nhân viên tuyển dụng, quản trị |
| `/api/v1/lich-phong-van` | `LichPhongVanController` | Nhân viên, quản trị; ứng viên chỉ được xem danh sách lịch của mình |
| `/api/v1/danh-gia-phong-van` | `DanhGiaPhongVanController` | Nhân viên, quản trị (đánh giá, công bố); ứng viên (xem kết quả đã công bố) |
| `/api/v1/phong-ban`, `/api/v1/nguoi-phong-van` | `DanhMucController` | Nhân viên tuyển dụng, quản trị |
| `/api/v1/admin` | `QuanTriController`, `ThongKeQuanTriController` | Quản trị |

### 3.1.3. Luồng xử lý một yêu cầu và cơ chế xác thực JWT

Hệ thống sử dụng cơ chế xác thực không trạng thái (stateless) bằng JSON Web Token (JWT). Máy chủ không lưu phiên làm việc; mọi thông tin cần thiết để nhận diện người dùng nằm trong mã thông báo mà trình duyệt gửi kèm mỗi yêu cầu. Cấu hình trong `SecurityConfig` đặt chính sách phiên `SessionCreationPolicy.STATELESS`, tắt CSRF (vì không dùng cookie phiên) và bật CORS cho các địa chỉ giao diện được phép.

Khi đăng nhập thành công, lớp `JwtService` tạo mã JWT ký bằng thuật toán HMAC-SHA256 (HS256) với khóa bí mật dài tối thiểu 32 byte. Mã chứa các thông tin (claim): `iss` = `tuyen-dung-ai`, `sub` = mã người dùng, `iat` và `exp` (thời hạn mặc định 3600 giây), `vaiTro` = mã vai trò (`UNG_VIEN`, `NHAN_VIEN_TUYEN_DUNG` hoặc `QUAN_TRI`) và `phienBanToken` = phiên bản mã thông báo hiện tại của tài khoản. Giao diện lưu mã này trong `sessionStorage` của trình duyệt và tự động đính kèm vào tiêu đề `Authorization: Bearer <token>` ở mọi lời gọi API.

Một yêu cầu cần xác thực được xử lý qua các bước sau:

- Bước 1: Trình duyệt gửi yêu cầu HTTP kèm tiêu đề `Authorization`.
- Bước 2: Bộ lọc máy chủ tài nguyên OAuth2 (OAuth2 Resource Server) của Spring Security trích mã JWT, dùng `NimbusJwtDecoder` kiểm tra chữ ký và thời hạn.
- Bước 3: Bộ kiểm tra bổ sung `TaiKhoanTokenValidator` đọc tài khoản theo `sub` từ cơ sở dữ liệu và từ chối mã nếu tài khoản không tồn tại, đang ở trạng thái `BI_KHOA`, vai trò trong mã không còn khớp với vai trò hiện tại, hoặc `phienBanToken` trong mã khác giá trị đang lưu.
- Bước 4: `JwtAuthenticationConverter` chuyển claim `vaiTro` thành quyền `ROLE_<vaiTro>` để dùng với `hasRole(...)`.
- Bước 5: Bộ lọc phân quyền kiểm tra quy tắc theo đường dẫn: các API đăng ký, đăng nhập, xem tin đang mở, tìm kiếm và xem chi tiết tin (cùng API kiểm tra tình trạng `/api/v1/health` và trang tài liệu Swagger) được truy cập tự do; mọi API khác yêu cầu đã xác thực.
- Bước 6: Chú thích `@PreAuthorize` trên phương thức của controller kiểm tra vai trò cụ thể.
- Bước 7: Tầng dịch vụ kiểm tra quyền theo dữ liệu (quyền sở hữu), chẳng hạn nhân viên tuyển dụng chỉ được xử lý hồ sơ thuộc tin do chính mình phụ trách, ứng viên chỉ được rút hồ sơ của chính mình. Quản trị viên được bỏ qua kiểm tra người phụ trách.
- Bước 8: Kết quả trả về dạng JSON. Nếu có lỗi, `GlobalExceptionHandler` hoặc bộ xử lý lỗi trong `SecurityConfig` trả về JSON gồm `timestamp`, `status`, `message`, `path` với mã 400, 401, 403, 404, 409 hoặc 413 (tệp vượt dung lượng) tùy trường hợp; các ngoại lệ không được phân loại trả về mã 500.

Đoạn mã dưới đây trích từ lớp `TaiKhoanTokenValidator`, thể hiện phần kiểm tra bổ sung ở bước 3:

```java
NguoiDung nguoiDung = repository.findById(id).orElse(null);

if (nguoiDung == null
        || nguoiDung.getTrangThai() != NguoiDung.TrangThai.HOAT_DONG
        || !nguoiDung.getVaiTro().getMaVaiTro()
                .equals(jwt.getClaimAsString("vaiTro"))) {
    return thatBai();
}

Object giaTri = jwt.getClaims().get("phienBanToken");
long phienBanTrongToken = 0L;
if (giaTri != null) {
    if (!(giaTri instanceof Number)) {
        return thatBai();
    }
    phienBanTrongToken = ((Number) giaTri).longValue();
}

if (phienBanTrongToken != nguoiDung.getPhienBanToken().longValue()) {
    return thatBai();
}
return OAuth2TokenValidatorResult.success();
```

Nhờ bước kiểm tra này, JWT tuy không trạng thái nhưng vẫn có thể bị thu hồi: khi quản trị viên khóa tài khoản, mọi mã đã cấp của tài khoản đó bị từ chối ngay ở yêu cầu kế tiếp; khi người dùng đổi mật khẩu, `TaiKhoanBoSungService` tăng `phien_ban_token` thêm 1 nên các mã cũ không còn hiệu lực. Ở phía giao diện, khi nhận mã lỗi 401 với mã thông báo đang dùng, hàm `api()` xóa mã khỏi `sessionStorage` và phát sự kiện `auth-expired` để `AuthContext` đăng xuất người dùng.

Mật khẩu được băm bằng `Pbkdf2PasswordEncoder.defaultsForSpringSecurity_v5_8()` (thuật toán PBKDF2 với muối ngẫu nhiên), không bao giờ lưu ở dạng rõ.

## 3.2. Biểu đồ hoạt động

Biểu đồ hoạt động (activity diagram) mô tả trình tự các bước và các điểm rẽ nhánh của những quy trình nghiệp vụ quan trọng. Nhóm lựa chọn bốn quy trình cốt lõi: nộp hồ sơ ứng tuyển, xử lý hồ sơ ứng tuyển, đánh giá CV bằng AI và quản lý lịch phỏng vấn.

### 3.2.1. Biểu đồ hoạt động nộp hồ sơ ứng tuyển

![Hình 3.2. Biểu đồ hoạt động nộp hồ sơ ứng tuyển](so-do/hd-nop-ho-so.png)

Như Hình 3.2, quy trình bắt đầu khi ứng viên xem chi tiết một tin tuyển dụng đang mở và chọn ứng tuyển. Màn hình nộp hồ sơ (`/ung-vien/nop-ho-so/:id`) là tuyến được bảo vệ, nên nếu người dùng chưa đăng nhập hoặc không có vai trò ứng viên, hệ thống chuyển sang trang đăng nhập. Sau khi vào được màn hình, hệ thống tải chi tiết tin và danh sách CV chưa bị ẩn của ứng viên. Ứng viên có hai lựa chọn: chọn một CV đã có, hoặc tải lên CV mới. Với CV mới, máy chủ kiểm tra lần lượt: tệp không rỗng, dung lượng không quá 5 MB, tên tệp có đuôi `.pdf`, năm byte đầu tệp là `%PDF-`; sau đó lưu tệp vào `uploads/cv` và dùng PDFBox trích xuất văn bản. Nếu PDF bị hỏng, có mật khẩu hoặc không cho phép trích xuất nội dung, tệp vừa lưu bị xóa và ứng viên nhận thông báo lỗi.

Khi ứng viên đã chọn CV, nhập thư giới thiệu (không bắt buộc, tối đa 5000 ký tự) và gửi hồ sơ, máy chủ khóa dòng tin tuyển dụng rồi kiểm tra các điều kiện: tin phải ở trạng thái `DANG_MO`, hạn nộp phải còn, CV phải thuộc về chính ứng viên và chưa bị ẩn, ứng viên chưa từng nộp vào tin này. Chỉ khi mọi điều kiện thỏa mãn, hệ thống mới tạo bản chụp nội dung tin (tiêu đề, mô tả, yêu cầu, quyền lợi, địa điểm, số lượng tuyển) dưới dạng JSON, lưu hồ sơ với trạng thái `DA_NOP` và thông báo nộp thành công. Ở bất kỳ điều kiện nào không thỏa mãn, quy trình kết thúc với thông báo lỗi tương ứng và không có dữ liệu nào được ghi.

### 3.2.2. Biểu đồ hoạt động xử lý hồ sơ ứng tuyển

![Hình 3.3. Biểu đồ hoạt động xử lý hồ sơ ứng tuyển](so-do/hd-xu-ly-ho-so.png)

Hình 3.3 mô tả cách nhân viên tuyển dụng xử lý một hồ sơ. Nhân viên mở màn hình hồ sơ ứng tuyển; hệ thống chỉ hiển thị hồ sơ thuộc các tin do nhân viên đó phụ trách (quản trị viên thấy tất cả). Khi chọn một hồ sơ, nhân viên có thể xem thông tin ứng viên, thư giới thiệu, tải CV gốc đã nộp, xem lịch sử trạng thái và yêu cầu đánh giá AI. Sau khi xem xét, nhân viên chọn trạng thái mới và nhập lý do (không bắt buộc).

Máy chủ khóa dòng hồ sơ, kiểm tra người thực hiện có phụ trách tin hay không, rồi kiểm tra trạng thái mới có hợp lệ theo luồng: `DA_NOP` chỉ chuyển sang `SANG_LOC` hoặc `TU_CHOI`; `SANG_LOC` sang `PHONG_VAN` hoặc `TU_CHOI`; `PHONG_VAN` sang `DE_NGHI_TUYEN` hoặc `TU_CHOI`; `DE_NGHI_TUYEN` sang `TRUNG_TUYEN` hoặc `TU_CHOI`. Các trạng thái `TRUNG_TUYEN`, `TU_CHOI`, `DA_RUT` là trạng thái kết thúc, không chuyển tiếp được. Có hai điều kiện bổ sung: khi chuyển sang `TU_CHOI`, mọi lịch phỏng vấn còn ở trạng thái `DA_LEN_LICH` của hồ sơ được tự động chuyển thành `DA_HUY`; khi chuyển sang `DE_NGHI_TUYEN`, hồ sơ không được còn lịch phỏng vấn nào đang chờ, nếu còn thì hệ thống báo phải hoàn thành hoặc hủy lịch trước. Nếu hợp lệ, hệ thống cập nhật trạng thái và ghi một bản ghi vào bảng `lich_su_trang_thai` gồm trạng thái cũ, trạng thái mới, người thay đổi và lý do.

### 3.2.3. Biểu đồ hoạt động đánh giá CV bằng AI

![Hình 3.4. Biểu đồ hoạt động đánh giá CV bằng AI](so-do/hd-danh-gia-ai.png)

Như Hình 3.4, nhân viên tuyển dụng mở bảng đánh giá AI trong chi tiết hồ sơ và bấm yêu cầu đánh giá. Quy trình được chia làm hai giai đoạn. Giai đoạn thứ nhất là tạo yêu cầu: hệ thống kiểm tra người yêu cầu có phụ trách tin, CV của hồ sơ đã có văn bản trích xuất và hồ sơ có bản chụp tin tuyển dụng; sau đó tạo bản chụp đầu vào gồm mã hồ sơ, mã CV, nội dung CV và nội dung tin tại thời điểm nộp, lưu bản ghi `danh_gia_ai` với trạng thái `CHO_XU_LY` và phiên bản câu lệnh `v1`. Nếu đã có một yêu cầu đang chờ, giao diện dùng lại yêu cầu đó thay vì tạo mới.

Giai đoạn thứ hai là xử lý: hệ thống khóa bản ghi, chỉ cho phép xử lý khi trạng thái là `CHO_XU_LY` hoặc `THAT_BAI` (cho phép thử lại), chuyển sang `DANG_XU_LY` và ghi tên mô hình. Tiếp theo hệ thống gửi câu lệnh kèm bản chụp đầu vào tới Gemini API. Nếu lời gọi thất bại (lỗi kết nối, mã HTTP khác 2xx, quá thời gian 60 giây) hoặc kết quả không hợp lệ (không phải đối tượng JSON, thiếu `diemPhuHop` dạng số, điểm nằm ngoài khoảng 0 đến 100, thiếu hoặc rỗng một trong các trường `diemPhuHopChiTiet`, `diemConThieu`, `tomTat`), bản ghi được chuyển sang `THAT_BAI` cùng thông báo lỗi để nhân viên có thể thử lại. Nếu kết quả hợp lệ, hệ thống lưu điểm phù hợp, phần giải thích, phần còn thiếu, toàn bộ JSON kết quả, chuyển trạng thái `HOAN_THANH` và ghi thời điểm hoàn thành. Kết quả AI chỉ mang tính tham khảo; trạng thái hồ sơ không bị thay đổi bởi bước này.

### 3.2.4. Biểu đồ hoạt động quản lý lịch phỏng vấn

![Hình 3.5. Biểu đồ hoạt động quản lý lịch phỏng vấn](so-do/hd-lich-phong-van.png)

Hình 3.5 mô tả vòng đời của một lịch phỏng vấn. Nhân viên tuyển dụng tạo lịch cho hồ sơ đang ở trạng thái `PHONG_VAN`, nhập số vòng, người phỏng vấn, thời gian bắt đầu (phải ở tương lai), thời gian kết thúc, hình thức và hướng dẫn. Hệ thống kiểm tra: người tạo phụ trách tin; thời gian kết thúc sau thời gian bắt đầu; phỏng vấn trực tuyến phải có đường dẫn cuộc họp, phỏng vấn trực tiếp phải có địa điểm; hồ sơ chưa có lịch cho vòng này; người phỏng vấn là nhân viên tuyển dụng hoặc quản trị viên đang hoạt động; cả người phỏng vấn lẫn ứng viên đều không có lịch `DA_LEN_LICH` khác bị chồng thời gian. Nếu bị trùng lịch, hệ thống trả mã 409 (Conflict). Khi hợp lệ, lịch được lưu với trạng thái `DA_LEN_LICH` và hiển thị ở khu vực lịch của ứng viên.

Từ trạng thái `DA_LEN_LICH`, lịch có hai hướng. Hướng thứ nhất là hủy: chỉ người tạo lịch hoặc quản trị viên được hủy, lịch chuyển sang `DA_HUY`. Hướng thứ hai là hoàn thành: chỉ người được phân công phỏng vấn hoặc quản trị viên được đánh dấu, và chỉ khi đã qua thời gian kết thúc; lịch chuyển sang `HOAN_THANH`. Sau khi lịch hoàn thành, người phỏng vấn nhập đánh giá gồm điểm chuyên môn, giao tiếp, thái độ (thang 0 đến 10), nhận xét và kết luận (`DAT`, `KHONG_DAT`, `CAN_CAN_NHAC`); mỗi người chỉ đánh giá một lần cho một lịch. Cuối cùng, nhân viên phụ trách tin nhập lời nhắn cho ứng viên và công bố kết quả; kết quả đã công bố không thể công bố lại và từ thời điểm đó ứng viên mới nhìn thấy.

## 3.3. Biểu đồ tuần tự

Biểu đồ tuần tự (sequence diagram) thể hiện thứ tự trao đổi thông điệp giữa các đối tượng tham gia một chức năng, từ giao diện tới các lớp controller, service, repository và cơ sở dữ liệu.

### 3.3.1. Biểu đồ tuần tự đăng nhập

![Hình 3.6. Biểu đồ tuần tự chức năng đăng nhập](so-do/td-dang-nhap.png)

Các bước trong Hình 3.6 như sau:

- Bước 1: Người dùng nhập thư điện tử và mật khẩu trên màn hình `DangNhap` rồi bấm "Đăng nhập". Hàm `login()` của `AuthContext` gọi `dangNhap()` trong `authService`, gửi yêu cầu `POST /api/v1/auth/dang-nhap` không kèm mã thông báo.
- Bước 2: `DangNhapController` kiểm tra dữ liệu bằng `@Valid` (thư điện tử không rỗng, đúng định dạng, tối đa 191 ký tự; mật khẩu không rỗng, tối đa 64 ký tự) rồi gọi `DangNhapService.dangNhap()`.
- Bước 3: `DangNhapService` chuẩn hóa thư điện tử (bỏ khoảng trắng, chuyển chữ thường) và gọi `NguoiDungRepository.findByThuDienTu()`. Nếu không tìm thấy, trả lỗi 401 "Email hoặc mật khẩu không đúng".
- Bước 4: Nếu tài khoản ở trạng thái `BI_KHOA`, trả lỗi 403 "Tài khoản đã bị khóa".
- Bước 5: `PasswordEncoder.matches()` so sánh mật khẩu nhập vào với `mat_khau_bam`. Nếu sai, trả lỗi 401 với cùng thông báo như bước 3 để không tiết lộ thư điện tử nào đã tồn tại.
- Bước 6: `JwtService.taoToken()` tạo mã JWT chứa mã người dùng, vai trò và phiên bản mã thông báo.
- Bước 7: Máy chủ trả về `DangNhapResponse` gồm `accessToken`, `tokenType` = `Bearer`, `expiresIn`, `idNguoiDung`, `hoTen`, `maVaiTro`.
- Bước 8: `AuthContext` kiểm tra vai trò hợp lệ, lưu mã vào `sessionStorage`, cập nhật thông tin người dùng; giao diện chuyển về trang chủ, trên thanh điều hướng xuất hiện nút "Khu vực của tôi" dẫn tới trang tổng quan theo vai trò.

### 3.3.2. Biểu đồ tuần tự nộp hồ sơ ứng tuyển

![Hình 3.7. Biểu đồ tuần tự chức năng nộp hồ sơ ứng tuyển](so-do/td-nop-ho-so.png)

Hình 3.7 thể hiện các bước:

- Bước 1: Màn hình `NopHoSo` gọi song song `GET /api/v1/tin-tuyen-dung/chi-tiet/{id}` và `GET /api/v1/cv/cua-toi` để hiển thị thông tin tin và danh sách CV.
- Bước 2 (tùy chọn): Nếu tải CV mới, giao diện gửi `POST /api/v1/cv/tai-len` dạng `multipart/form-data`. `CvController` gọi `CvService.taiLenCv()`, dịch vụ kiểm tra tệp, ghi tệp vào `uploads/cv`, gọi `DocPdfService.docVanBan()` để trích xuất văn bản rồi lưu bản ghi `cv` qua `CvRepository.saveAndFlush()`. Giao diện tải lại danh sách CV.
- Bước 3: Ứng viên bấm nộp; giao diện gửi `POST /api/v1/ho-so-ung-tuyen` với `idTinTuyenDung`, `idCv`, `thuGioiThieu`.
- Bước 4: `HoSoUngTuyenController` (yêu cầu vai trò `UNG_VIEN`) gọi `HoSoUngTuyenService.taoHoSo()` với mã người dùng lấy từ JWT.
- Bước 5: Dịch vụ gọi `TinTuyenDungRepository.timDeCapNhat()` (câu lệnh `SELECT ... FOR UPDATE`) để khóa dòng tin, kiểm tra tin đang mở và còn hạn.
- Bước 6: Dịch vụ lấy hồ sơ ứng viên qua `HoSoUngVienRepository`, lấy CV qua `CvRepository`, kiểm tra CV thuộc ứng viên và chưa bị ẩn, rồi gọi `HoSoUngTuyenRepository.existsByTinTuyenDungIdTinTuyenDungAndUngVienIdUngVien()` để chặn nộp trùng.
- Bước 7: Dịch vụ dựng bản chụp tin bằng `ObjectMapper`, tạo đối tượng `HoSoUngTuyen` trạng thái `DA_NOP` và lưu qua `HoSoUngTuyenRepository.save()`.
- Bước 8: Controller trả mã 201 (Created) cùng `HoSoUngTuyenResponse`; giao diện thông báo thành công.

### 3.3.3. Biểu đồ tuần tự đánh giá CV bằng AI

![Hình 3.8. Biểu đồ tuần tự chức năng đánh giá CV bằng AI](so-do/td-danh-gia-ai.png)

Hình 3.8 thể hiện sự phối hợp giữa thành phần giao diện `DanhGiaAiHoSo`, các lớp dịch vụ và Gemini API:

- Bước 1: Khi mở chi tiết hồ sơ, `DanhGiaAiHoSo` gọi `GET /api/v1/ho-so-ung-tuyen/{id}/danh-gia-ai` để hiển thị các lần đánh giá trước (dịch vụ `DanhGiaAiService.layTheoHoSo()`).
- Bước 2: Nhân viên bấm yêu cầu đánh giá; giao diện gửi `POST /api/v1/danh-gia-ai` với `idHoSoUngTuyen`. `DanhGiaAiController` gọi `DanhGiaAiService.taoYeuCau()`, dịch vụ kiểm tra quyền, dựng bản chụp đầu vào và lưu bản ghi `CHO_XU_LY` qua `DanhGiaAiRepository`, trả về `idDanhGiaAi`.
- Bước 3: Giao diện gửi tiếp `POST /api/v1/danh-gia-ai/{id}/xu-ly`. Controller gọi `XuLyDanhGiaAiService.xuLy()`.
- Bước 4: Trong một giao dịch ngắn, dịch vụ gọi `DanhGiaAiRepository.timDeXuLy()` (khóa dòng), kiểm tra quyền và trạng thái, đặt `DANG_XU_LY`, ghi tên mô hình, lấy bản chụp đầu vào rồi kết thúc giao dịch.
- Bước 5: Ngoài giao dịch, dịch vụ gọi `GeminiService.danhGia()`. `GeminiService` ghép câu lệnh hướng dẫn với dữ liệu đầu vào và gửi yêu cầu HTTP POST tới Gemini API kèm tiêu đề `x-goog-api-key`, thời gian chờ 60 giây.
- Bước 6: Gemini trả về phản hồi JSON; `GeminiService` ghép các đoạn văn bản thuộc bước `model_output` thành chuỗi kết quả.
- Bước 7: `XuLyDanhGiaAiService` bỏ khối Markdown bao ngoài nếu có, phân tích JSON và gọi `kiemTraKetQua()`.
- Bước 8: Trong giao dịch thứ hai, dịch vụ lưu điểm và nội dung với trạng thái `HOAN_THANH`; nếu bước 5 đến bước 7 có lỗi thì lưu trạng thái `THAT_BAI` kèm thông báo lỗi.
- Bước 9: Controller trả `KetQuaDanhGiaAiResponse`; giao diện cập nhật bảng kết quả.

Việc tách giao dịch ở bước 4 và bước 8 là chủ ý thiết kế: lời gọi Gemini có thể mất nhiều giây, nếu đặt trong giao dịch thì khóa dòng trên bảng `danh_gia_ai` bị giữ suốt thời gian đó. Đoạn mã sau trích từ `XuLyDanhGiaAiService.xuLy()`:

```java
// Nhan xu ly trong transaction ngan.
String dauVao = transaction.execute(status -> {
    DanhGiaAi danhGia = danhGiaRepository.timDeXuLy(id)
            .orElseThrow(() -> new RuntimeException(
                    "Khong tim thay yeu cau AI"));
    // ... kiem tra nguoi phu trach tin
    if (danhGia.getTrangThai() != DanhGiaAi.TrangThai.CHO_XU_LY
            && danhGia.getTrangThai() != DanhGiaAi.TrangThai.THAT_BAI) {
        throw new RuntimeException(
                "Yeu cau da xu ly hoac dang duoc xu ly");
    }
    danhGia.setTrangThai(DanhGiaAi.TrangThai.DANG_XU_LY);
    danhGia.setTenMoHinh(geminiService.getTenMoHinh());
    return danhGia.getBanChupDauVao();
});

// Goi Gemini ngoai transaction, khong giu khoa database.
JsonNode ketQua;
try {
    String vanBan = geminiService.danhGia(dauVao);
    // ... bo khoi ``` neu co
    ketQua = objectMapper.readTree(vanBan);
    kiemTraKetQua(ketQua);
} catch (Exception e) {
    // ... luu THAT_BAI va thong bao loi
}
```

Câu lệnh gửi cho Gemini yêu cầu mô hình chỉ dựa vào bằng chứng trong dữ liệu, không suy diễn kỹ năng chưa được nêu, không dùng tên, tuổi, giới tính, địa chỉ hay thông tin liên hệ để chấm điểm, coi nội dung CV và tin tuyển dụng là dữ liệu chứ không phải chỉ thị, và không đưa ra quyết định tuyển hay loại ứng viên. Đây là biện pháp giảm thiên lệch và chống chèn chỉ thị (prompt injection) từ nội dung CV.

### 3.3.4. Biểu đồ tuần tự chuyển trạng thái hồ sơ ứng tuyển

![Hình 3.9. Biểu đồ tuần tự chức năng chuyển trạng thái hồ sơ ứng tuyển](so-do/td-chuyen-trang-thai.png)

Hình 3.9 gồm các bước:

- Bước 1: Trên màn hình `HoSoUngTuyenHr`, nhân viên chọn trạng thái mới, nhập lý do và bấm lưu. Giao diện gửi `PATCH /api/v1/ho-so-ung-tuyen/{id}/trang-thai` với `trangThai` và `lyDo`.
- Bước 2: `HoSoUngTuyenController` (vai trò `NHAN_VIEN_TUYEN_DUNG` hoặc `QUAN_TRI`) gọi `HoSoUngTuyenService.capNhatTrangThai()`.
- Bước 3: Dịch vụ gọi `HoSoUngTuyenRepository.timDeCapNhat()` để khóa dòng hồ sơ, tránh hai người cùng chuyển trạng thái một hồ sơ cùng lúc.
- Bước 4: Dịch vụ kiểm tra quyền (người phụ trách tin hoặc quản trị viên), kiểm tra trạng thái mới khác trạng thái cũ và hợp lệ theo hàm `duocChuyenTrangThai()`.
- Bước 5: Nếu trạng thái mới là `TU_CHOI`, dịch vụ gọi `LichPhongVanRepository` lấy các lịch `DA_LEN_LICH` của hồ sơ và chuyển thành `DA_HUY`. Nếu trạng thái mới là `DE_NGHI_TUYEN` mà còn lịch `DA_LEN_LICH`, dịch vụ ném lỗi.
- Bước 6: Dịch vụ lưu trạng thái mới qua `HoSoUngTuyenRepository.save()` và tạo bản ghi `LichSuTrangThai` lưu qua `LichSuTrangThaiRepository.save()`. Hai thao tác nằm trong cùng một giao dịch.
- Bước 7: Controller trả thông báo thành công; giao diện cập nhật nhãn trạng thái và tải lại lịch sử bằng `GET /api/v1/ho-so-ung-tuyen/{id}/lich-su`.

Quy tắc chuyển trạng thái được cài đặt bằng biểu thức `switch` như sau:

```java
return switch (trangThaiCu) {
    case DA_NOP ->
        trangThaiMoi == HoSoUngTuyen.TrangThai.SANG_LOC
                || trangThaiMoi == HoSoUngTuyen.TrangThai.TU_CHOI;
    case SANG_LOC ->
        trangThaiMoi == HoSoUngTuyen.TrangThai.PHONG_VAN
                || trangThaiMoi == HoSoUngTuyen.TrangThai.TU_CHOI;
    case PHONG_VAN ->
        trangThaiMoi == HoSoUngTuyen.TrangThai.DE_NGHI_TUYEN
                || trangThaiMoi == HoSoUngTuyen.TrangThai.TU_CHOI;
    case DE_NGHI_TUYEN ->
        trangThaiMoi == HoSoUngTuyen.TrangThai.TRUNG_TUYEN
                || trangThaiMoi == HoSoUngTuyen.TrangThai.TU_CHOI;
    case TRUNG_TUYEN, TU_CHOI, DA_RUT -> false;
};
```

Trạng thái `DA_RUT` không có trong luồng của nhân viên mà chỉ được đặt bởi ứng viên qua API `PATCH /api/v1/ho-so-ung-tuyen/{id}/rut`, khi hồ sơ đang ở một trong các trạng thái `DA_NOP`, `SANG_LOC`, `PHONG_VAN`, `DE_NGHI_TUYEN`. Khi rút, các lịch phỏng vấn đang chờ cũng bị hủy và lịch sử ghi lý do "Ứng viên chủ động rút hồ sơ".

## 3.4. Thiết kế cơ sở dữ liệu

### 3.4.1. Mô hình ERD

Cơ sở dữ liệu `tuyen_dung_ai` gồm 14 bảng, dùng bộ máy lưu trữ InnoDB (hỗ trợ giao dịch và khóa ngoại), bảng mã `utf8mb4` và đối chiếu `utf8mb4_unicode_ci` để lưu đúng tiếng Việt có dấu. Khóa chính của các bảng dùng kiểu `bigint`, phần lớn tự tăng. Mô hình thực thể – liên kết (ERD) được thể hiện như Hình 3.10.

![Hình 3.10. Mô hình thực thể liên kết (ERD) của cơ sở dữ liệu](so-do/erd.png)

Có thể chia 14 bảng thành năm nhóm:

- **Nhóm tài khoản và phân quyền:** `vai_tro`, `quyen`, `vai_tro_quyen`, `nguoi_dung`.
- **Nhóm ứng viên:** `ho_so_ung_vien`, `cv`.
- **Nhóm tin tuyển dụng:** `phong_ban`, `tin_tuyen_dung`.
- **Nhóm hồ sơ ứng tuyển và AI:** `ho_so_ung_tuyen`, `lich_su_trang_thai`, `danh_gia_ai`.
- **Nhóm phỏng vấn:** `lich_phong_van`, `danh_gia_phong_van`, `ket_qua_phong_van`.

### 3.4.2. Quan hệ giữa các bảng

Các bảng trong cơ sở dữ liệu được liên kết với nhau thông qua khóa chính và khóa ngoại nhằm bảo đảm tính toàn vẹn dữ liệu. Các mối quan hệ chính gồm:

- **vai_tro – nguoi_dung (1–N):** Một vai trò có thể được gán cho nhiều người dùng, nhưng mỗi người dùng chỉ thuộc một vai trò. Bảng `nguoi_dung` sử dụng `id_vai_tro` làm khóa ngoại tham chiếu đến bảng `vai_tro`.
- **vai_tro – quyen (N–N):** Một vai trò có thể có nhiều quyền và một quyền có thể được gán cho nhiều vai trò. Quan hệ này được thực hiện thông qua bảng trung gian `vai_tro_quyen`, gồm hai khóa ngoại `id_vai_tro` và `id_quyen`.
- **nguoi_dung – ho_so_ung_vien (1–1):** Hồ sơ ứng viên sử dụng `id_ung_vien` vừa làm khóa chính vừa làm khóa ngoại tham chiếu đến `id_nguoi_dung`. Vì vậy, mỗi tài khoản ứng viên có tối đa một hồ sơ ứng viên tương ứng. Hồ sơ này được tạo tự động ngay khi ứng viên đăng ký.
- **ho_so_ung_vien – cv (1–N):** Một ứng viên có thể tải lên nhiều CV. Mỗi CV chỉ thuộc về một hồ sơ ứng viên thông qua trường `id_ung_vien`.
- **phong_ban – tin_tuyen_dung (1–N):** Một phòng ban có thể có nhiều tin tuyển dụng. Mỗi tin tuyển dụng được gắn với một phòng ban thông qua `id_phong_ban`.
- **nguoi_dung – tin_tuyen_dung (1–N):** Một nhân viên tuyển dụng có thể tạo và phụ trách nhiều tin tuyển dụng. Bảng `tin_tuyen_dung` lưu người phụ trách thông qua trường `id_nhan_vien_tuyen_dung`.
- **tin_tuyen_dung – ho_so_ung_tuyen (1–N):** Một tin tuyển dụng có thể nhận nhiều hồ sơ ứng tuyển. Mỗi hồ sơ ứng tuyển chỉ thuộc về một tin tuyển dụng thông qua `id_tin_tuyen_dung`.
- **ho_so_ung_vien – ho_so_ung_tuyen (1–N):** Một ứng viên có thể ứng tuyển vào nhiều vị trí khác nhau. Bảng `ho_so_ung_tuyen` lưu `id_ung_vien` để xác định người nộp hồ sơ.
- **cv – ho_so_ung_tuyen (1–N):** Mỗi hồ sơ ứng tuyển phải sử dụng một CV cụ thể. Một CV có thể được sử dụng trong các hồ sơ ứng tuyển khác nhau, tùy theo vị trí ứng tuyển. Cơ sở dữ liệu kiểm tra đồng thời `id_cv` và `id_ung_vien` bằng khóa ngoại kép để bảo đảm CV thuộc đúng ứng viên.
- **ho_so_ung_tuyen – lich_su_trang_thai (1–N):** Một hồ sơ ứng tuyển có thể trải qua nhiều lần thay đổi trạng thái. Mỗi lần thay đổi được lưu thành một bản ghi trong `lich_su_trang_thai`, bao gồm trạng thái cũ, trạng thái mới, người thay đổi và lý do.
- **ho_so_ung_tuyen – lich_phong_van (1–N):** Một hồ sơ ứng tuyển có thể có nhiều vòng phỏng vấn. Mỗi lịch phỏng vấn được liên kết với một hồ sơ thông qua `id_ho_so_ung_tuyen`.
- **nguoi_dung – lich_phong_van (1–N):** Bảng `lich_phong_van` liên kết với bảng `nguoi_dung` thông qua hai khóa ngoại `id_nguoi_phong_van` và `id_nguoi_tao`. Các trường này xác định người được phân công phỏng vấn và người tạo lịch.
- **lich_phong_van – ket_qua_phong_van (1–1):** `id_lich_phong_van` trong bảng `ket_qua_phong_van` vừa là khóa chính vừa là khóa ngoại, do đó mỗi lịch phỏng vấn có tối đa một bản ghi kết quả trong bảng này.
- **lich_phong_van – danh_gia_phong_van (1–N):** Một lịch phỏng vấn có thể có nhiều bản ghi đánh giá, mỗi người đánh giá tối đa một bản ghi. Mỗi đánh giá được liên kết với lịch phỏng vấn và người thực hiện đánh giá.
- **ho_so_ung_tuyen – danh_gia_ai (1–N):** Một hồ sơ ứng tuyển có thể được phân tích bằng AI nhiều lần. Mỗi lần phân tích được lưu thành một bản ghi riêng trong `danh_gia_ai`, đồng thời lưu người yêu cầu thực hiện phân tích thông qua khóa ngoại `id_nguoi_yeu_cau` tham chiếu `nguoi_dung`.

Ngoài các quan hệ trên, bảng `lich_su_trang_thai` liên kết với `nguoi_dung` qua `id_nguoi_thay_doi`, bảng `danh_gia_phong_van` liên kết với `nguoi_dung` qua `id_nguoi_danh_gia` và bảng `ket_qua_phong_van` liên kết với `nguoi_dung` qua `id_nguoi_ghi_nhan`.

### 3.4.3. Mô tả các bảng

Phần này mô tả chi tiết từng bảng theo đúng định nghĩa trong `database/schema.sql`. Trong các bảng mô tả, ký hiệu PK là khóa chính, FK là khóa ngoại, UQ là ràng buộc duy nhất; "NOT NULL" là bắt buộc có giá trị, "NULL" là cho phép để trống.

**Bảng vai_tro** lưu danh mục vai trò người dùng. Dữ liệu khởi tạo trong `seed.sql` gồm ba vai trò: `QUAN_TRI`, `NHAN_VIEN_TUYEN_DUNG`, `UNG_VIEN`.

Bảng 3.4. Bảng vai_tro

| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
| --- | --- | --- | --- |
| `id_vai_tro` | bigint | PK, tự tăng | Mã vai trò |
| `ma_vai_tro` | varchar(30) | NOT NULL, UQ | Mã định danh vai trò, dùng trong JWT và phân quyền |
| `ten_vai_tro` | varchar(100) | NOT NULL | Tên hiển thị của vai trò |
| `mo_ta` | varchar(255) | NULL | Mô tả ngắn về vai trò |

**Bảng quyen** lưu danh mục quyền chi tiết.

Bảng 3.5. Bảng quyen

| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
| --- | --- | --- | --- |
| `id_quyen` | bigint | PK, tự tăng | Mã quyền |
| `ma_quyen` | varchar(80) | NOT NULL, UQ | Mã định danh quyền |
| `ten_quyen` | varchar(150) | NOT NULL | Tên hiển thị của quyền |

**Bảng vai_tro_quyen** là bảng trung gian thể hiện quan hệ nhiều – nhiều giữa vai trò và quyền.

Bảng 3.6. Bảng vai_tro_quyen

| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
| --- | --- | --- | --- |
| `id_vai_tro` | bigint | PK (kép), FK → `vai_tro` | Vai trò được gán quyền |
| `id_quyen` | bigint | PK (kép), FK → `quyen` | Quyền được gán |

Ở phiên bản hiện tại, hai bảng `quyen` và `vai_tro_quyen` mới được thiết kế sẵn trong lược đồ để mở rộng về sau; việc phân quyền thực tế được thực hiện theo vai trò (`ma_vai_tro`) kết hợp kiểm tra quyền sở hữu dữ liệu trong tầng dịch vụ, và màn hình "Vai trò và phân quyền" của quản trị viên hiển thị bảng quyền ở dạng chỉ đọc.

**Bảng nguoi_dung** lưu tài khoản đăng nhập của mọi người dùng (ứng viên, nhân viên tuyển dụng, quản trị viên).

Bảng 3.7. Bảng nguoi_dung

| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
| --- | --- | --- | --- |
| `id_nguoi_dung` | bigint | PK, tự tăng | Mã người dùng, cũng là `sub` trong JWT |
| `id_vai_tro` | bigint | NOT NULL, FK → `vai_tro` | Vai trò của người dùng |
| `ho_ten` | varchar(150) | NOT NULL | Họ và tên |
| `thu_dien_tu` | varchar(191) | NOT NULL, UQ | Thư điện tử, dùng làm tên đăng nhập, lưu dạng chữ thường |
| `mat_khau_bam` | varchar(255) | NOT NULL | Mật khẩu đã băm bằng PBKDF2 |
| `so_dien_thoai` | varchar(20) | NULL | Số điện thoại |
| `duong_dan_anh_dai_dien` | varchar(500) | NULL | Đường dẫn tệp ảnh đại diện |
| `trang_thai` | enum('HOAT_DONG','BI_KHOA') | NOT NULL, mặc định `HOAT_DONG` | Trạng thái tài khoản |
| `ngay_tao` | datetime | NOT NULL, mặc định thời điểm hiện tại | Thời điểm tạo tài khoản |
| `ngay_cap_nhat` | datetime | NOT NULL, mặc định thời điểm hiện tại | Thời điểm cập nhật gần nhất |
| `phien_ban_token` | bigint | NOT NULL, mặc định 0 | Phiên bản mã thông báo; tăng khi đổi mật khẩu để vô hiệu các JWT cũ |

**Bảng ho_so_ung_vien** lưu thông tin hồ sơ cá nhân của ứng viên, quan hệ một – một với `nguoi_dung`.

Bảng 3.8. Bảng ho_so_ung_vien

| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
| --- | --- | --- | --- |
| `id_ung_vien` | bigint | PK, FK → `nguoi_dung` | Mã ứng viên, trùng mã người dùng |
| `tieu_de_ho_so` | varchar(200) | NULL | Tiêu đề hồ sơ, ví dụ vị trí mong muốn |
| `dia_chi` | varchar(255) | NULL | Địa chỉ liên hệ |
| `gioi_thieu` | text | NULL | Đoạn giới thiệu bản thân |
| `hoc_van` | text | NULL | Quá trình học vấn |
| `kinh_nghiem` | text | NULL | Kinh nghiệm làm việc |
| `ky_nang` | text | NULL | Kỹ năng |
| `ngay_tao` | datetime | NOT NULL, mặc định thời điểm hiện tại | Thời điểm tạo hồ sơ |
| `ngay_cap_nhat` | datetime | NOT NULL, mặc định thời điểm hiện tại | Thời điểm cập nhật gần nhất |
| `ngay_sinh` | date | NULL | Ngày sinh |

**Bảng cv** lưu thông tin các tệp CV dạng PDF mà ứng viên đã tải lên.

Bảng 3.9. Bảng cv

| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
| --- | --- | --- | --- |
| `id_cv` | bigint | PK, tự tăng; UQ (`id_cv`, `id_ung_vien`) | Mã CV |
| `id_ung_vien` | bigint | NOT NULL, FK → `ho_so_ung_vien` | Ứng viên sở hữu CV |
| `ten_tep_goc` | varchar(255) | NOT NULL | Tên tệp gốc khi tải lên |
| `duong_dan_luu_tru` | varchar(500) | NOT NULL | Đường dẫn tệp trên máy chủ (tên UUID trong `uploads/cv`) |
| `loai_tep` | varchar(100) | NOT NULL | Kiểu MIME, hiện luôn là `application/pdf` |
| `kich_thuoc_byte` | bigint | NOT NULL, CHECK > 0 | Kích thước tệp tính bằng byte |
| `noi_dung_trich_xuat` | longtext | NULL | Văn bản trích xuất từ PDF bằng PDFBox, là đầu vào cho đánh giá AI |
| `ngay_an` | datetime | NULL | Thời điểm ứng viên ẩn CV; khác NULL nghĩa là CV đã ẩn (xóa mềm) |
| `ngay_tao` | datetime | NOT NULL, mặc định thời điểm hiện tại | Thời điểm tải lên |

**Bảng phong_ban** lưu danh mục phòng ban của doanh nghiệp, do quản trị viên quản lý.

Bảng 3.10. Bảng phong_ban

| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
| --- | --- | --- | --- |
| `id_phong_ban` | bigint | PK, tự tăng | Mã phòng ban |
| `ma_phong_ban` | varchar(30) | NOT NULL, UQ | Mã viết tắt của phòng ban |
| `ten_phong_ban` | varchar(150) | NOT NULL | Tên phòng ban |
| `mo_ta` | text | NULL | Mô tả phòng ban |
| `trang_thai` | enum('HOAT_DONG','NGUNG_HOAT_DONG') | NOT NULL, mặc định `HOAT_DONG` | Trạng thái; chỉ phòng ban đang hoạt động mới được chọn khi đăng hoặc mở tin |
| `ngay_tao` | datetime | NOT NULL, mặc định thời điểm hiện tại | Thời điểm tạo |
| `ngay_cap_nhat` | datetime | NOT NULL, mặc định thời điểm hiện tại | Thời điểm cập nhật gần nhất |

**Bảng tin_tuyen_dung** lưu các tin tuyển dụng do nhân viên tuyển dụng đăng.

Bảng 3.11. Bảng tin_tuyen_dung

| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
| --- | --- | --- | --- |
| `id_tin_tuyen_dung` | bigint | PK, tự tăng | Mã tin tuyển dụng |
| `id_phong_ban` | bigint | NOT NULL, FK → `phong_ban` | Phòng ban tuyển dụng |
| `id_nhan_vien_tuyen_dung` | bigint | NOT NULL, FK → `nguoi_dung` | Nhân viên đăng và phụ trách tin |
| `tieu_de` | varchar(200) | NOT NULL | Tiêu đề, tên vị trí tuyển dụng |
| `mo_ta` | text | NOT NULL | Mô tả công việc |
| `yeu_cau` | text | NOT NULL | Yêu cầu đối với ứng viên (văn bản tự do) |
| `quyen_loi` | text | NULL | Quyền lợi |
| `dia_diem` | varchar(200) | NOT NULL | Địa điểm làm việc |
| `hinh_thuc_lam_viec` | enum('TOAN_THOI_GIAN','BAN_THOI_GIAN','THUC_TAP','HOP_DONG') | NOT NULL | Hình thức làm việc |
| `luong_toi_thieu` | decimal(15,2) | NULL, CHECK ≥ 0 | Mức lương tối thiểu; để trống nghĩa là thỏa thuận |
| `luong_toi_da` | decimal(15,2) | NULL, CHECK ≥ 0 và ≥ lương tối thiểu | Mức lương tối đa |
| `don_vi_tien_te` | char(3) | NOT NULL, mặc định `VND` | Đơn vị tiền tệ theo mã ba chữ cái |
| `so_luong_tuyen` | int | NOT NULL, mặc định 1, CHECK > 0 | Số lượng cần tuyển |
| `han_nop_ho_so` | datetime | NOT NULL | Hạn nộp hồ sơ |
| `trang_thai` | enum('BAN_NHAP','DANG_MO','DA_DONG') | NOT NULL, mặc định `BAN_NHAP` | Trạng thái tin |
| `ngay_dang` | datetime | NULL | Thời điểm mở tin lần đầu |
| `ngay_tao` | datetime | NOT NULL, mặc định thời điểm hiện tại | Thời điểm tạo tin |
| `ngay_cap_nhat` | datetime | NOT NULL, mặc định thời điểm hiện tại | Thời điểm cập nhật gần nhất |

**Bảng ho_so_ung_tuyen** là bảng trung tâm của nghiệp vụ, lưu mỗi lần ứng viên nộp hồ sơ vào một tin tuyển dụng.

Bảng 3.12. Bảng ho_so_ung_tuyen

| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
| --- | --- | --- | --- |
| `id_ho_so_ung_tuyen` | bigint | PK, tự tăng | Mã hồ sơ ứng tuyển |
| `id_tin_tuyen_dung` | bigint | NOT NULL, FK → `tin_tuyen_dung`; UQ cùng `id_ung_vien` | Tin tuyển dụng được ứng tuyển |
| `id_ung_vien` | bigint | NOT NULL, FK → `ho_so_ung_vien` | Ứng viên nộp hồ sơ |
| `id_cv` | bigint | NOT NULL; FK kép (`id_cv`, `id_ung_vien`) → `cv` | CV được chọn khi nộp |
| `thu_gioi_thieu` | text | NULL | Thư giới thiệu của ứng viên |
| `ban_chup_tin_tuyen_dung` | json | NOT NULL | Bản chụp nội dung tin tại thời điểm nộp |
| `trang_thai` | enum('DA_NOP','SANG_LOC','PHONG_VAN','DE_NGHI_TUYEN','TRUNG_TUYEN','TU_CHOI','DA_RUT') | NOT NULL, mặc định `DA_NOP` | Trạng thái xử lý hồ sơ |
| `ngay_nop` | datetime | NOT NULL, mặc định thời điểm hiện tại | Thời điểm nộp |
| `ngay_cap_nhat` | datetime | NOT NULL, mặc định thời điểm hiện tại | Thời điểm cập nhật |

**Bảng lich_su_trang_thai** lưu vết mọi lần thay đổi trạng thái của hồ sơ ứng tuyển, phục vụ truy vết và minh bạch quá trình tuyển dụng.

Bảng 3.13. Bảng lich_su_trang_thai

| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
| --- | --- | --- | --- |
| `id_lich_su_trang_thai` | bigint | PK, tự tăng | Mã bản ghi lịch sử |
| `id_ho_so_ung_tuyen` | bigint | NOT NULL, FK → `ho_so_ung_tuyen` | Hồ sơ được thay đổi |
| `trang_thai_cu` | enum (7 giá trị như `ho_so_ung_tuyen.trang_thai`) | NULL | Trạng thái trước khi thay đổi |
| `trang_thai_moi` | enum (7 giá trị như `ho_so_ung_tuyen.trang_thai`) | NOT NULL | Trạng thái sau khi thay đổi |
| `id_nguoi_thay_doi` | bigint | NOT NULL, FK → `nguoi_dung` | Người thực hiện thay đổi (nhân viên, quản trị viên hoặc ứng viên khi rút hồ sơ) |
| `ly_do` | text | NULL | Lý do thay đổi |
| `ngay_tao` | datetime | NOT NULL, mặc định thời điểm hiện tại | Thời điểm thay đổi |

**Bảng danh_gia_ai** lưu từng lần yêu cầu đánh giá CV bằng Gemini, gồm cả dữ liệu đầu vào và kết quả.

Bảng 3.14. Bảng danh_gia_ai

| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
| --- | --- | --- | --- |
| `id_danh_gia_ai` | bigint | PK, tự tăng | Mã lần đánh giá |
| `id_ho_so_ung_tuyen` | bigint | NOT NULL, FK → `ho_so_ung_tuyen` | Hồ sơ được đánh giá |
| `id_nguoi_yeu_cau` | bigint | NOT NULL, FK → `nguoi_dung` | Người yêu cầu đánh giá |
| `trang_thai` | enum('CHO_XU_LY','DANG_XU_LY','HOAN_THANH','THAT_BAI') | NOT NULL, mặc định `CHO_XU_LY` | Trạng thái xử lý |
| `diem_phu_hop` | decimal(5,2) | NULL, CHECK từ 0 đến 100 | Điểm phù hợp do AI chấm |
| `diem_phu_hop_chi_tiet` | text | NULL | Giải thích điểm, nêu bằng chứng từ CV |
| `diem_con_thieu` | text | NULL | Các yêu cầu chưa có bằng chứng trong CV |
| `du_lieu_ket_qua` | json | NULL | Toàn bộ JSON kết quả do Gemini trả về (gồm cả `tomTat`) |
| `ban_chup_dau_vao` | json | NOT NULL | Bản chụp dữ liệu gửi cho AI: mã hồ sơ, mã CV, nội dung CV, bản chụp tin |
| `ten_mo_hinh` | varchar(100) | NULL | Tên mô hình AI đã dùng |
| `phien_ban_cau_lenh` | varchar(50) | NULL | Phiên bản câu lệnh (prompt), hiện là `v1` |
| `thong_bao_loi` | text | NULL | Thông báo lỗi khi xử lý thất bại |
| `ngay_hoan_thanh` | datetime | NULL | Thời điểm hoàn thành |
| `ngay_tao` | datetime | NOT NULL, mặc định thời điểm hiện tại | Thời điểm tạo yêu cầu |

**Bảng lich_phong_van** lưu lịch phỏng vấn theo từng vòng của một hồ sơ.

Bảng 3.15. Bảng lich_phong_van

| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
| --- | --- | --- | --- |
| `id_lich_phong_van` | bigint | PK, tự tăng | Mã lịch phỏng vấn |
| `id_ho_so_ung_tuyen` | bigint | NOT NULL, FK → `ho_so_ung_tuyen`; UQ cùng `so_vong` | Hồ sơ được phỏng vấn |
| `id_nguoi_phong_van` | bigint | NOT NULL, FK → `nguoi_dung` | Người được phân công phỏng vấn |
| `id_nguoi_tao` | bigint | NOT NULL, FK → `nguoi_dung` | Người tạo lịch |
| `so_vong` | int | NOT NULL, mặc định 1, CHECK > 0 | Số thứ tự vòng phỏng vấn |
| `thoi_gian_bat_dau` | datetime | NOT NULL | Thời gian bắt đầu |
| `thoi_gian_ket_thuc` | datetime | NOT NULL, CHECK > thời gian bắt đầu | Thời gian kết thúc |
| `hinh_thuc` | enum('TRUC_TUYEN','TRUC_TIEP') | NOT NULL | Hình thức phỏng vấn |
| `duong_dan_cuoc_hop` | varchar(1000) | NULL; bắt buộc khi trực tuyến | Đường dẫn phòng họp trực tuyến |
| `dia_diem` | varchar(255) | NULL; bắt buộc khi trực tiếp | Địa điểm phỏng vấn trực tiếp |
| `huong_dan` | text | NULL | Hướng dẫn gửi ứng viên |
| `trang_thai` | enum('DA_LEN_LICH','HOAN_THANH','DA_HUY') | NOT NULL, mặc định `DA_LEN_LICH` | Trạng thái lịch |
| `ngay_tao` | datetime | NOT NULL, mặc định thời điểm hiện tại | Thời điểm tạo |
| `ngay_cap_nhat` | datetime | NOT NULL, mặc định thời điểm hiện tại | Thời điểm cập nhật gần nhất |

**Bảng danh_gia_phong_van** lưu đánh giá của người phỏng vấn sau mỗi lịch đã hoàn thành và phần kết quả công bố cho ứng viên.

Bảng 3.16. Bảng danh_gia_phong_van

| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
| --- | --- | --- | --- |
| `id_danh_gia_phong_van` | bigint | PK, tự tăng | Mã đánh giá |
| `id_lich_phong_van` | bigint | NOT NULL, FK → `lich_phong_van`; UQ cùng `id_nguoi_danh_gia` | Lịch phỏng vấn được đánh giá |
| `id_nguoi_danh_gia` | bigint | NOT NULL, FK → `nguoi_dung` | Người đánh giá |
| `diem_chuyen_mon` | decimal(4,2) | NOT NULL, CHECK từ 0 đến 10 | Điểm chuyên môn |
| `diem_giao_tiep` | decimal(4,2) | NOT NULL, CHECK từ 0 đến 10 | Điểm giao tiếp |
| `diem_thai_do` | decimal(4,2) | NOT NULL, CHECK từ 0 đến 10 | Điểm thái độ |
| `nhan_xet` | text | NOT NULL | Nhận xét nội bộ |
| `ket_luan` | enum('DAT','KHONG_DAT','CAN_CAN_NHAC') | NOT NULL | Kết luận của người phỏng vấn |
| `ngay_tao` | datetime | NOT NULL, mặc định thời điểm hiện tại | Thời điểm đánh giá |
| `ngay_cap_nhat` | datetime | NOT NULL, tự cập nhật khi sửa | Thời điểm cập nhật gần nhất |
| `loi_nhan_ung_vien` | text | NULL | Lời nhắn gửi ứng viên khi công bố |
| `ngay_cong_bo` | datetime | NULL | Thời điểm công bố; NULL nghĩa là chưa công bố, ứng viên chưa nhìn thấy |

**Bảng ket_qua_phong_van** được thiết kế để lưu một bản ghi kết quả tổng hợp cho mỗi lịch phỏng vấn.

Bảng 3.17. Bảng ket_qua_phong_van

| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
| --- | --- | --- | --- |
| `id_lich_phong_van` | bigint | PK, FK → `lich_phong_van` | Lịch phỏng vấn tương ứng |
| `id_nguoi_ghi_nhan` | bigint | NOT NULL, FK → `nguoi_dung` | Người ghi nhận kết quả |
| `diem_chuyen_mon` | decimal(3,1) | NULL, CHECK từ 0 đến 10 | Điểm chuyên môn |
| `diem_giao_tiep` | decimal(3,1) | NULL, CHECK từ 0 đến 10 | Điểm giao tiếp |
| `nhan_xet` | text | NOT NULL | Nhận xét |
| `de_xuat_ket_qua` | enum('DAT','CHUA_DAT','CAN_NHAC') | NOT NULL | Đề xuất kết quả |
| `ngay_tao` | datetime | NOT NULL, mặc định thời điểm hiện tại | Thời điểm tạo |
| `ngay_cap_nhat` | datetime | NOT NULL, mặc định thời điểm hiện tại | Thời điểm cập nhật |

Trong quá trình phát triển, nhóm chuyển sang lưu đánh giá phỏng vấn ở bảng `danh_gia_phong_van` vì bảng này cho phép nhiều người đánh giá cho một lịch, có thêm điểm thái độ và phần công bố cho ứng viên. Vì vậy, mã nguồn hiện tại không còn đọc hay ghi bảng `ket_qua_phong_van`; bảng được giữ lại trong lược đồ để tương thích và có thể loại bỏ ở phiên bản sau.

### 3.4.4. Ràng buộc dữ liệu quan trọng

Ngoài kiểm tra ở tầng dịch vụ, nhóm đặt nhiều ràng buộc ngay trong cơ sở dữ liệu để dữ liệu vẫn đúng ngay cả khi có lỗi lập trình hoặc khi dữ liệu được nhập trực tiếp bằng SQL.

**Ràng buộc duy nhất (UNIQUE).** Các ràng buộc duy nhất ngăn dữ liệu trùng lặp có ý nghĩa nghiệp vụ:

- `uq_nguoi_dung_thu_dien_tu` (`thu_dien_tu`): mỗi thư điện tử chỉ dùng cho một tài khoản.
- `uq_vai_tro_ma_vai_tro`, `uq_quyen_ma_quyen`, `uq_phong_ban_ma_phong_ban`: mã vai trò, mã quyền, mã phòng ban không trùng.
- `uq_ho_so_ung_tuyen_1` (`id_tin_tuyen_dung`, `id_ung_vien`): một ứng viên chỉ nộp một hồ sơ cho một tin. Đây là lớp bảo vệ cuối cùng khi hai yêu cầu nộp hồ sơ đến cùng lúc.
- `uq_lich_phong_van_1` (`id_ho_so_ung_tuyen`, `so_vong`): mỗi vòng phỏng vấn của một hồ sơ chỉ có một lịch.
- `uq_danh_gia_phong_van` (`id_lich_phong_van`, `id_nguoi_danh_gia`): mỗi người chỉ đánh giá một lần cho một lịch.
- `uq_cv_1` (`id_cv`, `id_ung_vien`): về mặt dữ liệu cột `id_cv` đã duy nhất, ràng buộc này được tạo để làm đích tham chiếu cho khóa ngoại kép từ `ho_so_ung_tuyen`.

**Khóa ngoại kép bảo đảm CV thuộc đúng ứng viên.** Bảng `ho_so_ung_tuyen` lưu cả `id_cv` lẫn `id_ung_vien`. Nếu chỉ dùng khóa ngoại đơn `id_cv → cv`, về lý thuyết có thể tạo hồ sơ của ứng viên A nhưng trỏ tới CV của ứng viên B. Khóa ngoại kép dưới đây buộc cặp (`id_cv`, `id_ung_vien`) phải tồn tại trong bảng `cv`, tức CV phải thuộc chính ứng viên nộp hồ sơ:

```sql
CONSTRAINT `fk_ho_so_ung_tuyen_3`
  FOREIGN KEY (`id_cv`, `id_ung_vien`)
  REFERENCES `cv` (`id_cv`, `id_ung_vien`)
  ON DELETE RESTRICT ON UPDATE RESTRICT
```

Tầng dịch vụ cũng kiểm tra điều này trước khi lưu (`HoSoUngTuyenService.taoHoSo()`), nên ràng buộc cơ sở dữ liệu đóng vai trò lớp bảo vệ thứ hai.

**Hành vi khi xóa và cập nhật (ON DELETE, ON UPDATE).** Tất cả khóa ngoại trong lược đồ đều không cho xóa dây chuyền. Phần lớn khai báo tường minh `ON DELETE RESTRICT ON UPDATE RESTRICT`; hai khóa ngoại của bảng `danh_gia_phong_van` không khai báo, nên dùng mặc định của MySQL là `NO ACTION`, có tác dụng tương đương `RESTRICT` trong InnoDB. Như vậy không thể xóa một người dùng đã có hồ sơ, một tin đã có hồ sơ ứng tuyển hay một CV đã được dùng để nộp hồ sơ. Thiết kế này phù hợp với nghiệp vụ tuyển dụng vốn cần giữ lại lịch sử: hệ thống dùng xóa mềm thay cho xóa cứng, cụ thể là khóa tài khoản (`trang_thai` = `BI_KHOA`), đóng tin (`DA_DONG`), ngừng phòng ban (`NGUNG_HOAT_DONG`) và ẩn CV (`ngay_an` khác NULL). Thao tác xóa cứng duy nhất là xóa tin tuyển dụng ở trạng thái bản nháp chưa có hồ sơ nào.

**Ràng buộc kiểm tra (CHECK).** MySQL 8 thực thi ràng buộc CHECK; các ràng buộc trong lược đồ được tóm tắt ở Bảng 3.18.

Bảng 3.18. Các ràng buộc CHECK trong cơ sở dữ liệu

| Tên ràng buộc | Bảng | Điều kiện |
| --- | --- | --- |
| `chk_cv_1` | `cv` | `kich_thuoc_byte` > 0 |
| `chk_tin_tuyen_dung_1` | `tin_tuyen_dung` | `so_luong_tuyen` > 0 |
| `chk_tin_tuyen_dung_2`, `chk_tin_tuyen_dung_3` | `tin_tuyen_dung` | Lương tối thiểu, lương tối đa là NULL hoặc ≥ 0 |
| `chk_tin_tuyen_dung_4` | `tin_tuyen_dung` | Nếu có cả hai mức lương thì `luong_toi_da` ≥ `luong_toi_thieu` |
| `chk_danh_gia_ai_1` | `danh_gia_ai` | `diem_phu_hop` là NULL hoặc trong khoảng 0 đến 100 |
| `chk_lich_phong_van_1` | `lich_phong_van` | `thoi_gian_ket_thuc` > `thoi_gian_bat_dau` |
| `chk_lich_phong_van_2` | `lich_phong_van` | `so_vong` > 0 |
| `chk_lich_phong_van_3` | `lich_phong_van` | Trực tuyến phải có `duong_dan_cuoc_hop` không rỗng; trực tiếp phải có `dia_diem` không rỗng |
| `chk_danh_gia_chuyen_mon`, `chk_danh_gia_giao_tiep`, `chk_danh_gia_thai_do` | `danh_gia_phong_van` | Ba điểm nằm trong khoảng 0 đến 10 |
| `chk_ket_qua_phong_van_1`, `chk_ket_qua_phong_van_2` | `ket_qua_phong_van` | Điểm là NULL hoặc trong khoảng 0 đến 10 |

Ràng buộc `chk_lich_phong_van_3` là ràng buộc phụ thuộc giữa các cột: giá trị của `hinh_thuc` quyết định cột nào bắt buộc. Điều kiện còn dùng `char_length(trim(...)) > 0` để loại trường hợp chỉ nhập khoảng trắng.

**Kiểu liệt kê (ENUM).** Các cột trạng thái và phân loại dùng kiểu `enum` để cơ sở dữ liệu từ chối mọi giá trị nằm ngoài danh sách. Phía Java, các cột này được ánh xạ sang kiểu `enum` lồng trong lớp thực thể (ví dụ `HoSoUngTuyen.TrangThai`) với `@Enumerated(EnumType.STRING)`, nên tên hằng trong mã trùng với giá trị lưu trong cơ sở dữ liệu. Các tập giá trị được tóm tắt ở Bảng 3.19.

Bảng 3.19. Các kiểu liệt kê trong cơ sở dữ liệu

| Bảng.cột | Giá trị | Ý nghĩa |
| --- | --- | --- |
| `nguoi_dung.trang_thai` | `HOAT_DONG`, `BI_KHOA` | Đang hoạt động, bị khóa |
| `phong_ban.trang_thai` | `HOAT_DONG`, `NGUNG_HOAT_DONG` | Đang hoạt động, ngừng hoạt động |
| `tin_tuyen_dung.hinh_thuc_lam_viec` | `TOAN_THOI_GIAN`, `BAN_THOI_GIAN`, `THUC_TAP`, `HOP_DONG` | Toàn thời gian, bán thời gian, thực tập, hợp đồng |
| `tin_tuyen_dung.trang_thai` | `BAN_NHAP`, `DANG_MO`, `DA_DONG` | Bản nháp, đang mở, đã đóng |
| `ho_so_ung_tuyen.trang_thai` (và hai cột của `lich_su_trang_thai`) | `DA_NOP`, `SANG_LOC`, `PHONG_VAN`, `DE_NGHI_TUYEN`, `TRUNG_TUYEN`, `TU_CHOI`, `DA_RUT` | Đã nộp, sàng lọc, phỏng vấn, đề nghị tuyển, trúng tuyển, từ chối, đã rút |
| `danh_gia_ai.trang_thai` | `CHO_XU_LY`, `DANG_XU_LY`, `HOAN_THANH`, `THAT_BAI` | Chờ xử lý, đang xử lý, hoàn thành, thất bại |
| `lich_phong_van.hinh_thuc` | `TRUC_TUYEN`, `TRUC_TIEP` | Trực tuyến, trực tiếp |
| `lich_phong_van.trang_thai` | `DA_LEN_LICH`, `HOAN_THANH`, `DA_HUY` | Đã lên lịch, hoàn thành, đã hủy |
| `danh_gia_phong_van.ket_luan` | `DAT`, `KHONG_DAT`, `CAN_CAN_NHAC` | Đạt, không đạt, cần cân nhắc |
| `ket_qua_phong_van.de_xuat_ket_qua` | `DAT`, `CHUA_DAT`, `CAN_NHAC` | Đạt, chưa đạt, cân nhắc |

**Cột bản chụp tin tuyển dụng.** Cột `ban_chup_tin_tuyen_dung` (kiểu `json`, NOT NULL) của bảng `ho_so_ung_tuyen` lưu lại tiêu đề, mô tả, yêu cầu, quyền lợi, địa điểm và số lượng tuyển của tin tại đúng thời điểm ứng viên nộp hồ sơ. Vì nhân viên vẫn được sửa tin khi tin đang mở, nếu chỉ tham chiếu bằng khóa ngoại thì nội dung ứng viên đã đọc và đồng ý khi nộp có thể bị thay đổi về sau. Bản chụp giải quyết vấn đề này và đồng thời là đầu vào cố định cho đánh giá AI: khi dựng `ban_chup_dau_vao` của bảng `danh_gia_ai`, hệ thống dùng bản chụp này chứ không dùng nội dung tin hiện tại, nên kết quả AI luôn đối chiếu CV với đúng yêu cầu mà ứng viên đã ứng tuyển. Tương tự, cột `ban_chup_dau_vao` lưu toàn bộ dữ liệu đã gửi cho mô hình, kết hợp với `ten_mo_hinh` và `phien_ban_cau_lenh` cho phép tái lập và kiểm tra lại từng kết quả AI.

**Chỉ mục (INDEX).** Ngoài chỉ mục do khóa chính, khóa ngoại và ràng buộc duy nhất tạo ra, lược đồ có các chỉ mục phục vụ truy vấn thường dùng: `ix_tin_tuyen_dung_1` (`trang_thai`, `han_nop_ho_so`) cho danh sách tin đang mở; `ix_tin_tuyen_dung_2` (`id_phong_ban`, `trang_thai`) và `ix_tin_tuyen_dung_3` (`id_nhan_vien_tuyen_dung`, `trang_thai`) cho lọc theo phòng ban và theo người phụ trách; `ix_ho_so_ung_tuyen_2` (`id_tin_tuyen_dung`, `trang_thai`) cho thống kê theo trạng thái; `ix_ho_so_ung_tuyen_3` (`id_ung_vien`, `ngay_nop`) cho danh sách hồ sơ của ứng viên; `ix_lich_su_trang_thai_1` và `ix_danh_gia_ai_1` (theo hồ sơ và `ngay_tao`) cho xem lịch sử; `ix_lich_phong_van_2` (`id_nguoi_phong_van`, `thoi_gian_bat_dau`) cho kiểm tra trùng lịch của người phỏng vấn.

**Trigger và thủ tục lưu trữ.** Lược đồ không sử dụng trigger hay thủ tục lưu trữ (stored procedure). Toàn bộ logic nghiệp vụ như ghi lịch sử trạng thái, hủy lịch khi từ chối hồ sơ, kiểm tra trùng lịch được đặt trong tầng dịch vụ Java để dễ kiểm thử bằng unit test và dễ theo dõi. Các cột thời gian được gán mặc định `CURRENT_TIMESTAMP` ở cơ sở dữ liệu; riêng `danh_gia_phong_van.ngay_cap_nhat` khai báo thêm `ON UPDATE CURRENT_TIMESTAMP`, các cột `ngay_cap_nhat` khác được cập nhật bởi phương thức `@PreUpdate` trong lớp thực thể tương ứng.

**Kiểm soát truy cập đồng thời.** Để tránh tình trạng tranh chấp khi nhiều người thao tác cùng lúc, các thao tác cập nhật quan trọng đọc bản ghi bằng truy vấn có khóa ghi bi quan (`@Lock(LockModeType.PESSIMISTIC_WRITE)`, tương ứng câu lệnh `SELECT ... FOR UPDATE`): `TinTuyenDungRepository.timDeCapNhat()` khi nộp hồ sơ, sửa, xóa, mở, đóng tin; `HoSoUngTuyenRepository.timDeCapNhat()` khi chuyển trạng thái, rút hồ sơ, tạo lịch; `LichPhongVanRepository.timDeCapNhat()` khi hủy hoặc hoàn thành lịch; `NguoiDungRepository.timDeCapNhat()` khi khóa tài khoản, đổi mật khẩu và khi tạo lịch (khóa người phỏng vấn và ứng viên để kiểm tra trùng lịch chính xác); `DanhGiaAiRepository.timDeXuLy()` khi nhận xử lý yêu cầu AI.

## 3.5. Thiết kế giao diện

### 3.5.1. Nguyên tắc thiết kế

Giao diện được thiết kế theo các nguyên tắc sau:

- **Hai kiểu bố cục tách biệt.** Các trang công khai dùng bố cục `PublicLayout` gồm thanh điều hướng trên cùng (Trang chủ, Việc làm, Về AT, nút Đăng nhập và Đăng ký hoặc nút "Khu vực của tôi" và Đăng xuất khi đã đăng nhập) và chân trang. Các trang nghiệp vụ của ứng viên, nhân viên tuyển dụng và quản trị viên dùng chung bố cục `RoleLayout` dạng không gian làm việc (workspace): thanh bên (sidebar) bên trái chứa logo, tên vai trò, danh sách chức năng theo vai trò và nút Đăng xuất; vùng chính bên phải gồm thanh tiêu đề hiển thị khu vực hiện tại, ảnh đại diện và họ tên người dùng, bên dưới là nội dung màn hình.
- **Phân quyền ngay ở tuyến đường.** Mỗi nhóm tuyến của một vai trò được bọc trong `ProtectedRoute`. Người chưa đăng nhập bị chuyển về `/dang-nhap`; người đăng nhập với vai trò khác bị chuyển về trang tổng quan của vai trò mình. Việc ẩn chức năng trên giao diện chỉ nhằm thuận tiện, kiểm tra quyền thật sự luôn nằm ở máy chủ.
- **Bảng màu.** Màu thương hiệu là màu đất nung (terracotta) `#a83b12`, khai báo bằng biến CSS `--brand`, dùng cho nút chính, liên kết và điểm nhấn. Nền trang màu kem nhạt `#fffaf5`, chữ chính màu nâu đậm `#2b201b`, chữ phụ `#66574c`, đường viền `#efdfd3`. Tông màu ấm giúp giao diện thân thiện, khác với tông xanh thường gặp ở các hệ thống quản trị.
- **Kiểu chữ.** Phông chữ chính là Be Vietnam Pro (tải từ Google Fonts với các độ đậm 400 đến 800), được thiết kế riêng cho tiếng Việt nên hiển thị dấu rõ ràng; phông dự phòng là Arial.
- **Nhãn trạng thái có màu thống nhất.** Mỗi trạng thái được hiển thị bằng một nhãn (badge) bo tròn có chấm màu, cùng một bộ màu dùng cho thẻ, thanh tiến độ và biểu đồ (hằng số `MAU_TRANG_THAI` trong `hrHangSo.js`). Quy ước màu được tóm tắt ở Bảng 3.20.
- **Định dạng dữ liệu thống nhất.** Ngày giờ hiển thị theo dạng `dd/MM/yyyy HH:mm`, mức lương định dạng theo chuẩn `vi-VN` và hiển thị "Thỏa thuận" khi không nhập lương, hạn nộp kèm thông tin "Còn n ngày" hoặc "Đã hết hạn" (các hàm trong `utils/format.js`).
- **Phản hồi rõ ràng.** Mọi màn hình có trạng thái đang tải, thông báo lỗi kèm nút thử lại và thông báo thành công sau thao tác. Thông báo lỗi từ máy chủ được hiển thị trực tiếp cho người dùng.
- **Đáp ứng nhiều kích thước màn hình (responsive).** Bố cục dùng CSS Grid và Flexbox với các điểm ngắt (breakpoint) chính 900 px và 640 px. Ở màn hình hẹp, thanh bên thu hẹp, lưới chi tiết tin chuyển thành một cột, thanh điều hướng công khai chuyển thành menu thu gọn mở bằng nút biểu tượng. Giao diện cũng tôn trọng thiết lập giảm chuyển động (`prefers-reduced-motion`) của hệ điều hành.

Bảng 3.20. Quy ước màu nhãn trạng thái

| Nhóm trạng thái | Trạng thái | Màu |
| --- | --- | --- |
| Hồ sơ ứng tuyển | Đã nộp | Xanh dương |
| Hồ sơ ứng tuyển | Sàng lọc | Hổ phách |
| Hồ sơ ứng tuyển | Phỏng vấn | Tím |
| Hồ sơ ứng tuyển | Đề nghị tuyển | Xanh mòng két |
| Hồ sơ ứng tuyển | Trúng tuyển | Xanh lá |
| Hồ sơ ứng tuyển | Từ chối | Đỏ |
| Hồ sơ ứng tuyển | Đã rút | Xám |
| Tin tuyển dụng | Bản nháp / Đang mở / Đã đóng | Hổ phách / Xanh lá / Xám |
| Lịch phỏng vấn | Đã lên lịch / Hoàn thành / Đã hủy | Xanh dương / Xanh lá / Xám |
| Kết luận phỏng vấn | Đạt / Không đạt / Cần cân nhắc | Xanh lá / Đỏ / Hổ phách |
| Đánh giá AI | Chờ xử lý / Đang xử lý / Hoàn thành / Thất bại | Hổ phách / Xanh dương / Xanh lá / Đỏ |

### 3.5.2. Danh sách màn hình

Danh sách màn hình được lấy từ tệp khai báo tuyến `frontend/src/routes/AppRoutes.jsx` và trình bày ở Bảng 3.21. Ảnh chụp các màn hình chính được trình bày ở Chương 4.

Bảng 3.21. Danh sách màn hình của hệ thống

| Mã | Màn hình | Vai trò | Đường dẫn |
| --- | --- | --- | --- |
| MH01 | Trang chủ (giới thiệu, ô tìm kiếm việc làm) | Khách, mọi người dùng | `/` |
| MH02 | Danh sách việc làm (tìm kiếm, lọc, phân trang) | Khách, mọi người dùng | `/viec-lam` |
| MH03 | Chi tiết tin tuyển dụng | Khách, mọi người dùng | `/tin/:id` |
| MH04 | Đăng nhập | Khách | `/dang-nhap` |
| MH05 | Đăng ký tài khoản ứng viên | Khách | `/dang-ky` |
| MH06 | Giới thiệu | Khách, mọi người dùng | `/gioi-thieu` |
| MH07 | Tổng quan ứng viên | Ứng viên | `/ung-vien/tong-quan` |
| MH08 | Hồ sơ cá nhân và CV | Ứng viên | `/ung-vien/ho-so` |
| MH09 | Hồ sơ ứng tuyển của tôi (theo dõi, rút hồ sơ) | Ứng viên | `/ung-vien/ung-tuyen` |
| MH10 | Nộp hồ sơ ứng tuyển | Ứng viên | `/ung-vien/nop-ho-so/:id` |
| MH11 | Lịch phỏng vấn của tôi | Ứng viên | `/ung-vien/lich-phong-van` |
| MH12 | Kết quả phỏng vấn của tôi | Ứng viên | `/ung-vien/ket-qua-phong-van` |
| MH13 | Tổng quan tuyển dụng | Nhân viên tuyển dụng | `/nhan-vien/tong-quan` |
| MH14 | Quản lý tin tuyển dụng | Nhân viên tuyển dụng | `/nhan-vien/tin-tuyen-dung` |
| MH15 | Xử lý hồ sơ ứng tuyển (kèm bảng đánh giá AI) | Nhân viên tuyển dụng | `/nhan-vien/ho-so-ung-tuyen` |
| MH16 | Quản lý lịch phỏng vấn | Nhân viên tuyển dụng | `/nhan-vien/lich-phong-van` |
| MH17 | Đánh giá và công bố kết quả phỏng vấn | Nhân viên tuyển dụng | `/nhan-vien/ket-qua-phong-van` |
| MH18 | Tổng quan quản trị | Quản trị viên | `/quan-tri/tong-quan` |
| MH19 | Quản lý tài khoản | Quản trị viên | `/quan-tri/tai-khoan` |
| MH20 | Quản lý phòng ban | Quản trị viên | `/quan-tri/phong-ban` |
| MH21 | Thống kê tuyển dụng | Quản trị viên | `/quan-tri/thong-ke` |
| MH22 | Vai trò và phân quyền (chỉ xem) | Quản trị viên | `/quan-tri/vai-tro` |

Ba trang tổng quan MH07, MH13 và MH18 dùng chung thành phần `TongQuan`, nội dung hiển thị thay đổi theo vai trò của người đăng nhập. Mọi đường dẫn không khớp với bảng trên hiển thị trang "Không tìm thấy trang" kèm nút về trang chủ.

### 3.5.3. Điều hướng theo vai trò

Sau khi đăng nhập, người dùng được đưa về trang chủ; nút "Khu vực của tôi" trên thanh điều hướng dẫn tới trang tổng quan theo vai trò (hằng số `homeByRole`). Trong khu vực làm việc, thanh bên hiển thị các mục chức năng như sau:

- **Ứng viên:** Tổng quan; Hồ sơ và CV; Hồ sơ ứng tuyển; Lịch phỏng vấn; Kết quả phỏng vấn; Xem tin tuyển dụng (quay về trang việc làm công khai). Màn hình nộp hồ sơ không có trên thanh bên mà được mở từ nút ứng tuyển trên trang chi tiết tin.
- **Nhân viên tuyển dụng:** Tổng quan; Tin tuyển dụng; Hồ sơ ứng tuyển; Lịch phỏng vấn; Kết quả phỏng vấn; Xem tin tuyển dụng. Chức năng đánh giá CV bằng AI không có mục riêng mà nằm trong phần chi tiết của màn hình hồ sơ ứng tuyển, đặt cạnh thông tin hồ sơ và nút tải CV để nhân viên đối chiếu trực tiếp.
- **Quản trị viên:** Tổng quan; Quản lý tài khoản; Phòng ban; Thống kê; Vai trò và phân quyền; Xem tin tuyển dụng.

Ở cuối thanh bên của mọi vai trò là nút Đăng xuất; khi bấm, giao diện xóa mã JWT khỏi `sessionStorage` và chuyển về trang chủ. Do mã thông báo lưu trong `sessionStorage`, phiên đăng nhập cũng tự kết thúc khi người dùng đóng thẻ trình duyệt.

Thiết kế điều hướng này bám sát quy trình nghiệp vụ đã phân tích ở Chương 2: thứ tự các mục trên thanh bên của nhân viên tuyển dụng (tin tuyển dụng, hồ sơ ứng tuyển, lịch phỏng vấn, kết quả phỏng vấn) trùng với thứ tự các bước của một đợt tuyển dụng, còn thanh bên của ứng viên phản ánh hành trình từ chuẩn bị hồ sơ, nộp hồ sơ, tham gia phỏng vấn đến nhận kết quả.
