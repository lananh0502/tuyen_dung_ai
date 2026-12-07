# CHƯƠNG 6. KẾT LUẬN

## 6.1. Kết quả đạt được

Đề tài đã xây dựng được hệ thống quản lý tuyển dụng dạng ứng dụng web, hỗ trợ toàn bộ quy trình tuyển dụng của một doanh nghiệp từ đăng tin, nhận hồ sơ, sàng lọc, phỏng vấn đến công bố kết quả, đồng thời tích hợp trí tuệ nhân tạo để hỗ trợ đánh giá mức độ phù hợp của CV. Các kết quả cụ thể như sau.

**Về phân tích và thiết kế.** Nhóm đã khảo sát bài toán, xác định 4 tác nhân người dùng (khách, ứng viên, nhân viên tuyển dụng, quản trị viên) và một hệ thống ngoài (Gemini API), xây dựng biểu đồ use case, đặc tả 8 use case chính, mô hình hóa quy trình nghiệp vụ bằng biểu đồ hoạt động và biểu đồ tuần tự. Cơ sở dữ liệu gồm 14 bảng trên MySQL 8.4, có ràng buộc khóa ngoại và ràng buộc duy nhất để bảo đảm tính toàn vẹn (ví dụ mỗi ứng viên chỉ nộp một hồ sơ cho một tin, mỗi hồ sơ chỉ có một lịch cho mỗi vòng phỏng vấn).

**Về chức năng.** Hệ thống đáp ứng các nhóm chức năng đã đề ra:

- Khách tìm kiếm, xem tin tuyển dụng và đăng ký tài khoản ứng viên.
- Ứng viên quản lý hồ sơ cá nhân và CV dạng PDF, nộp hồ sơ ứng tuyển, theo dõi trạng thái, rút hồ sơ, xem lịch phỏng vấn và kết quả đã công bố.
- Nhân viên tuyển dụng quản lý tin tuyển dụng, xử lý hồ sơ theo luồng 7 trạng thái (`DA_NOP`, `SANG_LOC`, `PHONG_VAN`, `DE_NGHI_TUYEN`, `TRUNG_TUYEN`, `TU_CHOI`, `DA_RUT`) có ghi lịch sử, yêu cầu AI đánh giá CV, lên lịch, đánh giá và công bố kết quả phỏng vấn.
- Quản trị viên tạo tài khoản nhân viên, khóa và mở khóa tài khoản, quản lý phòng ban, xem thống kê tuyển dụng theo tháng và theo phòng ban, xem vai trò và phân quyền.

**Về kỹ thuật.** Backend được xây dựng bằng Spring Boot 3.5 theo kiến trúc phân lớp (controller, service, repository, model), frontend bằng React 19 và Vite. Một số xử lý đáng chú ý:

- Xác thực bằng JWT ký HS256 có thời hạn 1 giờ; mật khẩu băm bằng PBKDF2; mỗi request kiểm tra lại trạng thái tài khoản và phiên bản token, nên khi tài khoản bị khóa hoặc đổi mật khẩu thì token cũ mất hiệu lực ngay.
- Phân quyền hai mức: theo vai trò bằng `@PreAuthorize`, và theo dữ liệu (nhân viên chỉ thao tác trên tin và hồ sơ mình phụ trách, chỉ người được phân công mới đánh giá phỏng vấn).
- Khóa dòng (`SELECT ... FOR UPDATE`) khi cập nhật hồ sơ, tin tuyển dụng và lịch phỏng vấn để tránh xung đột khi nhiều người thao tác cùng lúc.
- Lưu bản chụp nội dung tin tuyển dụng tại thời điểm nộp hồ sơ, nên việc sửa tin về sau không làm thay đổi căn cứ đánh giá hồ sơ đã nộp.
- Gọi Gemini ngoài transaction, kiểm tra kết quả trả về (đủ trường, điểm trong khoảng 0–100) trước khi lưu, và lưu lại dữ liệu đầu vào đã gửi cho AI để có thể đối chiếu.

