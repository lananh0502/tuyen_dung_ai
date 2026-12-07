# MỞ ĐẦU

Tuyển dụng là một trong những hoạt động quan trọng của công tác quản lý nhân sự trong doanh nghiệp. Trong quá trình này, doanh nghiệp phải quản lý nhiều loại thông tin như tin tuyển dụng, ứng viên, CV, hồ sơ ứng tuyển, trạng thái xử lý, lịch phỏng vấn và kết quả đánh giá. Khi các thông tin này được lưu rải rác ở bảng tính, thư điện tử hoặc giấy tờ, việc theo dõi, cập nhật và tra cứu trở nên khó khăn, dễ thất lạc và khó kiểm soát ai đã thay đổi điều gì.

Bên cạnh việc quản lý dữ liệu, nhân viên tuyển dụng còn phải đọc từng CV và đối chiếu với yêu cầu của vị trí đang tuyển. Công việc này tốn nhiều thời gian khi số lượng hồ sơ tăng lên, và kết quả sàng lọc phụ thuộc nhiều vào kinh nghiệm cũng như mức độ tập trung của người đọc. Các mô hình ngôn ngữ lớn (Large Language Model) hiện nay có khả năng đọc hiểu văn bản tiếng Việt khá tốt, do đó có thể được sử dụng để hỗ trợ bước đọc và đối chiếu CV, với điều kiện kết quả chỉ mang tính tham khảo và quyết định vẫn thuộc về con người.

Từ thực tế đó, nhóm lựa chọn thực hiện đề tài **"Xây dựng hệ thống quản lý tuyển dụng và hỗ trợ đánh giá ứng viên bằng trí tuệ nhân tạo"**. Hệ thống được xây dựng dưới dạng ứng dụng web, phục vụ hoạt động tuyển dụng của một doanh nghiệp, bao phủ toàn bộ quy trình từ đăng tin, nhận hồ sơ, sàng lọc, lên lịch phỏng vấn, đánh giá phỏng vấn cho đến công bố kết quả cho ứng viên. Ứng viên có khu vực riêng để đăng ký tài khoản, quản lý hồ sơ cá nhân và CV, nộp hồ sơ, theo dõi trạng thái, xem lịch và kết quả phỏng vấn.

Ngoài các chức năng quản lý, hệ thống tích hợp mô hình Gemini của Google để đọc nội dung CV dạng PDF và chấm mức độ phù hợp của CV với nội dung tin tuyển dụng trên thang điểm 0 đến 100, kèm theo phần giải thích các điểm phù hợp và các điểm còn thiếu. Kết quả này chỉ được hiển thị cho nhân viên tuyển dụng như một thông tin tham khảo; hệ thống không tự động chuyển trạng thái hay loại hồ sơ dựa trên điểm AI. Để đánh giá mức độ tin cậy của chức năng này, nhóm đã thực hiện một thử nghiệm so sánh điểm do AI chấm với điểm do người chấm trên cùng một tập CV.

Hệ thống sử dụng Spring Boot cho phần máy chủ (backend), React cho phần giao diện (frontend) và hệ quản trị cơ sở dữ liệu MySQL chạy trong Docker. Báo cáo được tổ chức thành sáu chương:

- **Chương 1. Giới thiệu đề tài:** trình bày lý do chọn đề tài, mục tiêu, phạm vi, đối tượng sử dụng và công nghệ sử dụng.
- **Chương 2. Khảo sát và phân tích:** mô tả bài toán, quy trình nghiệp vụ tuyển dụng, yêu cầu chức năng và phi chức năng, tác nhân, biểu đồ use case và đặc tả các use case chính.
- **Chương 3. Thiết kế hệ thống:** trình bày kiến trúc tổng thể, biểu đồ hoạt động, biểu đồ tuần tự, thiết kế cơ sở dữ liệu và thiết kế giao diện.
- **Chương 4. Xây dựng hệ thống:** trình bày môi trường phát triển, các chức năng đã xây dựng, giao diện chính và một số xử lý quan trọng.
- **Chương 5. Kiểm thử và đánh giá:** trình bày các ca kiểm thử, kết quả kiểm thử đơn vị và thử nghiệm so sánh kết quả đánh giá CV của AI với người chấm.
- **Chương 6. Kết luận:** tổng kết kết quả đạt được, hạn chế và hướng phát triển.

