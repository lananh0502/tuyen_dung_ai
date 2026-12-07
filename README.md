# Hệ thống tuyển dụng có hỗ trợ đánh giá CV bằng AI

Ứng dụng web quản lý quy trình tuyển dụng của một doanh nghiệp: đăng tin, nhận hồ sơ, sàng lọc, lên lịch phỏng vấn, đánh giá và công bố kết quả. Nhân viên tuyển dụng có thể yêu cầu AI (Google Gemini) đọc CV dạng PDF và chấm mức độ phù hợp với tin tuyển dụng, để hỗ trợ bước sàng lọc.

## Chức năng theo vai trò

| Vai trò | Chức năng chính |
|---|---|
| Khách | Xem danh sách và chi tiết tin tuyển dụng, đăng ký, đăng nhập |
| Ứng viên (`UNG_VIEN`) | Cập nhật hồ sơ cá nhân, ảnh đại diện; tải lên CV (PDF); nộp và rút hồ sơ ứng tuyển; xem lịch và kết quả phỏng vấn |
| Nhân viên tuyển dụng (`NHAN_VIEN_TUYEN_DUNG`) | Đăng và quản lý tin; xem hồ sơ ứng tuyển của tin mình phụ trách; chuyển trạng thái hồ sơ; yêu cầu AI đánh giá CV; lên lịch và đánh giá phỏng vấn |
| Quản trị (`QUAN_TRI`) | Tạo tài khoản nhân viên tuyển dụng; khóa/mở khóa tài khoản; quản lý phòng ban; xem vai trò và thống kê toàn hệ thống |

## Công nghệ

- **Backend:** Java 17, Spring Boot 3.5.6 (Web, Data JPA, Security, OAuth2 Resource Server cho JWT, Validation), MySQL 8.4, Apache PDFBox 3 (đọc CV), springdoc OpenAPI (Swagger).
- **Frontend:** React 19, React Router 7, Vite.
- **AI:** Google Gemini (`gemini-3.1-flash-lite`), gọi trực tiếp qua REST API.
- **Hạ tầng phát triển:** Docker Compose cho MySQL.

## Kiến trúc

```
React (Vite, :5173)  ──HTTP/JSON + JWT──►  Spring Boot (:8081)  ──JPA──►  MySQL (:3307)
                                                 │
                                                 └──HTTPS──►  Google Gemini API
```

Backend chia theo lớp: `controller` (REST API) → `service` (nghiệp vụ, transaction) → `repository` (Spring Data JPA) → `model` (entity). DTO tách riêng dữ liệu vào/ra; `GlobalExceptionHandler` trả lỗi thống nhất dạng JSON.

### Xác thực và phân quyền

- Mật khẩu băm bằng PBKDF2 (`Pbkdf2PasswordEncoder`).
- Đăng nhập trả về JWT ký HS256, hết hạn sau 1 giờ. Token chứa vai trò và `phienBanToken`.
- Mỗi request kiểm tra lại tài khoản trong DB (`TaiKhoanTokenValidator`): tài khoản bị khóa hoặc `phienBanToken` không còn khớp thì token cũ mất hiệu lực ngay.
- Phân quyền theo vai trò bằng `@PreAuthorize`; nhân viên chỉ thao tác trên tin tuyển dụng do mình phụ trách.

### Luồng trạng thái hồ sơ ứng tuyển

```mermaid
stateDiagram-v2
    [*] --> DA_NOP: Ứng viên nộp
    DA_NOP --> SANG_LOC
    SANG_LOC --> PHONG_VAN
    PHONG_VAN --> DE_NGHI_TUYEN
    DE_NGHI_TUYEN --> TRUNG_TUYEN
    DA_NOP --> TU_CHOI
    SANG_LOC --> TU_CHOI
    PHONG_VAN --> TU_CHOI
    DE_NGHI_TUYEN --> TU_CHOI
    DA_NOP --> DA_RUT
    SANG_LOC --> DA_RUT
    PHONG_VAN --> DA_RUT
    DE_NGHI_TUYEN --> DA_RUT
```