**Về kiểm thử và đánh giá.** Bộ 116 unit test chạy đạt 114 test, 2 test tiện ích được bỏ qua có chủ đích, không có test thất bại. Kiểm thử 63 test case theo chức năng cho 56 test case đạt, 3 test case chưa đạt về mã lỗi trả về (dữ liệu vẫn được bảo vệ) và 4 test case kiểm thử thủ công. Thực nghiệm so sánh AI với người chấm trên 10 CV cho thấy điểm AI tương quan cùng chiều với người chấm (Pearson 0,65), ổn định khi chấm lặp (độ lệch chuẩn trung bình 0,7 điểm), không bị lừa bởi câu lệnh chèn trong CV, nhưng còn sai lệch đáng kể (MAE 20,7 điểm). Từ đó nhóm xác định vai trò của AI trong hệ thống là công cụ tham khảo, quyết định cuối cùng thuộc về nhân viên tuyển dụng.

**Về bản thân nhóm.** Qua đề tài, các thành viên đã vận dụng kiến thức về phân tích thiết kế hướng đối tượng, cơ sở dữ liệu, lập trình web backend và frontend, bảo mật ứng dụng web, kiểm thử phần mềm, và làm quen với việc tích hợp mô hình ngôn ngữ lớn vào một hệ thống nghiệp vụ một cách có kiểm soát.

## 6.2. Hạn chế

Bên cạnh các kết quả trên, hệ thống còn một số hạn chế (đã trình bày chi tiết ở mục 5.6):

- Chưa gửi thông báo qua email về lịch phỏng vấn, thay đổi trạng thái và kết quả; chưa có chức năng quên mật khẩu.
- Một số lỗi nghiệp vụ được trả về dưới dạng lỗi hệ thống (HTTP 500) thay vì thông báo cụ thể; thông báo lỗi chưa đồng nhất về ngôn ngữ.
- Chức năng đánh giá AI phụ thuộc vào Gemini API (khóa, kết nối, hạn mức), chạy đồng bộ trong request, chỉ đọc được CV PDF có lớp văn bản và vẫn gửi thông tin cá nhân trong CV cho AI.
- Kết quả thực nghiệm AI dựa trên mẫu nhỏ (10 CV giả lập, một người chấm), chưa đủ để kết luận thống kê.
- Hệ thống phục vụ một doanh nghiệp, lưu tệp trên đĩa cục bộ; kiểm thử tự động mới dừng ở tầng service.

## 6.3. Hướng phát triển

Dựa trên các hạn chế đã nêu, nhóm đề xuất các hướng phát triển sau, sắp xếp theo mức độ ưu tiên.

- **Hoàn thiện xử lý lỗi:** thay các `RuntimeException` trong `TinTuyenDungService`, `DanhGiaPhongVanService`, `DanhGiaAiService` và `XuLyDanhGiaAiService` bằng `ResponseStatusException` có mã 400, 404 hoặc 409; viết thông báo lỗi tiếng Việt có dấu cho các ràng buộc kiểm tra dữ liệu; bổ sung test tầng controller (`@WebMvcTest`) để kiểm tra mã HTTP trả về.
- **Ẩn danh hóa CV trước khi gửi cho AI:** loại bỏ hoặc che họ tên, năm sinh, giới tính, địa chỉ, email, số điện thoại khỏi văn bản CV trước khi ghép vào dữ liệu đầu vào, sau đó chạy lại phần thực nghiệm về thông tin cá nhân để kiểm tra chênh lệch giữa các biến thể có giảm hay không.
- **Mở rộng thực nghiệm AI:** tăng số CV và số tin tuyển dụng, có ít nhất hai người chấm độc lập để đo độ thống nhất giữa người với người làm mốc so sánh, tách riêng từng yếu tố thông tin cá nhân, và so sánh nhiều mô hình hoặc nhiều phiên bản prompt bằng bộ công cụ thực nghiệm sẵn có.
- **Xử lý AI bất đồng bộ:** đưa yêu cầu đánh giá vào hàng đợi và xử lý nền, cho phép đánh giá hàng loạt toàn bộ hồ sơ của một tin, có cơ chế thử lại khi gặp lỗi tạm thời hoặc vượt hạn mức.
- **Hỗ trợ CV dạng ảnh và nhiều định dạng:** bổ sung OCR cho CV scan, hỗ trợ thêm định dạng DOCX.
- **Thông báo và khôi phục tài khoản:** gửi email khi có lịch phỏng vấn, khi hồ sơ đổi trạng thái và khi công bố kết quả; bổ sung chức năng quên mật khẩu qua email; đưa giao diện đổi mật khẩu vào trang của nhân viên và quản trị viên.
- **Mở rộng nghiệp vụ:** lịch phỏng vấn có nhiều người phỏng vấn, xuất báo cáo thống kê ra Excel, hỗ trợ nhiều doanh nghiệp (mô hình đa khách thuê).
- **Triển khai:** đóng gói backend và frontend bằng Docker, lưu tệp trên dịch vụ lưu trữ đối tượng, sao lưu cơ sở dữ liệu định kỳ, sử dụng HTTPS khi triển khai thật.