# CHƯƠNG 1. GIỚI THIỆU ĐỀ TÀI

## 1.1. Lý do chọn đề tài

Trong quá trình tuyển dụng, doanh nghiệp cần quản lý đồng thời nhiều thông tin liên quan với nhau: một tin tuyển dụng thuộc một phòng ban và do một nhân viên tuyển dụng phụ trách; một ứng viên có thể nộp hồ sơ vào nhiều tin khác nhau; mỗi hồ sơ trải qua nhiều bước xử lý, có thể có nhiều vòng phỏng vấn, mỗi vòng lại có người phỏng vấn và kết quả đánh giá riêng. Nếu các thông tin này được quản lý ở nhiều nơi khác nhau thì việc theo dõi tiến độ, tra cứu lịch sử và tổng hợp số liệu sẽ gặp khó khăn. Đặc biệt, khi nội dung tin tuyển dụng thay đổi sau khi ứng viên đã nộp hồ sơ, người tuyển dụng khó biết ứng viên đã nộp vào phiên bản yêu cầu nào.

Một khó khăn khác là việc sàng lọc CV. Nhân viên tuyển dụng phải đọc từng CV và đối chiếu với mô tả công việc, yêu cầu của vị trí. Khi số lượng hồ sơ lớn, công việc này tốn nhiều thời gian và dễ bỏ sót. Các mô hình ngôn ngữ lớn như Gemini có thể đọc văn bản CV và nội dung tin tuyển dụng, sau đó đưa ra nhận xét có cấu trúc, giúp người tuyển dụng nắm nhanh những điểm phù hợp và những điểm còn thiếu của ứng viên. Tuy nhiên, kết quả của AI có thể sai lệch, vì vậy cần được dùng như một công cụ hỗ trợ và cần được kiểm chứng bằng số liệu thực tế.

Về phía ứng viên, việc nộp hồ sơ qua thư điện tử khiến ứng viên không biết hồ sơ của mình đang ở bước nào, lịch phỏng vấn được gửi rời rạc và kết quả có thể không được thông báo rõ ràng. Một cổng thông tin cho ứng viên giúp quá trình ứng tuyển minh bạch hơn.

Từ những vấn đề trên, nhóm lựa chọn đề tài "Xây dựng hệ thống quản lý tuyển dụng và hỗ trợ đánh giá ứng viên bằng trí tuệ nhân tạo". Hệ thống tập trung các nghiệp vụ tuyển dụng trên cùng một nền tảng, từ quản lý tin tuyển dụng, hồ sơ ứng tuyển đến phỏng vấn và đánh giá, đồng thời ứng dụng AI vào bước sàng lọc CV. Đề tài cũng giúp nhóm vận dụng các kiến thức đã học về phân tích yêu cầu, thiết kế hệ thống, thiết kế cơ sở dữ liệu, lập trình backend, frontend, bảo mật ứng dụng web và kiểm thử phần mềm vào một sản phẩm hoàn chỉnh.

## 1.2. Mục tiêu

Mục tiêu tổng quát của đề tài là xây dựng một ứng dụng web hỗ trợ quản lý quy trình tuyển dụng của một doanh nghiệp, giúp tập trung dữ liệu, theo dõi các bước xử lý hồ sơ và hỗ trợ nhân viên tuyển dụng sàng lọc CV bằng trí tuệ nhân tạo.

Cụ thể, hệ thống hướng tới các mục tiêu sau:

- Cho phép khách truy cập tìm kiếm, xem tin tuyển dụng đang mở và đăng ký tài khoản ứng viên.
- Cho phép ứng viên quản lý hồ sơ cá nhân, tải lên CV dạng PDF, nộp hồ sơ vào tin tuyển dụng, theo dõi trạng thái và rút hồ sơ, xem lịch phỏng vấn và kết quả phỏng vấn đã được công bố.
- Cho phép nhân viên tuyển dụng đăng, sửa, mở và đóng tin tuyển dụng; xem và xử lý hồ sơ ứng tuyển theo một quy trình trạng thái rõ ràng; lưu lại lịch sử mỗi lần thay đổi trạng thái kèm người thực hiện và lý do.
- Hỗ trợ tạo lịch phỏng vấn theo vòng, phân công người phỏng vấn, kiểm tra trùng lịch, ghi nhận đánh giá sau phỏng vấn và công bố kết quả cho ứng viên.
- Cho phép quản trị viên tạo tài khoản nhân viên tuyển dụng, khóa và mở khóa tài khoản, quản lý phòng ban, xem thống kê tuyển dụng và xem bảng vai trò, phân quyền của hệ thống.
- Tích hợp Gemini để đọc nội dung CV và đối chiếu với nội dung tin tuyển dụng, trả về điểm phù hợp từ 0 đến 100 cùng phần giải thích; lưu lại toàn bộ dữ liệu đầu vào và kết quả của mỗi lần đánh giá để có thể xem lại.
- Bảo đảm AI chỉ đóng vai trò hỗ trợ: kết quả AI không tự động thay đổi trạng thái hồ sơ, và lỗi khi gọi Gemini không làm ảnh hưởng đến các chức năng khác.
- Đánh giá độ tin cậy của chức năng chấm CV bằng AI thông qua thử nghiệm so sánh với điểm của người chấm.

## 1.3. Phạm vi

Hệ thống được xây dựng để phục vụ hoạt động tuyển dụng của **một doanh nghiệp**, không thiết kế theo mô hình nhiều doanh nghiệp dùng chung (multi-tenant). Trong giao diện, doanh nghiệp được trình bày dưới tên thương hiệu "AT Careers". Các phòng ban của doanh nghiệp do quản trị viên quản lý, và mỗi tin tuyển dụng gắn với một phòng ban.

Phạm vi chức năng của hệ thống gồm:

- Cổng thông tin công khai: danh sách tin tuyển dụng đang mở, tìm kiếm theo từ khóa và địa điểm, xem chi tiết tin, đăng ký tài khoản ứng viên và đăng nhập.
- Khu vực ứng viên: trang tổng quan, hồ sơ cá nhân (thông tin liên hệ, tiêu đề hồ sơ, giới thiệu, học vấn, kinh nghiệm, kỹ năng, ngày sinh, ảnh đại diện), quản lý CV dạng PDF, nộp và rút hồ sơ ứng tuyển, xem lịch phỏng vấn, xem kết quả phỏng vấn, đổi mật khẩu.
- Khu vực nhân viên tuyển dụng: trang tổng quan, quản lý tin tuyển dụng, xử lý hồ sơ ứng tuyển, đánh giá CV bằng AI, quản lý lịch phỏng vấn, đánh giá và công bố kết quả phỏng vấn.
- Khu vực quản trị: trang tổng quan, quản lý tài khoản, quản lý phòng ban, thống kê tuyển dụng theo tháng và phòng ban, xem vai trò và phân quyền.
- Tích hợp Gemini API để đánh giá mức độ phù hợp giữa CV và tin tuyển dụng.

Một số giới hạn của phạm vi hiện tại:

- Tin tuyển dụng được mô tả bằng văn bản (mô tả công việc, yêu cầu ứng viên, quyền lợi) cùng các thông tin địa điểm, hình thức làm việc, mức lương, số lượng tuyển và hạn nộp. Hệ thống không quản lý danh mục kỹ năng có cấu trúc hay số năm kinh nghiệm tối thiểu; AI đối chiếu trực tiếp trên nội dung văn bản của tin.
- Hệ thống chỉ nhận CV dạng PDF có lớp văn bản, dung lượng tối đa 5 MB. CV dạng ảnh quét không trích xuất được nội dung thì không thể đánh giá bằng AI.
- Hệ thống chưa gửi thông báo qua thư điện tử hoặc tin nhắn; ứng viên theo dõi trạng thái, lịch phỏng vấn và kết quả bằng cách đăng nhập vào hệ thống.
- Hệ thống chưa hỗ trợ chức năng quên mật khẩu; tài khoản nhân viên tuyển dụng do quản trị viên tạo.
- Bộ vai trò của hệ thống là cố định (Ứng viên, Nhân viên tuyển dụng, Quản trị); quản trị viên chỉ xem được bảng phân quyền, không tạo mới hoặc gán lại vai trò.
- AI chỉ hỗ trợ phân tích và cung cấp thông tin tham khảo, không tự động quyết định tuyển hay loại ứng viên.