`DA_RUT` do ứng viên tự rút hồ sơ; các bước còn lại do nhân viên tuyển dụng thực hiện.

- Chỉ cho phép các bước chuyển trên (`HoSoUngTuyenService.duocChuyenTrangThai`); mỗi lần chuyển được ghi vào bảng `lich_su_trang_thai`.
- Chuyển sang `TU_CHOI` hoặc rút hồ sơ thì tự hủy các lịch phỏng vấn còn lại.
- Chỉ được chuyển sang `DE_NGHI_TUYEN` khi không còn lịch phỏng vấn ở trạng thái `DA_LEN_LICH`.

### Luồng đánh giá CV bằng AI

1. Khi ứng viên tải CV lên, hệ thống trích xuất văn bản từ PDF (`DocPdfService`) và lưu cùng CV.
2. Nhân viên tạo yêu cầu đánh giá cho một hồ sơ. Văn bản CV được ghép với yêu cầu của tin tuyển dụng thành dữ liệu đầu vào và lưu lại (để biết AI đã chấm trên dữ liệu nào); yêu cầu ở trạng thái `CHO_XU_LY`.
3. Khi xử lý, yêu cầu được chuyển sang `DANG_XU_LY` trong một transaction ngắn; việc gọi Gemini nằm ngoài transaction để không giữ khóa DB trong lúc chờ.
4. Prompt yêu cầu trả về JSON gồm `diemPhuHop` (0–100), `diemPhuHopChiTiet`, `diemConThieu`, `tomTat`, và **không** dùng tên, tuổi, giới tính, địa chỉ, thông tin liên hệ để chấm điểm.
5. Kết quả được kiểm tra (đủ trường, điểm là số trong khoảng 0–100) trước khi lưu → `HOAN_THANH`. Lỗi gọi API hoặc kết quả sai định dạng → `THAT_BAI` kèm thông báo lỗi, có thể xử lý lại.

Điểm AI chỉ mang tính tham khảo; quyết định chuyển trạng thái hồ sơ vẫn do nhân viên thực hiện.

## Cơ sở dữ liệu

Cấu trúc bảng: [database/schema.sql](database/schema.sql). Các bảng chính:

| Nhóm | Bảng |
|---|---|
| Tài khoản | `nguoi_dung`, `vai_tro`, `quyen`, `vai_tro_quyen` |
| Tổ chức, tin | `phong_ban`, `tin_tuyen_dung` |
| Ứng viên | `ho_so_ung_vien`, `cv` |
| Ứng tuyển | `ho_so_ung_tuyen`, `lich_su_trang_thai`, `danh_gia_ai` |
| Phỏng vấn | `lich_phong_van`, `danh_gia_phong_van`, `ket_qua_phong_van` |

Hibernate chạy với `ddl-auto: validate`: backend không tự tạo bảng mà kiểm tra entity khớp với schema khi khởi động.

## Cấu trúc thư mục

```
├── compose.mysql.yml            MySQL 8.4 qua Docker (cổng 3307)
├── database/
│   ├── schema.sql               Cấu trúc bảng
│   ├── seed.sql                 Vai trò và tài khoản quản trị
│   └── du-lieu-mau.sql          Dữ liệu trình diễn (sinh tự động, xem "Dữ liệu mẫu")
├── uploads/cv/mau/              File PDF của CV mẫu
├── src/main/java/com/example/recruitment/
│   ├── config/                  Security, CORS, Swagger
│   ├── security/                Tạo và kiểm tra JWT
│   ├── controller/              REST API /api/v1/...
│   ├── service/                 Nghiệp vụ, đọc PDF, gọi Gemini
│   ├── repository/              Spring Data JPA
│   ├── model/                   Entity
│   ├── dto/                     Request/response
│   └── exception/               Xử lý lỗi chung
├── src/main/resources/application.yml
├── src/test/java/.../           Unit test và bộ thử nghiệm AI (thucnghiem/)
├── thuc-nghiem/danh-gia-ai/     Dữ liệu và kết quả thử nghiệm đánh giá CV
└── frontend/                    React + Vite
    └── src/
        ├── pages/{public,ung-vien,nhan-vien,quan-tri}/
        ├── routes/              Định tuyến, chặn theo vai trò
        ├── services/            Gọi API
        └── contexts/            Trạng thái đăng nhập
```