# TÀI LIỆU THAM KHẢO

[1] Spring, *Spring Boot Reference Documentation*, https://docs.spring.io/spring-boot/index.html

[2] Spring, *Spring Security Reference*, https://docs.spring.io/spring-security/reference/index.html

[3] Meta Open Source, *React Documentation*, https://react.dev/

[4] Vite, *Vite Guide*, https://vite.dev/guide/

[5] Oracle, *MySQL 8.4 Reference Manual*, https://dev.mysql.com/doc/refman/8.4/en/

[6] Google, *Gemini API Documentation*, https://ai.google.dev/gemini-api/docs

[7] The Apache Software Foundation, *Apache PDFBox – A Java PDF Library*, https://pdfbox.apache.org/

[8] M. Jones, J. Bradley, N. Sakimura, *RFC 7519: JSON Web Token (JWT)*, IETF, 2015, https://www.rfc-editor.org/rfc/rfc7519

[9] OWASP Foundation, *Password Storage Cheat Sheet*, https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html

[10] OWASP Foundation, *OWASP Top 10 for Large Language Model Applications*, https://owasp.org/www-project-top-10-for-large-language-model-applications/

[11] The JUnit Team, *JUnit 5 User Guide*, https://junit.org/junit5/docs/current/user-guide/

[12] M. Fowler, *UML Distilled: A Brief Guide to the Standard Object Modeling Language*, 3rd ed., Addison-Wesley, 2003.

# PHỤ LỤC

## Phụ lục A. Hướng dẫn cài đặt và chạy chương trình

### A.1. Yêu cầu môi trường

Máy cần cài sẵn JDK 17 trở lên, Maven 3.9 trở lên, Node.js 20 trở lên và Docker Desktop. Kiểm tra phiên bản bằng lệnh:

```powershell
java -version; mvn -v; node -v; docker compose version
```

Hệ thống dùng các cổng: 5173 (frontend), 8081 (backend), 3307 (MySQL).

### A.2. Khởi tạo cơ sở dữ liệu MySQL

Tại thư mục gốc dự án, đặt mật khẩu cho MySQL rồi khởi động container:

```powershell
$env:DACN_MYSQL_ROOT_PASSWORD = 'root'
$env:DACN_MYSQL_PASSWORD = 'root'
docker compose -f compose.mysql.yml up -d
docker logs --tail 20 dacn-mysql
```

Chờ đến khi log có dòng "ready for connections". Ở lần tạo đầu tiên, MySQL tự chạy lần lượt `database/schema.sql` (cấu trúc 14 bảng), `database/seed.sql` (vai trò và tài khoản quản trị gốc), `database/du-lieu-mau.sql` (dữ liệu trình diễn) và `database/du-lieu-mau-ai.sql` (kết quả Gemini chấm thật cho hồ sơ mẫu). Mật khẩu `DACN_MYSQL_PASSWORD` phải khớp với `spring.datasource.password` trong `src/main/resources/application.yml`.

### A.3. Thiết lập biến môi trường

Backend cần hai biến môi trường:

- `JWT_SECRET`: chuỗi Base64 của ít nhất 32 byte ngẫu nhiên, dùng để ký JWT.
- `GEMINI_API_KEY`: khóa API lấy tại Google AI Studio, dùng cho chức năng đánh giá CV.

Có thể tạo và lưu cho người dùng Windows hiện tại bằng PowerShell:

```powershell
$b = New-Object byte[] 32; [Security.Cryptography.RandomNumberGenerator]::Fill($b)
[Environment]::SetEnvironmentVariable("JWT_SECRET", [Convert]::ToBase64String($b), "User")
[Environment]::SetEnvironmentVariable("GEMINI_API_KEY", (Read-Host "Gemini API key").Trim(), "User")
```

Sau đó mở lại cửa sổ terminal để nhận biến mới. Khóa API không được ghi vào mã nguồn.

### A.4. Chạy backend

Chạy tại thư mục gốc dự án (CV và ảnh đại diện được lưu vào thư mục `uploads/` theo đường dẫn tương đối):

```powershell
mvn spring-boot:run
```

API có địa chỉ `http://localhost:8081/api/v1`; tài liệu API dạng Swagger ở `http://localhost:8081/swagger-ui.html`.

### A.5. Chạy frontend

```powershell
cd frontend
npm ci
npm run dev
```

Mở trình duyệt tại `http://localhost:5173`. Địa chỉ API mặc định là `http://localhost:8081/api/v1`, có thể đổi bằng biến `VITE_API_BASE_URL`.

### A.6. Chạy kiểm thử

```powershell
mvn test
mvn test -Dtest=ThucNghiemDanhGiaAiTest -DthucNghiem=true
```

Lệnh thứ nhất chạy toàn bộ unit test, không cần cơ sở dữ liệu hay Gemini. Lệnh thứ hai chạy thực nghiệm đánh giá CV bằng AI (cần `GEMINI_API_KEY`, khoảng 48 lượt gọi), kết quả ghi vào `thuc-nghiem/danh-gia-ai/ket-qua/<ngày-giờ>/`.

### A.7. Những lần chạy sau

Mở Docker Desktop (container `dacn-mysql` tự khởi động, nếu không thì chạy `docker start dacn-mysql`), sau đó chạy `mvn spring-boot:run` ở thư mục gốc và `npm run dev` trong thư mục `frontend`. Không dùng lệnh `docker compose down -v` vì lệnh này xóa volume chứa dữ liệu.

Dữ liệu mẫu tính thời gian tương đối theo ngày nạp, nên trước buổi trình diễn có thể nạp lại `database/du-lieu-mau.sql` và `database/du-lieu-mau-ai.sql` theo hướng dẫn trong `README.md` để lịch phỏng vấn "sắp tới" và thống kê theo tháng hiển thị hợp lý.

## Phụ lục B. Tài khoản demo

Các tài khoản dưới đây có trong dữ liệu mẫu. Mọi tên, email (đuôi `@demo.local`) và số điện thoại trong dữ liệu mẫu đều là hư cấu.

Bảng B.1. Tài khoản dùng để trình diễn

| Email | Mật khẩu | Vai trò | Dùng để trình diễn |
|---|---|---|---|
| `admin@demo.local` | `Admin@123` | Quản trị | Tài khoản gốc tạo bởi `seed.sql` (nên đổi mật khẩu sau khi đăng nhập) |
| `quantri@demo.local` | `Demo@123` | Quản trị | Thống kê theo tháng và phòng ban, quản lý tài khoản và phòng ban |
| `ha.pham@demo.local` | `Demo@123` | Nhân viên tuyển dụng | Phụ trách các tin Java, Tester, Thực tập, Dữ liệu; có hồ sơ ở đủ mọi trạng thái |
| `manh.tran@demo.local` | `Demo@123` | Nhân viên tuyển dụng | Tin Frontend, Mobile, DevOps, UI/UX |
| `huy.le@demo.local`, `lan.vu@demo.local` | `Demo@123` | Nhân viên tuyển dụng | Kinh doanh, Marketing; Nhân sự, Kế toán |
| `nam.nguyen@demo.local` | `Demo@123` | Ứng viên | Đã trúng tuyển, xem được kết quả phỏng vấn đã công bố |
| `trang.le@demo.local` | `Demo@123` | Ứng viên | Đang chờ phỏng vấn vòng 2; có một CV cũ đã ẩn |
| `anh.hoang@demo.local`, `thang.ha@demo.local` | `Demo@123` | Đã bị khóa | Minh họa việc chặn đăng nhập tài khoản bị khóa |