## 1.4. Đối tượng sử dụng

Hệ thống có bốn nhóm người sử dụng, trong đó ba nhóm có tài khoản và được phân biệt bằng vai trò lưu trong cơ sở dữ liệu (`UNG_VIEN`, `NHAN_VIEN_TUYEN_DUNG`, `QUAN_TRI`):

- **Khách (người chưa đăng nhập):** người truy cập cổng tuyển dụng để tìm hiểu các vị trí đang tuyển. Khách có thể xem danh sách và chi tiết tin tuyển dụng đang mở, tìm kiếm theo từ khóa và địa điểm, đăng ký tài khoản ứng viên và đăng nhập.
- **Ứng viên:** người tự đăng ký tài khoản để ứng tuyển. Ứng viên cập nhật hồ sơ cá nhân, tải lên và quản lý CV, nộp hồ sơ vào các tin đang mở, theo dõi trạng thái và rút hồ sơ khi còn được phép, xem lịch phỏng vấn và kết quả phỏng vấn đã được công bố. Ứng viên chỉ truy cập được dữ liệu của chính mình; ứng viên không xem được điểm chấm phỏng vấn, nhận xét nội bộ hay kết quả đánh giá AI.
- **Nhân viên tuyển dụng (HR):** người trực tiếp thực hiện nghiệp vụ tuyển dụng. Nhân viên tuyển dụng đăng và quản lý tin tuyển dụng, xử lý hồ sơ nộp vào các tin do mình phụ trách, yêu cầu AI đánh giá CV, tạo và quản lý lịch phỏng vấn, chấm điểm phỏng vấn khi được phân công và công bố kết quả cho ứng viên. Tài khoản nhân viên tuyển dụng do quản trị viên tạo.
- **Quản trị viên:** người quản lý chung của hệ thống. Quản trị viên tạo tài khoản nhân viên tuyển dụng, khóa và mở khóa tài khoản, quản lý danh mục phòng ban, xem thống kê tuyển dụng toàn hệ thống và xem bảng vai trò, phân quyền. Quản trị viên không trực tiếp đăng tin hay xử lý hồ sơ trên giao diện quản trị.

Ngoài các nhóm người dùng trên, hệ thống còn tương tác với một hệ thống bên ngoài là **Gemini API** của Google, được gọi mỗi khi nhân viên tuyển dụng yêu cầu đánh giá CV bằng AI.

## 1.5. Công nghệ dự kiến

Hệ thống được xây dựng theo mô hình ứng dụng web tách biệt giữa frontend và backend. Frontend là ứng dụng một trang (Single Page Application) viết bằng React, giao tiếp với backend qua giao diện lập trình REST (REST API) theo định dạng JSON. Backend viết bằng Java trên nền Spring Boot, lưu dữ liệu vào MySQL và gọi Gemini API qua giao thức HTTPS. Các công nghệ chính và phiên bản được khai báo trong tệp cấu hình của dự án (`pom.xml`, `frontend/package.json`, `compose.mysql.yml`) được tổng hợp trong Bảng 1.1.

Bảng 1.1. Các công nghệ sử dụng trong hệ thống