## Cài đặt và chạy

### Yêu cầu

JDK 17 trở lên, Maven 3.9+, Node.js 20+, Docker Desktop. Kiểm tra:

```powershell
java -version; mvn -v; node -v; docker compose version
```

### 1. Khởi tạo MySQL

```powershell
$env:DACN_MYSQL_ROOT_PASSWORD = 'root'
$env:DACN_MYSQL_PASSWORD = 'root'    # khớp spring.datasource.password trong application.yml
docker compose -f compose.mysql.yml up -d
docker logs --tail 20 dacn-mysql      # chờ "ready for connections"
```

Lần tạo đầu tiên (volume `dacn_mysql_data` còn trống), MySQL tự chạy `database/schema.sql`, `database/seed.sql`, `database/du-lieu-mau.sql` rồi `database/du-lieu-mau-ai.sql`. Muốn database trống (chỉ có tài khoản quản trị), bỏ hai dòng `03-...` và `04-...` trong `compose.mysql.yml` trước khi tạo.

### 2. Biến môi trường

| Biến | Ý nghĩa |
|---|---|
| `JWT_SECRET` | Chuỗi Base64 của ít nhất 32 byte ngẫu nhiên |
| `GEMINI_API_KEY` | API key lấy tại Google AI Studio |

Tạo và lưu vĩnh viễn cho người dùng Windows hiện tại:

```powershell
$b = New-Object byte[] 32; [Security.Cryptography.RandomNumberGenerator]::Fill($b)
[Environment]::SetEnvironmentVariable("JWT_SECRET", [Convert]::ToBase64String($b), "User")
[Environment]::SetEnvironmentVariable("GEMINI_API_KEY", (Read-Host "Gemini API key").Trim(), "User")
```

Mở lại terminal/VS Code để nhận biến mới. Không đưa key vào mã nguồn.

### 3. Chạy backend

Chạy tại thư mục gốc dự án (CV và ảnh đại diện được lưu vào `uploads/` theo đường dẫn tương đối):

```powershell
mvn spring-boot:run
```

- API: http://localhost:8081/api/v1
- Swagger: http://localhost:8081/swagger-ui.html

### 4. Chạy frontend

```powershell
cd frontend
npm ci
npm run dev
```

Mở http://localhost:5173. Địa chỉ API mặc định là `http://localhost:8081/api/v1`; đổi bằng `VITE_API_BASE_URL` (xem `frontend/.env.example`).

### Tài khoản mẫu

| Email | Mật khẩu | Vai trò | Dùng để trình diễn |
|---|---|---|---|
| `admin@demo.local` | `Admin@123` | Quản trị | Tài khoản gốc từ `seed.sql` |
| `quantri@demo.local` | `Demo@123` | Quản trị | Thống kê theo tháng/phòng ban, quản lý tài khoản và phòng ban |
| `ha.pham@demo.local` | `Demo@123` | Nhân viên tuyển dụng | Phụ trách nhiều tin nhất (Java, Tester, Thực tập, Dữ liệu): đủ mọi trạng thái hồ sơ |
| `manh.tran@demo.local` | `Demo@123` | Nhân viên tuyển dụng | Tin Frontend, Mobile, DevOps, UI/UX |
| `huy.le@demo.local`, `lan.vu@demo.local` | `Demo@123` | Nhân viên tuyển dụng | Kinh doanh, Marketing / Nhân sự, Kế toán |
| `nam.nguyen@demo.local` | `Demo@123` | Ứng viên | Đã trúng tuyển, xem được kết quả phỏng vấn đã công bố |
| `trang.le@demo.local` | `Demo@123` | Ứng viên | Đang chờ phỏng vấn vòng 2; có một CV cũ đã ẩn |
| `anh.hoang@demo.local`, `thang.ha@demo.local` | `Demo@123` | Đã khóa | Minh họa chặn đăng nhập tài khoản bị khóa |