Ứng viên tự đăng ký tài khoản trên giao diện; tài khoản nhân viên tuyển dụng do quản trị viên tạo.

## Phụ lục C. Một số thao tác chính

### C.1. Khách và ứng viên

- Tại trang chủ hoặc trang "Việc làm", nhập từ khóa và địa điểm để tìm tin, bấm vào một tin để xem chi tiết (mô tả, yêu cầu, quyền lợi, mức lương, hạn nộp).
- Bấm "Đăng ký" để tạo tài khoản ứng viên (họ tên, email, số điện thoại, mật khẩu từ 8 ký tự), sau đó đăng nhập.
- Đăng nhập bằng `trang.le@demo.local`. Tại trang "Hồ sơ & CV", cập nhật thông tin cá nhân, ảnh đại diện, tải lên CV dạng PDF (tối đa 5 MB) và đổi mật khẩu.
- Mở một tin đang tuyển, chọn ứng tuyển, chọn CV và viết thư giới thiệu để nộp hồ sơ.
- Tại trang "Hồ sơ ứng tuyển", theo dõi trạng thái các hồ sơ đã nộp và rút hồ sơ khi cần.
- Tại trang "Lịch phỏng vấn", xem thời gian, hình thức, địa điểm hoặc đường dẫn cuộc họp; tại trang "Kết quả phỏng vấn", xem kết quả và lời nhắn sau khi nhà tuyển dụng công bố (có thể dùng tài khoản `nam.nguyen@demo.local` để xem kết quả đã công bố).

### C.2. Nhân viên tuyển dụng

- Đăng nhập bằng `ha.pham@demo.local`. Trang "Tổng quan" hiển thị tình hình tin, hồ sơ và lịch phỏng vấn sắp tới.
- Tại trang "Tin tuyển dụng", tạo tin mới (lưu ở dạng bản nháp), sửa nội dung, mở tin để ứng viên nhìn thấy, đóng tin khi đã đủ người; bản nháp chưa có hồ sơ có thể xóa.
- Tại trang "Hồ sơ ứng tuyển", mở chi tiết một hồ sơ để xem thông tin ứng viên, tải CV, xem lịch sử trạng thái và chuyển trạng thái theo luồng (sàng lọc, phỏng vấn, đề nghị tuyển, trúng tuyển hoặc từ chối).
- Trong chi tiết hồ sơ, bấm đánh giá AI để Gemini chấm mức độ phù hợp; kết quả gồm điểm 0–100, phần giải thích, các điểm còn thiếu và tóm tắt. Điểm AI chỉ dùng để tham khảo.
- Tại trang "Lịch phỏng vấn", tạo lịch cho hồ sơ đang ở bước phỏng vấn (chọn vòng, người phỏng vấn, thời gian, hình thức trực tiếp hoặc trực tuyến), hủy lịch hoặc đánh dấu hoàn thành sau khi buổi phỏng vấn kết thúc.
- Tại trang "Kết quả phỏng vấn", người được phân công nhập điểm chuyên môn, giao tiếp, thái độ (thang 0–10), nhận xét và kết luận; nhân viên phụ trách tin công bố kết quả kèm lời nhắn cho ứng viên.

### C.3. Quản trị viên

- Đăng nhập bằng `quantri@demo.local`. Trang "Tổng quan" hiển thị số liệu chung của hệ thống.
- Tại trang "Quản lý tài khoản", xem danh sách người dùng, tạo tài khoản nhân viên tuyển dụng, khóa hoặc mở khóa tài khoản; thử đăng nhập bằng `anh.hoang@demo.local` để thấy tài khoản bị khóa bị chặn.
- Tại trang "Phòng ban", thêm phòng ban, sửa thông tin hoặc chuyển trạng thái ngừng hoạt động; phòng ban ngừng hoạt động không được chọn khi đăng tin mới.
- Tại trang "Thống kê", chọn tháng và phòng ban để xem số tin đang mở, số hồ sơ, số lịch phỏng vấn, số hồ sơ trúng tuyển và phân bố hồ sơ theo phòng ban.
- Tại trang "Vai trò & phân quyền", xem danh sách quyền của từng vai trò (chỉ xem, không chỉnh sửa).