| Công nghệ | Vai trò trong hệ thống | Phiên bản |
|---|---|---|
| Java | Ngôn ngữ lập trình backend | 17 |
| Spring Boot | Nền tảng xây dựng backend, cấu hình tự động, máy chủ nhúng | 3.5.6 |
| Spring Web (Spring MVC) | Xây dựng REST API (lớp `controller`) | theo Spring Boot 3.5.6 |
| Spring Data JPA (Hibernate) | Ánh xạ đối tượng - quan hệ, truy vấn cơ sở dữ liệu (lớp `repository`) | theo Spring Boot 3.5.6 |
| Spring Security, OAuth2 Resource Server | Xác thực bằng JWT, phân quyền theo vai trò, băm mật khẩu PBKDF2 | theo Spring Boot 3.5.6 |
| Jakarta Bean Validation | Kiểm tra dữ liệu đầu vào của các yêu cầu | theo Spring Boot 3.5.6 |
| Apache PDFBox | Đọc và trích xuất văn bản từ CV dạng PDF | 3.0.8 |
| springdoc-openapi | Sinh tài liệu API và giao diện Swagger UI | 2.8.9 |
| MySQL | Hệ quản trị cơ sở dữ liệu quan hệ | 8.4 (ảnh Docker `mysql:8.4`) |
| Docker Compose | Khởi tạo và chạy MySQL cùng các tệp lược đồ, dữ liệu mẫu | theo Docker cài đặt |
| React | Thư viện xây dựng giao diện người dùng | 19.2.8 trở lên (`^19.2.8`) |
| React Router | Điều hướng giữa các trang, bảo vệ trang theo vai trò | 7.18.4 trở lên (`^7.18.4`) |
| Vite | Công cụ chạy và đóng gói frontend | 8.3.0 trở lên (`^8.3.0`) |
| lucide-react | Bộ biểu tượng cho giao diện | 1.51.0 trở lên (`^1.51.0`) |
| ESLint | Kiểm tra chất lượng mã nguồn frontend | 10.10.0 trở lên (`^10.10.0`) |
| Google Gemini API | Mô hình ngôn ngữ đánh giá mức độ phù hợp của CV | mô hình `gemini-3.1-flash-lite` |
| JUnit 5, Spring Boot Test | Kiểm thử đơn vị các lớp nghiệp vụ | theo Spring Boot 3.5.6 |

Một số lý do lựa chọn công nghệ:

- **Spring Boot** là nền tảng phổ biến cho ứng dụng Java doanh nghiệp, hỗ trợ sẵn quản lý giao dịch (transaction), bảo mật và truy cập dữ liệu. Backend được chia thành các lớp `controller` (nhận yêu cầu REST), `service` (xử lý nghiệp vụ và giao dịch), `repository` (truy cập dữ liệu), `model` (thực thể) và `dto` (dữ liệu vào ra), giúp mã nguồn rõ ràng và dễ kiểm thử.
- **Spring Security với JWT** cho phép xác thực không trạng thái (stateless): sau khi đăng nhập, máy chủ cấp một JSON Web Token ký bằng thuật toán HS256, có hiệu lực 3600 giây (1 giờ). Mật khẩu được băm bằng thuật toán PBKDF2 thông qua `Pbkdf2PasswordEncoder`, không lưu ở dạng văn bản thuần.
- **MySQL** đáp ứng tốt yêu cầu dữ liệu có quan hệ chặt chẽ giữa tin tuyển dụng, hồ sơ, lịch phỏng vấn và đánh giá; hỗ trợ khóa ngoại, ràng buộc kiểm tra (CHECK), kiểu dữ liệu JSON và khóa dòng (row lock) trong giao dịch. Việc chạy MySQL bằng Docker giúp các thành viên trong nhóm có cùng môi trường cơ sở dữ liệu, lược đồ và dữ liệu mẫu được nạp tự động khi khởi tạo.
- **React và Vite** giúp xây dựng giao diện theo thành phần (component), tải trang nhanh trong quá trình phát triển. Giao diện gọi API bằng Fetch API của trình duyệt thông qua một mô-đun dùng chung, tự gắn token vào tiêu đề `Authorization` của mỗi yêu cầu.
- **Apache PDFBox** là thư viện mã nguồn mở để đọc tệp PDF trong Java, được dùng để trích xuất văn bản CV ngay khi ứng viên tải lên; văn bản này được lưu lại và dùng làm đầu vào cho AI.
- **Gemini API** được gọi trực tiếp qua REST bằng `HttpClient` của Java, không cần thư viện bổ sung. Mô hình `gemini-3.1-flash-lite` có chi phí thấp và thời gian phản hồi nhanh, phù hợp với nhu cầu đánh giá từng CV theo yêu cầu của nhân viên tuyển dụng.