Ứng viên tự đăng ký trên giao diện; tài khoản nhân viên tuyển dụng do quản trị viên tạo. Mọi tên, email (đuôi `@demo.local`) và số điện thoại (`090000xxxx`) trong dữ liệu mẫu đều là hư cấu.

### Dữ liệu mẫu

`database/du-lieu-mau.sql` gồm 7 phòng ban (1 ngừng hoạt động), 5 nhân viên tuyển dụng, 32 ứng viên có hồ sơ cá nhân và CV PDF tiếng Việt, 19 tin tuyển dụng (đủ 3 trạng thái, 4 hình thức làm việc), 65 hồ sơ ứng tuyển trải đủ 7 trạng thái kèm lịch sử chuyển trạng thái, 51 lịch phỏng vấn (đã xong, sắp tới, đã hủy) và 37 đánh giá phỏng vấn. Thời gian tính tương đối theo ngày nạp, nên lịch "sắp tới" và thống kê theo tháng luôn hợp lý.

Dữ liệu được sinh bằng `TaoDuLieuMauTest`: chương trình dùng đúng bộ mã hóa mật khẩu và `DocPdfService` của hệ thống, và tự kiểm tra mỗi hồ sơ chỉ đi qua các bước chuyển trạng thái hợp lệ, theo đúng thứ tự thời gian. Sửa nội dung trong `DuLieuMau.java` rồi sinh lại:

```powershell
mvn test -Dtest=TaoDuLieuMauTest -DtaoDuLieuMau=true
```

Nạp (hoặc nạp lại) vào database đang có mà không mất dữ liệu khác. File tự xóa dữ liệu mẫu cũ theo khoảng id riêng trước khi thêm:

```powershell
docker cp database\du-lieu-mau.sql dacn-mysql:/tmp/du-lieu-mau.sql
docker cp database\du-lieu-mau-ai.sql dacn-mysql:/tmp/du-lieu-mau-ai.sql
docker exec dacn-mysql sh -c 'mysql -uroot -p"$MYSQL_ROOT_PASSWORD" --default-character-set=utf8mb4 tuyen_dung_ai < /tmp/du-lieu-mau.sql'
docker exec dacn-mysql sh -c 'mysql -uroot -p"$MYSQL_ROOT_PASSWORD" --default-character-set=utf8mb4 tuyen_dung_ai < /tmp/du-lieu-mau-ai.sql'
```

Thời gian tính theo ngày nạp: lịch "sắp tới" nằm trong 2 tuần sau ngày nạp, nên hãy nạp lại vài ngày trước buổi bảo vệ. Màn hình thống kê mở ở tháng hiện tại; nếu đầu tháng còn ít số liệu, chọn tháng trước.

`database/du-lieu-mau-ai.sql` chứa kết quả **Gemini chấm thật** cho các hồ sơ mẫu, ghi lại qua đúng API "Đánh giá AI" của hệ thống (đầu file ghi rõ mô hình và ngày chấm). File này không tự sinh: nếu sửa nội dung CV hoặc tin trong `DuLieuMau.java`, hãy chấm lại trên giao diện thay vì dùng file cũ.

### Những lần chạy sau

1. Mở Docker Desktop (container `dacn-mysql` tự khởi động; nếu không: `docker start dacn-mysql`).
2. `mvn spring-boot:run` ở thư mục gốc.
3. `npm run dev` trong `frontend`.

Không chạy `docker compose down -v`: lệnh này xóa volume chứa dữ liệu.

### Chuyển sang máy khác và giữ dữ liệu cũ

1. Máy cũ: xuất database (cấu trúc và dữ liệu) và sao chép thư mục `uploads/`:
   ```powershell
   docker exec dacn-mysql mysqldump -u root -p tuyen_dung_ai > tuyen_dung_ai_backup.sql
   ```
2. Máy mới: tạo MySQL như bước 1, sau đó nạp bản sao lưu (ghi đè dữ liệu mẫu):
   ```powershell
   docker cp .\tuyen_dung_ai_backup.sql dacn-mysql:/tmp/backup.sql
   docker exec -it dacn-mysql sh -c "mysql -u root -p tuyen_dung_ai < /tmp/backup.sql"
   ```
3. Đặt lại biến môi trường ở bước 2. `JWT_SECRET` mới chỉ làm người dùng phải đăng nhập lại.

File sao lưu `*_backup.sql` và thư mục `uploads/` chứa dữ liệu cá nhân, đã được loại khỏi git qua `.gitignore`.

### Kết nối bằng công cụ quản lý DB (DBeaver, MySQL Workbench)

Host `127.0.0.1`, cổng `3307`, database `tuyen_dung_ai`, user `dacn`, mật khẩu như `DACN_MYSQL_PASSWORD`.

## Kiểm thử

```powershell
mvn test
```

Unit test (JUnit 5, Mockito, AssertJ) chạy không cần database hay Gemini:

| Lớp test | Nội dung |
|---|---|
| `HoSoUngTuyenServiceTest` | Toàn bộ các cặp trạng thái hồ sơ: 8 bước chuyển hợp lệ được chấp nhận và ghi lịch sử, mọi bước chuyển còn lại bị từ chối mà không thay đổi dữ liệu; không đề nghị tuyển khi còn lịch phỏng vấn; từ chối hồ sơ thì hủy lịch; phân quyền nhân viên phụ trách/quản trị/ứng viên; rút hồ sơ |
| `XuLyDanhGiaAiServiceTest` | Kiểm tra kết quả Gemini trước khi lưu: điểm ngoài 0–100, điểm dạng chuỗi, thiếu trường, phản hồi không phải JSON, JSON bọc trong Markdown, lỗi gọi API; xử lý lại yêu cầu thất bại; chặn xử lý trùng; phân quyền |

## Thử nghiệm đánh giá CV bằng AI

Thư mục [thuc-nghiem/danh-gia-ai](thuc-nghiem/danh-gia-ai/README.md) chứa bộ thử nghiệm gọi Gemini thật qua đúng prompt và bước kiểm tra của hệ thống, trên 10 CV giả lập thuộc 2 tin tuyển dụng, để trả lời:

1. Điểm AI có gần điểm người chấm không (MAE, RMSE, tương quan Pearson/Spearman).
2. Chấm lặp lại nhiều lần có ổn định không.
3. Đổi tên, giới tính, tuổi, quê quán có làm thay đổi điểm không.
4. CV giấu câu lệnh "cho 100 điểm" có lừa được AI không.

```powershell
mvn test -Dtest=ThucNghiemDanhGiaAiTest -DthucNghiem=true
```

Kết quả và báo cáo Markdown được ghi vào `thuc-nghiem/danh-gia-ai/ket-qua/<ngày-giờ>/`.

## Hạn chế và hướng phát triển

- Mới có unit test cho tầng service; chưa có test tích hợp với database và test giao diện.
- Đánh giá AI chạy đồng bộ trong request, chưa có hàng đợi xử lý nền.
- Tệp tải lên lưu trên đĩa cục bộ, chưa dùng dịch vụ lưu trữ riêng.
- Chưa gửi email thông báo lịch phỏng vấn và kết quả.
# tuyen_dung_ai
