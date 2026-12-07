# CHƯƠNG 2. KHẢO SÁT VÀ PHÂN TÍCH

## 2.1. Mô tả bài toán

Hệ thống phục vụ hoạt động tuyển dụng của một doanh nghiệp có nhiều phòng ban. Khi một phòng ban có nhu cầu nhân sự, nhân viên tuyển dụng tạo tin tuyển dụng cho phòng ban đó. Tin tuyển dụng gồm tiêu đề, phòng ban, địa điểm làm việc, hình thức làm việc (toàn thời gian, bán thời gian, thực tập, hợp đồng), mức lương tối thiểu và tối đa (không bắt buộc), đơn vị tiền tệ, số lượng cần tuyển, hạn nộp hồ sơ và ba phần nội dung dạng văn bản: mô tả công việc, yêu cầu ứng viên và quyền lợi. Tin mới tạo ở trạng thái bản nháp; chỉ khi nhân viên tuyển dụng mở tin thì tin mới xuất hiện trên cổng tuyển dụng công khai.

Người tìm việc truy cập cổng tuyển dụng, tìm kiếm tin theo từ khóa và địa điểm, xem chi tiết từng tin mà không cần đăng nhập. Để nộp hồ sơ, người tìm việc phải đăng ký tài khoản ứng viên bằng họ tên, email, số điện thoại và mật khẩu. Sau khi đăng nhập, ứng viên cập nhật hồ sơ cá nhân và tải lên một hoặc nhiều CV dạng PDF. Mỗi lần nộp hồ sơ, ứng viên chọn một tin tuyển dụng đang mở, chọn một CV và có thể viết thư giới thiệu. Một ứng viên có thể nộp vào nhiều tin khác nhau, nhưng chỉ được nộp một lần vào mỗi tin.

Vì một ứng viên có thể ứng tuyển nhiều vị trí, hệ thống tách riêng **hồ sơ ứng viên** (thông tin cá nhân của người dùng, mỗi tài khoản ứng viên có đúng một hồ sơ) và **hồ sơ ứng tuyển** (một lần nộp vào một tin cụ thể, gắn với CV được chọn). Khi hồ sơ ứng tuyển được tạo, hệ thống lưu lại một **bản chụp** (snapshot) nội dung tin tuyển dụng tại thời điểm nộp. Nhờ đó, nếu nhân viên tuyển dụng sửa nội dung tin sau này, hồ sơ đã nộp vẫn giữ nguyên yêu cầu mà ứng viên đã đọc khi nộp, và việc đánh giá CV bằng AI cũng dựa trên đúng phiên bản yêu cầu đó.

Nhân viên tuyển dụng phụ trách tin nào thì xử lý các hồ sơ nộp vào tin đó. Hồ sơ đi qua các bước sàng lọc, phỏng vấn, đề nghị tuyển và trúng tuyển, hoặc bị từ chối ở một bước trung gian. Mỗi lần chuyển trạng thái, hệ thống ghi lại trạng thái cũ, trạng thái mới, người thực hiện, lý do và thời điểm. Trong bước sàng lọc, nhân viên tuyển dụng có thể tải CV đã nộp về để đọc và yêu cầu AI đánh giá mức độ phù hợp của CV với tin tuyển dụng. AI trả về điểm phù hợp từ 0 đến 100, phần giải thích các điểm phù hợp và các điểm còn thiếu; kết quả chỉ để tham khảo.

Khi hồ sơ đến bước phỏng vấn, nhân viên tuyển dụng tạo lịch phỏng vấn theo từng vòng, chọn người phỏng vấn trong số nhân viên tuyển dụng hoặc quản trị viên đang hoạt động, chọn hình thức trực tuyến (kèm đường dẫn cuộc họp) hoặc trực tiếp (kèm địa điểm). Hệ thống kiểm tra để ứng viên và người phỏng vấn không bị trùng lịch. Sau buổi phỏng vấn, người được phân công đánh dấu lịch hoàn thành và nhập đánh giá gồm điểm chuyên môn, giao tiếp, thái độ (thang 0 đến 10), nhận xét và kết luận. Nhân viên phụ trách tin sau đó công bố kết quả cho ứng viên kèm một lời nhắn. Ứng viên chỉ nhìn thấy kết luận và lời nhắn đã được công bố, không thấy điểm số và nhận xét nội bộ.

Quản trị viên quản lý danh mục phòng ban, tạo tài khoản cho nhân viên tuyển dụng, khóa hoặc mở khóa tài khoản khi cần, theo dõi thống kê tuyển dụng theo tháng và theo phòng ban, đồng thời xem bảng mô tả quyền hạn của từng vai trò trong hệ thống.

## 2.2. Quy trình nghiệp vụ

### 2.2.1. Quy trình tuyển dụng tổng quát

Quy trình tuyển dụng được hệ thống hỗ trợ gồm các bước sau:

- **Bước 1. Chuẩn bị tin tuyển dụng.** Nhân viên tuyển dụng tạo tin ở trạng thái bản nháp, kiểm tra nội dung rồi mở tin. Hệ thống chỉ cho mở tin khi phòng ban của tin đang hoạt động và hạn nộp hồ sơ còn ở tương lai.
- **Bước 2. Tiếp nhận hồ sơ.** Ứng viên tìm tin, chọn CV và nộp hồ sơ. Hồ sơ mới có trạng thái *Đã nộp* và được lưu kèm bản chụp nội dung tin.
- **Bước 3. Sàng lọc.** Nhân viên tuyển dụng xem thông tin ứng viên, thư giới thiệu, tải CV đã nộp và có thể yêu cầu AI đánh giá CV. Nếu hồ sơ phù hợp, nhân viên chuyển sang *Sàng lọc* rồi *Phỏng vấn*; nếu không phù hợp, chuyển sang *Từ chối* kèm lý do.
- **Bước 4. Phỏng vấn.** Với hồ sơ ở trạng thái *Phỏng vấn*, nhân viên tuyển dụng tạo một hoặc nhiều lịch phỏng vấn theo vòng. Ứng viên xem lịch trong khu vực của mình. Sau buổi phỏng vấn, người phỏng vấn được phân công đánh dấu lịch hoàn thành và nhập đánh giá.
- **Bước 5. Công bố kết quả phỏng vấn.** Nhân viên phụ trách tin xem đánh giá, nhập lời nhắn và công bố kết quả. Việc công bố không tự động thay đổi trạng thái hồ sơ.
- **Bước 6. Ra quyết định.** Nhân viên tuyển dụng chuyển hồ sơ sang *Đề nghị tuyển* (khi hồ sơ không còn lịch phỏng vấn nào đang chờ), sau đó sang *Trúng tuyển*; hoặc chuyển sang *Từ chối*. Khi hồ sơ bị từ chối, các lịch phỏng vấn chưa diễn ra của hồ sơ tự động bị hủy.
- **Bước 7. Kết thúc tin.** Khi đã đủ người hoặc hết nhu cầu, nhân viên tuyển dụng đóng tin; tin không còn hiển thị công khai và không nhận thêm hồ sơ. Tin đã có hồ sơ không bị xóa để giữ lại lịch sử tuyển dụng.

Trong suốt quá trình, trước khi hồ sơ đi đến trạng thái kết thúc, ứng viên có thể chủ động rút hồ sơ. Khi rút, hồ sơ chuyển sang *Đã rút* và các lịch phỏng vấn chưa diễn ra cũng tự động bị hủy. Luồng trạng thái của hồ sơ ứng tuyển được thể hiện trong Hình 2.1.

![Hình 2.1. Quy trình tuyển dụng và luồng trạng thái hồ sơ ứng tuyển](so-do/quy-trinh-tuyen-dung.png)

### 2.2.2. Trạng thái hồ sơ ứng tuyển

Hồ sơ ứng tuyển có bảy trạng thái, được lưu trong cột `trang_thai` của bảng `ho_so_ung_tuyen`. Quy tắc chuyển trạng thái được cài đặt trong phương thức `duocChuyenTrangThai` của lớp `HoSoUngTuyenService`; giao diện của nhân viên tuyển dụng chỉ hiển thị các trạng thái đích hợp lệ theo đúng quy tắc này. Ý nghĩa của từng trạng thái được trình bày trong Bảng 2.1.

Bảng 2.1. Các trạng thái của hồ sơ ứng tuyển

| Mã trạng thái | Tên hiển thị | Ý nghĩa | Người chuyển đến trạng thái | Có thể chuyển tiếp sang |
|---|---|---|---|---|
| `DA_NOP` | Đã nộp | Hồ sơ vừa được ứng viên nộp, chưa được xử lý | Hệ thống, khi ứng viên nộp hồ sơ | Sàng lọc, Từ chối, Đã rút |
| `SANG_LOC` | Sàng lọc | Hồ sơ đang được xem xét CV và thông tin | Nhân viên tuyển dụng | Phỏng vấn, Từ chối, Đã rút |
| `PHONG_VAN` | Phỏng vấn | Hồ sơ được mời phỏng vấn; chỉ ở trạng thái này mới tạo được lịch phỏng vấn | Nhân viên tuyển dụng | Đề nghị tuyển, Từ chối, Đã rút |
| `DE_NGHI_TUYEN` | Đề nghị tuyển | Ứng viên được đề xuất tuyển sau phỏng vấn | Nhân viên tuyển dụng, khi hồ sơ không còn lịch ở trạng thái Đã lên lịch | Trúng tuyển, Từ chối, Đã rút |
| `TRUNG_TUYEN` | Trúng tuyển | Ứng viên được tuyển; trạng thái kết thúc | Nhân viên tuyển dụng | Không |
| `TU_CHOI` | Từ chối | Hồ sơ không được chọn; trạng thái kết thúc | Nhân viên tuyển dụng | Không |
| `DA_RUT` | Đã rút | Ứng viên chủ động rút hồ sơ; trạng thái kết thúc | Ứng viên | Không |

Các quy tắc bổ sung khi chuyển trạng thái:

- Không được chuyển sang chính trạng thái hiện tại và không được bỏ qua bước (ví dụ không chuyển thẳng từ *Đã nộp* sang *Phỏng vấn*).
- Chuyển sang *Từ chối* hoặc ứng viên rút hồ sơ thì mọi lịch phỏng vấn ở trạng thái *Đã lên lịch* của hồ sơ được chuyển sang *Đã hủy*.
- Chuyển sang *Đề nghị tuyển* chỉ được phép khi hồ sơ không còn lịch phỏng vấn nào ở trạng thái *Đã lên lịch*; nhân viên phải hoàn thành hoặc hủy các lịch đó trước.
- Mỗi lần chuyển trạng thái (kể cả khi ứng viên rút hồ sơ) đều tạo một bản ghi trong bảng `lich_su_trang_thai`. Thời điểm nộp ban đầu được lưu ở cột `ngay_nop` của hồ sơ.
- Về phía máy chủ, ứng viên được rút hồ sơ ở các trạng thái *Đã nộp*, *Sàng lọc*, *Phỏng vấn* và *Đề nghị tuyển*. Giao diện hiện tại chỉ hiển thị nút "Rút hồ sơ" khi hồ sơ ở trạng thái *Đã nộp* hoặc *Sàng lọc*.
- Hồ sơ đã rút vẫn chiếm chỗ của cặp (tin tuyển dụng, ứng viên), nên ứng viên không thể nộp lại vào cùng tin đó.

### 2.2.3. Trạng thái của các đối tượng liên quan

Ngoài hồ sơ ứng tuyển, ba đối tượng khác trong quy trình cũng có vòng đời riêng, được tóm tắt trong Bảng 2.2.

Bảng 2.2. Trạng thái của tin tuyển dụng, lịch phỏng vấn và đánh giá AI

| Đối tượng | Trạng thái | Ý nghĩa và cách chuyển |
|---|---|---|
| Tin tuyển dụng | Bản nháp (`BAN_NHAP`) | Trạng thái khi mới tạo; chưa hiển thị công khai; được sửa và được xóa nếu chưa có hồ sơ |
| Tin tuyển dụng | Đang mở (`DANG_MO`) | Hiển thị công khai và nhận hồ sơ khi chưa hết hạn nộp; chuyển từ Bản nháp hoặc Đã đóng bằng thao tác "Mở tin" |
| Tin tuyển dụng | Đã đóng (`DA_DONG`) | Không hiển thị công khai, không sửa được; có thể mở lại nếu hạn nộp còn ở tương lai |
| Lịch phỏng vấn | Đã lên lịch (`DA_LEN_LICH`) | Trạng thái khi mới tạo |
| Lịch phỏng vấn | Hoàn thành (`HOAN_THANH`) | Người phỏng vấn được phân công đánh dấu sau thời điểm kết thúc buổi phỏng vấn |
| Lịch phỏng vấn | Đã hủy (`DA_HUY`) | Người tạo lịch hủy, hoặc hệ thống tự hủy khi hồ sơ bị từ chối hay bị rút |
| Đánh giá AI | Chờ xử lý (`CHO_XU_LY`) | Yêu cầu đánh giá vừa được tạo, đã lưu bản chụp dữ liệu đầu vào |
| Đánh giá AI | Đang xử lý (`DANG_XU_LY`) | Hệ thống đang gọi Gemini |
| Đánh giá AI | Hoàn thành (`HOAN_THANH`) | Gemini trả về kết quả hợp lệ, điểm và nhận xét đã được lưu |
| Đánh giá AI | Thất bại (`THAT_BAI`) | Gọi Gemini lỗi hoặc kết quả không hợp lệ; lưu thông báo lỗi và có thể xử lý lại |

## 2.3. Yêu cầu chức năng

Yêu cầu chức năng được xác định theo từng nhóm người dùng. Mỗi chức năng được gán một mã CNxx để tham chiếu trong các chương sau.

### 2.3.1. Chức năng của khách và chức năng chung

Bảng 2.3. Chức năng của khách và chức năng chung

| Mã | Chức năng | Mô tả |
|---|---|---|
| CN01 | Xem danh sách tin tuyển dụng | Hiển thị các tin đang mở và chưa hết hạn nộp, sắp xếp theo ngày đăng mới nhất, có phân trang |
| CN02 | Tìm kiếm tin tuyển dụng | Tìm theo từ khóa (trong tiêu đề và mô tả công việc) và theo địa điểm; từ khóa và địa điểm tối đa 200 ký tự |
| CN03 | Xem chi tiết tin tuyển dụng | Hiển thị phòng ban, địa điểm, hình thức làm việc, mức lương, số lượng tuyển, hạn nộp, mô tả, yêu cầu và quyền lợi |
| CN04 | Đăng ký tài khoản ứng viên | Tạo tài khoản với họ tên, email, số điện thoại (không bắt buộc) và mật khẩu từ 8 đến 64 ký tự; email không được trùng; hệ thống tự tạo hồ sơ ứng viên rỗng đi kèm |
| CN05 | Đăng nhập | Xác thực bằng email và mật khẩu, cấp JWT có hiệu lực 1 giờ; tài khoản bị khóa không đăng nhập được |
| CN06 | Đăng xuất | Xóa token khỏi phiên làm việc của trình duyệt và trở về trạng thái khách |
| CN07 | Đổi mật khẩu | Nhập mật khẩu hiện tại và mật khẩu mới; sau khi đổi, mọi token cũ mất hiệu lực và người dùng phải đăng nhập lại. Giao diện đổi mật khẩu hiện đặt trong trang "Hồ sơ & CV" của ứng viên |
| CN08 | Xem trang tổng quan | Mỗi vai trò có trang tổng quan riêng hiển thị các số liệu và việc cần làm liên quan đến vai trò đó |

### 2.3.2. Chức năng của ứng viên

Bảng 2.4. Chức năng của ứng viên

| Mã | Chức năng | Mô tả |
|---|---|---|
| CN09 | Cập nhật hồ sơ cá nhân | Sửa họ tên, số điện thoại, tiêu đề hồ sơ, địa chỉ, giới thiệu bản thân, học vấn, kinh nghiệm, kỹ năng; cập nhật ngày sinh (không ở tương lai) |
| CN10 | Cập nhật ảnh đại diện | Tải lên ảnh JPG hoặc PNG tối đa 2 MB |
| CN11 | Tải lên CV | Tải lên tệp PDF tối đa 5 MB; hệ thống kiểm tra định dạng, lưu tệp và trích xuất văn bản để dùng cho AI |
| CN12 | Xem, tải xuống và ẩn CV | Xem danh sách CV đang sử dụng, mở hoặc tải xuống tệp, ẩn CV không còn dùng; CV đã ẩn vẫn được giữ cho các hồ sơ đã nộp |
| CN13 | Nộp hồ sơ ứng tuyển | Chọn tin đang mở, chọn CV (hoặc tải CV mới ngay tại trang nộp), viết thư giới thiệu tối đa 5000 ký tự và gửi |
| CN14 | Theo dõi hồ sơ ứng tuyển | Xem danh sách hồ sơ đã nộp với vị trí, ngày nộp, trạng thái hiện tại; tìm theo tên vị trí và lọc theo trạng thái; xem chi tiết từng hồ sơ |
| CN15 | Rút hồ sơ ứng tuyển | Rút hồ sơ chưa ở trạng thái kết thúc sau khi xác nhận; hồ sơ chuyển sang Đã rút |
| CN16 | Xem lịch phỏng vấn | Xem các lịch phỏng vấn của mình gồm vòng, thời gian, hình thức, đường dẫn hoặc địa điểm, hướng dẫn và trạng thái |
| CN17 | Xem kết quả phỏng vấn | Xem kết luận và lời nhắn của các kết quả phỏng vấn đã được công bố |

### 2.3.3. Chức năng của nhân viên tuyển dụng

Bảng 2.5. Chức năng của nhân viên tuyển dụng

| Mã | Chức năng | Mô tả |
|---|---|---|
| CN18 | Tạo tin tuyển dụng | Nhập nội dung tin, chọn phòng ban đang hoạt động; tin được lưu ở trạng thái Bản nháp với người phụ trách là nhân viên tạo tin |
| CN19 | Sửa tin tuyển dụng | Sửa tin ở trạng thái Bản nháp hoặc Đang mở; hồ sơ đã nộp không bị ảnh hưởng nhờ bản chụp tin |
| CN20 | Xóa tin nháp | Xóa hẳn tin ở trạng thái Bản nháp và chưa có hồ sơ nào |
| CN21 | Mở và đóng tin | Mở tin để công khai (yêu cầu phòng ban hoạt động, hạn nộp ở tương lai); đóng tin đang mở |
| CN22 | Xem danh sách hồ sơ ứng tuyển | Xem các hồ sơ nộp vào tin mình phụ trách; tìm theo tên, email, điện thoại, vị trí; lọc theo tin và trạng thái |
| CN23 | Xem chi tiết hồ sơ và tải CV | Xem thông tin liên hệ, thư giới thiệu, tiến độ hồ sơ; tải về đúng CV ứng viên đã chọn khi nộp |
| CN24 | Chuyển trạng thái hồ sơ | Chọn trạng thái đích hợp lệ, nhập lý do hoặc ghi chú tối đa 5000 ký tự |
| CN25 | Xem lịch sử trạng thái | Xem các lần chuyển trạng thái với trạng thái cũ, trạng thái mới, thời điểm và lý do |
| CN26 | Yêu cầu đánh giá CV bằng AI | Tạo yêu cầu đánh giá cho hồ sơ và gửi đến Gemini; có thể tạo đánh giá mới hoặc xử lý lại yêu cầu thất bại |
| CN27 | Xem kết quả đánh giá AI | Xem điểm phù hợp 0 đến 100, mức phù hợp, các điểm phù hợp và các điểm còn thiếu của từng lần đánh giá |
| CN28 | Tạo lịch phỏng vấn | Chọn hồ sơ đang ở trạng thái Phỏng vấn, người phỏng vấn, số vòng, thời gian, hình thức, đường dẫn hoặc địa điểm, hướng dẫn |
| CN29 | Hủy lịch phỏng vấn | Người tạo lịch hủy lịch đang ở trạng thái Đã lên lịch |
| CN30 | Hoàn thành lịch phỏng vấn | Người được phân công phỏng vấn đánh dấu hoàn thành sau thời điểm kết thúc |
| CN31 | Đánh giá phỏng vấn | Người được phân công chấm điểm chuyên môn, giao tiếp, thái độ (0 đến 10), nhận xét và kết luận cho buổi đã hoàn thành |
| CN32 | Công bố kết quả phỏng vấn | Nhân viên phụ trách tin nhập lời nhắn và công bố kết quả cho ứng viên; mỗi đánh giá chỉ công bố một lần |
| CN33 | Xem tổng quan tuyển dụng | Xem số tin đang mở, hồ sơ mới, phỏng vấn sắp tới, số trúng tuyển, phân bố hồ sơ theo trạng thái, danh sách phỏng vấn sắp tới và hồ sơ nộp gần nhất |

### 2.3.4. Chức năng của quản trị viên

Bảng 2.6. Chức năng của quản trị viên

| Mã | Chức năng | Mô tả |
|---|---|---|
| CN34 | Xem danh sách tài khoản | Xem tất cả tài khoản với họ tên, email, vai trò, trạng thái; tìm kiếm, lọc theo vai trò và trạng thái |
| CN35 | Tạo tài khoản nhân viên tuyển dụng | Nhập họ tên, email, mật khẩu, số điện thoại; tài khoản được gán vai trò Nhân viên tuyển dụng |
| CN36 | Khóa và mở khóa tài khoản | Khóa hoặc mở khóa tài khoản ứng viên, nhân viên tuyển dụng; không được tự khóa mình và không khóa tài khoản quản trị |
| CN37 | Quản lý phòng ban | Thêm, sửa phòng ban gồm mã, tên, mô tả và trạng thái (Hoạt động hoặc Ngừng hoạt động) |
| CN38 | Thống kê tuyển dụng | Chọn tháng và phòng ban để xem số tin đang mở được đăng trong tháng, số hồ sơ nộp trong tháng, số lịch phỏng vấn (không tính lịch đã hủy), số hồ sơ trúng tuyển, hồ sơ theo phòng ban và phân bố trạng thái hồ sơ |
| CN39 | Xem vai trò và phân quyền | Xem danh sách ba vai trò, mô tả và các quyền tương ứng của từng vai trò (chỉ xem) |

## 2.4. Yêu cầu phi chức năng

### 2.4.1. Bảo mật

- **Bảo vệ mật khẩu.** Mật khẩu được băm bằng PBKDF2 (`Pbkdf2PasswordEncoder` với cấu hình mặc định của Spring Security 5.8) trước khi lưu vào cột `mat_khau_bam`; hệ thống không lưu và không trả về mật khẩu gốc.
- **Xác thực bằng JWT.** Sau khi đăng nhập, máy chủ cấp token ký HS256 bằng khóa bí mật đọc từ biến môi trường `JWT_SECRET` (bắt buộc dài tối thiểu 32 byte). Token chứa mã người dùng, vai trò và phiên bản token, hết hạn sau 3600 giây. Máy chủ không lưu phiên (stateless).
- **Thu hồi token.** Mỗi yêu cầu có token đều được lớp `TaiKhoanTokenValidator` đối chiếu lại với cơ sở dữ liệu: tài khoản phải còn tồn tại, đang hoạt động, vai trò trong token phải khớp vai trò hiện tại và phiên bản token phải khớp cột `phien_ban_token`. Vì vậy tài khoản bị khóa mất quyền truy cập ngay, và khi đổi mật khẩu thì mọi token cũ đều mất hiệu lực.
- **Phân quyền theo vai trò.** Các API được bảo vệ bằng chú thích `@PreAuthorize` theo vai trò; chỉ các API xem tin công khai, đăng ký và đăng nhập là không cần token. Ở giao diện, các trang của từng khu vực được bọc trong thành phần `ProtectedRoute`, người dùng sai vai trò bị chuyển về trang tổng quan của mình.
- **Phân quyền theo dữ liệu.** Ngoài vai trò, hệ thống kiểm tra quyền sở hữu: nhân viên tuyển dụng chỉ xem và xử lý hồ sơ của tin do mình phụ trách; chỉ người tạo lịch được hủy lịch; chỉ người được phân công mới được hoàn thành lịch và chấm điểm phỏng vấn; ứng viên chỉ truy cập CV, hồ sơ, lịch và kết quả của chính mình. Vi phạm được trả về mã HTTP 403.
- **An toàn tệp tải lên.** CV phải có phần mở rộng `.pdf` và bắt đầu bằng chữ ký `%PDF-`; tệp được lưu với tên ngẫu nhiên (UUID) trong thư mục `uploads/cv`; khi tải xuống, hệ thống kiểm tra đường dẫn thực của tệp phải nằm trong thư mục này để chống truy cập tệp ngoài phạm vi.
- **Giới hạn nguồn truy cập.** Cấu hình CORS chỉ cho phép các địa chỉ frontend được khai báo. Khóa Gemini API được đọc từ biến môi trường `GEMINI_API_KEY`, không ghi trong mã nguồn.
- **Thông báo lỗi thống nhất.** Lớp `GlobalExceptionHandler` trả lỗi dạng JSON gồm thời điểm, mã trạng thái, thông báo và đường dẫn; không trả về vết ngăn xếp (stack trace) cho phía người dùng.

### 2.4.2. Toàn vẹn dữ liệu

- **Ràng buộc ở cơ sở dữ liệu.** Các bảng dùng khóa ngoại với `ON DELETE RESTRICT`; các ràng buộc CHECK bảo đảm số lượng tuyển lớn hơn 0, lương không âm và lương tối đa không nhỏ hơn lương tối thiểu, thời gian kết thúc phỏng vấn sau thời gian bắt đầu, lịch trực tuyến phải có đường dẫn và lịch trực tiếp phải có địa điểm, điểm phỏng vấn trong khoảng 0 đến 10 và điểm AI trong khoảng 0 đến 100.
- **Chống trùng lặp.** Ràng buộc UNIQUE trên cặp (tin tuyển dụng, ứng viên) ngăn một ứng viên nộp hai lần vào cùng tin; trên cặp (hồ sơ, số vòng) ngăn tạo hai lịch cho cùng một vòng; trên cặp (lịch phỏng vấn, người đánh giá) ngăn một người chấm hai lần cho cùng buổi; email người dùng và mã phòng ban là duy nhất.
- **CV thuộc đúng ứng viên.** Bảng `ho_so_ung_tuyen` tham chiếu bảng `cv` bằng khóa ngoại kép (`id_cv`, `id_ung_vien`), nên ở mức cơ sở dữ liệu không thể gắn CV của người khác vào hồ sơ.
- **Bản chụp dữ liệu.** Khi nộp hồ sơ, nội dung tin (tiêu đề, mô tả, yêu cầu, quyền lợi, địa điểm, số lượng tuyển) được lưu vào cột JSON `ban_chup_tin_tuyen_dung`. Khi tạo yêu cầu đánh giá AI, toàn bộ dữ liệu gửi cho AI (văn bản CV và bản chụp tin) được lưu vào cột `ban_chup_dau_vao`, giúp kiểm tra lại sau này AI đã chấm dựa trên dữ liệu nào.
- **Xử lý đồng thời bằng khóa dòng.** Các thao tác thay đổi dữ liệu quan trọng đọc bản ghi bằng khóa bi quan (pessimistic lock, câu lệnh `SELECT ... FOR UPDATE`) trong giao dịch: tin tuyển dụng khi nộp hồ sơ, sửa, xóa, mở và đóng tin; hồ sơ ứng tuyển khi chuyển trạng thái, rút hồ sơ và tạo lịch; lịch phỏng vấn khi hủy hoặc hoàn thành; tài khoản khi khóa, mở khóa, đổi mật khẩu; yêu cầu đánh giá AI khi bắt đầu xử lý; đánh giá phỏng vấn khi công bố. Nhờ đó hai thao tác đồng thời trên cùng bản ghi không ghi đè kết quả của nhau, ví dụ ứng viên không thể nộp hồ sơ đúng lúc tin vừa bị đóng.
- **Không xóa dữ liệu nghiệp vụ.** Tin đã đăng chỉ được đóng chứ không xóa; CV được ẩn bằng cột `ngay_an` thay vì xóa; lịch phỏng vấn được hủy thay vì xóa; lịch sử trạng thái chỉ thêm mới, không sửa.

### 2.4.3. Hiệu năng

- Danh sách tin công khai được phân trang ở máy chủ, mỗi trang từ 1 đến 50 tin (mặc định 10). Bảng `tin_tuyen_dung` có chỉ mục trên cặp (`trang_thai`, `han_nop_ho_so`) phục vụ truy vấn tin đang mở; bảng hồ sơ, lịch phỏng vấn, lịch sử trạng thái và đánh giá AI cũng có chỉ mục theo các cột thường dùng để lọc và sắp xếp.
- Các danh sách trong khu vực quản lý được phân trang ở giao diện, 10 dòng mỗi trang.
- Lời gọi Gemini được thực hiện **bên ngoài giao dịch cơ sở dữ liệu**: hệ thống chỉ mở giao dịch ngắn để nhận yêu cầu và để lưu kết quả, nên thời gian chờ AI không giữ khóa dòng hay kết nối cơ sở dữ liệu. Lời gọi có giới hạn thời gian kết nối 15 giây và thời gian chờ phản hồi 60 giây.
- Tệp CV tối đa 5 MB và văn bản CV được trích xuất một lần khi tải lên, không phải đọc lại tệp PDF mỗi lần đánh giá AI.

### 2.4.4. Tính dễ sử dụng

- Giao diện bằng tiếng Việt, mỗi vai trò có thanh điều hướng bên trái với các mục chức năng riêng.
- Trạng thái được hiển thị bằng nhãn màu; chi tiết hồ sơ có thanh tiến độ năm bước từ *Đã nộp* đến *Trúng tuyển*; lịch phỏng vấn của nhân viên tuyển dụng có dạng lịch tháng.
- Ô chọn trạng thái mới chỉ liệt kê các trạng thái hợp lệ; ô chọn hồ sơ khi tạo lịch chỉ liệt kê hồ sơ đang ở trạng thái Phỏng vấn; số vòng được tự điền là vòng kế tiếp.
- Các thao tác khó hoàn tác (xóa tin nháp, mở hoặc đóng tin, hủy hoặc hoàn thành lịch, rút hồ sơ, ẩn CV) đều yêu cầu xác nhận. Nút thao tác bị vô hiệu hóa trong lúc đang xử lý để tránh gửi trùng yêu cầu.
- Dữ liệu nhập được kiểm tra ngay ở giao diện (định dạng và dung lượng tệp, hạn nộp ở tương lai, lương tối thiểu không lớn hơn tối đa, thời gian phỏng vấn hợp lệ) và được kiểm tra lại ở máy chủ.

### 2.4.5. Độ tin cậy của chức năng AI

- **AI chỉ có vai trò tham khảo.** Kết quả đánh giá AI không làm thay đổi trạng thái hồ sơ; việc chuyển trạng thái chỉ do nhân viên tuyển dụng thực hiện. Giao diện luôn hiển thị ghi chú "Kết quả chỉ mang tính tham khảo; HR là người quyết định việc tuyển dụng". Ứng viên không xem được kết quả AI.
- **Lỗi AI không ảnh hưởng chức năng khác.** Mọi lỗi khi gọi Gemini (lỗi mạng, hết thời gian chờ, mã HTTP lỗi, phản hồi rỗng, kết quả sai định dạng) đều được bắt lại; yêu cầu chuyển sang trạng thái *Thất bại* kèm thông báo lỗi và có thể được xử lý lại. Các chức năng xử lý hồ sơ, lịch phỏng vấn và đánh giá phỏng vấn không phụ thuộc vào kết quả AI.
- **Kiểm tra kết quả trước khi lưu.** Phản hồi của Gemini phải là một đối tượng JSON có `diemPhuHop` là số trong khoảng 0 đến 100 và ba trường văn bản không rỗng `diemPhuHopChiTiet`, `diemConThieu`, `tomTat`; nếu mô hình bọc JSON trong khối Markdown thì hệ thống tự bóc ra. Chỉ kết quả qua kiểm tra mới được lưu điểm.
- **Giảm thiên lệch và chống chèn chỉ thị.** Câu lệnh gửi cho mô hình yêu cầu chỉ dựa vào bằng chứng trong dữ liệu, không suy diễn kỹ năng chưa được nêu, không dùng tên, tuổi, giới tính, địa chỉ hay thông tin liên hệ để chấm điểm, coi nội dung CV và tin là dữ liệu chứ không phải chỉ thị, và không đưa ra quyết định tuyển hay loại.
- **Truy vết.** Mỗi lần đánh giá lưu tên mô hình, phiên bản câu lệnh, người yêu cầu, bản chụp dữ liệu đầu vào, dữ liệu kết quả đầy đủ và thời điểm hoàn thành.

### 2.4.6. Khả năng bảo trì và mở rộng

- Backend được tổ chức theo lớp `controller`, `service`, `repository`, `model`, `dto`; quy tắc nghiệp vụ tập trung ở lớp `service`, thuận lợi cho việc kiểm thử đơn vị và thay đổi về sau.
- Tên mô hình Gemini được khai báo trong tệp cấu hình (`app.gemini.model`), có thể thay mô hình khác mà không sửa mã.
- Cơ sở dữ liệu được khởi tạo từ tệp `schema.sql` và dữ liệu mẫu qua Docker Compose; Hibernate chạy ở chế độ `validate` để phát hiện sớm sai lệch giữa lược đồ và thực thể.

## 2.5. Tác nhân

Hệ thống có năm tác nhân, gồm bốn tác nhân là người và một tác nhân là hệ thống bên ngoài, được mô tả trong Bảng 2.7.

Bảng 2.7. Danh sách tác nhân

| Tác nhân | Mô tả |
|---|---|
| Khách | Người truy cập cổng tuyển dụng khi chưa đăng nhập. Khách tìm kiếm, xem tin tuyển dụng đang mở, đăng ký tài khoản ứng viên và đăng nhập |
| Ứng viên | Người dùng có vai trò `UNG_VIEN`, tự đăng ký tài khoản. Ứng viên quản lý hồ sơ cá nhân và CV, nộp, theo dõi và rút hồ sơ ứng tuyển, xem lịch và kết quả phỏng vấn |
| Nhân viên tuyển dụng | Người dùng có vai trò `NHAN_VIEN_TUYEN_DUNG`, do quản trị viên tạo tài khoản. Nhân viên quản lý tin tuyển dụng, xử lý hồ sơ, đánh giá CV bằng AI, quản lý lịch phỏng vấn, đánh giá và công bố kết quả phỏng vấn |
| Quản trị viên | Người dùng có vai trò `QUAN_TRI`. Quản trị viên quản lý tài khoản, phòng ban, xem thống kê và bảng vai trò, phân quyền |
| Gemini API | Dịch vụ mô hình ngôn ngữ của Google, nhận văn bản CV và nội dung tin tuyển dụng, trả về kết quả đánh giá dạng JSON. Tác nhân này không chủ động khởi tạo use case mà được hệ thống gọi đến |

Ứng viên, nhân viên tuyển dụng và quản trị viên đều là người dùng đã đăng nhập, cùng sử dụng các chức năng chung là đăng nhập, đăng xuất và đổi mật khẩu.

## 2.6. Biểu đồ use case

### 2.6.1. Biểu đồ use case tổng quát

Biểu đồ use case tổng quát (Hình 2.2) thể hiện năm tác nhân và các nhóm chức năng chính của hệ thống. Khách tiếp cận các chức năng công khai; ba tác nhân có tài khoản dùng chung chức năng đăng nhập, đăng xuất, đổi mật khẩu và mỗi tác nhân có nhóm chức năng riêng. Tác nhân Gemini API chỉ tham gia vào use case Đánh giá CV bằng AI.

![Hình 2.2. Biểu đồ use case tổng quát](so-do/uc-tong-quat.png)

### 2.6.2. Biểu đồ use case phân rã cho ứng viên

Hình 2.3 thể hiện các use case của ứng viên. Ngoài các chức năng chung, ứng viên tìm kiếm và xem tin tuyển dụng (giống khách), quản lý hồ sơ cá nhân và CV, nộp hồ sơ, theo dõi và rút hồ sơ, xem lịch phỏng vấn và xem kết quả phỏng vấn. Trong đó use case Nộp hồ sơ ứng tuyển cần ứng viên có ít nhất một CV đang sử dụng; nếu chưa có, ứng viên có thể tải CV ngay trong trang nộp hồ sơ.

![Hình 2.3. Biểu đồ use case của ứng viên](so-do/uc-ung-vien.png)

### 2.6.3. Biểu đồ use case phân rã cho nhân viên tuyển dụng

Hình 2.4 thể hiện các use case của nhân viên tuyển dụng, gồm Quản lý tin tuyển dụng, Xử lý hồ sơ ứng tuyển, Đánh giá CV bằng AI, Quản lý lịch phỏng vấn, Đánh giá và công bố kết quả phỏng vấn và Xem tổng quan tuyển dụng. Use case Đánh giá CV bằng AI được thực hiện trong màn hình chi tiết hồ sơ ứng tuyển và có sự tham gia của tác nhân Gemini API.

![Hình 2.4. Biểu đồ use case của nhân viên tuyển dụng](so-do/uc-nhan-vien.png)

### 2.6.4. Biểu đồ use case phân rã cho quản trị viên

Hình 2.5 thể hiện các use case của quản trị viên: Quản lý tài khoản (tạo tài khoản nhân viên tuyển dụng, khóa và mở khóa), Quản lý phòng ban, Thống kê tuyển dụng và Xem vai trò và phân quyền.

![Hình 2.5. Biểu đồ use case của quản trị viên](so-do/uc-quan-tri.png)

### 2.6.5. Danh sách use case

Toàn bộ use case của hệ thống được liệt kê trong Bảng 2.8. Tám use case từ UC01 đến UC08 là các use case chính, được đặc tả chi tiết ở mục 2.7.

Bảng 2.8. Danh sách use case

| Mã UC | Tên use case | Tác nhân |
|---|---|---|
| UC01 | Đăng nhập | Ứng viên, Nhân viên tuyển dụng, Quản trị viên |
| UC02 | Quản lý hồ sơ cá nhân và CV | Ứng viên |
| UC03 | Nộp hồ sơ ứng tuyển | Ứng viên |
| UC04 | Quản lý tin tuyển dụng (đăng, sửa, xóa tin nháp, mở và đóng tin) | Nhân viên tuyển dụng |
| UC05 | Xử lý hồ sơ ứng tuyển (xem, chuyển trạng thái, xem lịch sử) | Nhân viên tuyển dụng |
| UC06 | Đánh giá CV bằng AI | Nhân viên tuyển dụng, Gemini API |
| UC07 | Quản lý lịch phỏng vấn (tạo, hủy, hoàn thành) | Nhân viên tuyển dụng |
| UC08 | Đánh giá và công bố kết quả phỏng vấn | Nhân viên tuyển dụng |
| UC09 | Đăng ký tài khoản ứng viên | Khách |
| UC10 | Tìm kiếm và xem tin tuyển dụng | Khách, Ứng viên |
| UC11 | Đăng xuất | Ứng viên, Nhân viên tuyển dụng, Quản trị viên |
| UC12 | Đổi mật khẩu | Ứng viên, Nhân viên tuyển dụng, Quản trị viên |
| UC13 | Theo dõi và rút hồ sơ ứng tuyển | Ứng viên |
| UC14 | Xem lịch phỏng vấn | Ứng viên |
| UC15 | Xem kết quả phỏng vấn | Ứng viên |
| UC16 | Xem tổng quan tuyển dụng | Nhân viên tuyển dụng |
| UC17 | Quản lý tài khoản (tạo nhân viên, khóa và mở khóa) | Quản trị viên |
| UC18 | Quản lý phòng ban | Quản trị viên |
| UC19 | Thống kê tuyển dụng | Quản trị viên |
| UC20 | Xem vai trò và phân quyền | Quản trị viên |

Với UC12, API đổi mật khẩu cho phép mọi người dùng đã đăng nhập sử dụng, nhưng giao diện hiện mới đặt biểu mẫu đổi mật khẩu trong trang của ứng viên.

## 2.7. Đặc tả use case

Mỗi use case chính được đặc tả bằng một bảng thông tin chung, sau đó là luồng sự kiện chính và các luồng thay thế, ngoại lệ. Các bước được mô tả theo đúng giao diện và xử lý của hệ thống đã xây dựng. Mã lỗi HTTP được ghi kèm khi máy chủ từ chối yêu cầu; nội dung thông báo lỗi do máy chủ trả về được giao diện hiển thị cho người dùng.

### 2.7.1. Use case UC01 Đăng nhập

Bảng 2.9. Đặc tả use case UC01 Đăng nhập

| Mục | Nội dung |
|---|---|
| Mã | UC01 |
| Tên | Đăng nhập |
| Tác nhân | Ứng viên, Nhân viên tuyển dụng, Quản trị viên |
| Mô tả | Người dùng đăng nhập bằng email và mật khẩu để nhận token truy cập và sử dụng các chức năng theo vai trò |
| Tiền điều kiện | Người dùng đã có tài khoản (ứng viên tự đăng ký, nhân viên tuyển dụng do quản trị viên tạo); người dùng chưa đăng nhập |
| Hậu điều kiện | Trình duyệt lưu JWT có hiệu lực 1 giờ; giao diện hiển thị nút "Khu vực của tôi" dẫn đến trang tổng quan đúng vai trò |

Luồng sự kiện chính:

- 1. Người dùng chọn "Đăng nhập" trên thanh đầu trang. Hệ thống hiển thị biểu mẫu gồm ô email và ô mật khẩu (có nút hiện hoặc ẩn mật khẩu).
- 2. Người dùng nhập email, mật khẩu và nhấn nút "Đăng nhập".
- 3. Giao diện gửi yêu cầu `POST /api/v1/auth/dang-nhap` chứa email và mật khẩu.
- 4. Hệ thống kiểm tra dữ liệu đầu vào (email không rỗng, đúng định dạng, tối đa 191 ký tự; mật khẩu không rỗng, tối đa 64 ký tự), chuẩn hóa email (bỏ khoảng trắng, chuyển thành chữ thường) và tìm tài khoản theo email.
- 5. Hệ thống kiểm tra tài khoản đang ở trạng thái hoạt động.
- 6. Hệ thống so khớp mật khẩu với chuỗi băm PBKDF2 đã lưu.
- 7. Hệ thống tạo JWT chứa mã người dùng, mã vai trò và phiên bản token, thời hạn 3600 giây; trả về token, thời hạn, mã người dùng, họ tên và mã vai trò.
- 8. Giao diện lưu token vào bộ nhớ phiên của trình duyệt (`sessionStorage`), ghi nhận thông tin người dùng và chuyển về trang chủ. Thanh đầu trang hiển thị nút "Khu vực của tôi" (dẫn đến `/ung-vien/tong-quan`, `/nhan-vien/tong-quan` hoặc `/quan-tri/tong-quan` tùy vai trò) và nút "Đăng xuất".

Luồng thay thế và ngoại lệ:

- 4a. Dữ liệu không hợp lệ (thiếu email, sai định dạng email, quá độ dài): hệ thống trả HTTP 400 kèm thông báo lỗi theo từng trường; giao diện hiển thị thông báo và giữ nguyên biểu mẫu.
- 4b. Không tìm thấy email: hệ thống trả HTTP 401 với thông báo email hoặc mật khẩu không đúng.
- 5a. Tài khoản đã bị khóa: hệ thống trả HTTP 403 với thông báo tài khoản đã bị khóa.
- 6a. Mật khẩu sai: hệ thống trả HTTP 401 với thông báo email hoặc mật khẩu không đúng (không tiết lộ email có tồn tại hay không).
- 8a. Vai trò trả về không thuộc ba vai trò của hệ thống: giao diện báo "Tài khoản không có vai trò hợp lệ." và không lưu token.
- Sau khi đăng nhập, nếu token hết hạn, tài khoản bị khóa hoặc mật khẩu đã được đổi, yêu cầu tiếp theo bị từ chối với HTTP 401; giao diện tự xóa token và yêu cầu đăng nhập lại.

### 2.7.2. Use case UC02 Quản lý hồ sơ cá nhân và CV

Bảng 2.10. Đặc tả use case UC02 Quản lý hồ sơ cá nhân và CV

| Mục | Nội dung |
|---|---|
| Mã | UC02 |
| Tên | Quản lý hồ sơ cá nhân và CV |
| Tác nhân | Ứng viên |
| Mô tả | Ứng viên xem và cập nhật thông tin hồ sơ cá nhân, ảnh đại diện, ngày sinh; tải lên, xem, tải xuống và ẩn CV dạng PDF |
| Tiền điều kiện | Ứng viên đã đăng nhập; tài khoản đang hoạt động |
| Hậu điều kiện | Thông tin hồ sơ được cập nhật; CV mới được lưu kèm văn bản trích xuất và sẵn sàng để nộp hồ sơ; CV bị ẩn không còn được chọn khi nộp hồ sơ mới |

Luồng sự kiện chính:

- 1. Ứng viên chọn mục "Hồ sơ & CV" trên thanh điều hướng.
- 2. Hệ thống tải hồ sơ cá nhân, ngày sinh, danh sách CV đang sử dụng và ảnh đại diện; hiển thị thẻ thông tin tóm tắt kèm mức hoàn thiện hồ sơ, các khối "Ảnh & thông tin tài khoản", "Đổi mật khẩu", "CV của tôi" và "Hồ sơ nghề nghiệp".
- 3. Ứng viên sửa các trường trong khối "Hồ sơ nghề nghiệp": họ và tên, số điện thoại, tiêu đề hồ sơ, địa chỉ, giới thiệu bản thân, học vấn, kinh nghiệm làm việc, kỹ năng; nhấn "Lưu hồ sơ".
- 4. Giao diện gửi `PUT /api/v1/ho-so-ung-vien/cua-toi`. Hệ thống kiểm tra họ tên không rỗng và độ dài các trường (họ tên tối đa 150, số điện thoại 20, tiêu đề 200, địa chỉ 255, các trường văn bản 10000 ký tự), lưu và trả về hồ sơ mới. Giao diện báo lưu thành công.
- 5. Để thêm CV, ứng viên chọn tệp trong khối "CV của tôi" và nhấn "Tải CV lên". Giao diện kiểm tra tệp có đuôi `.pdf` và không quá 5 MB, rồi gửi `POST /api/v1/cv/tai-len` dạng multipart.
- 6. Hệ thống kiểm tra tệp không rỗng, không quá 5 MB, tên tệp hợp lệ, đuôi `.pdf` và 5 byte đầu là `%PDF-`; lưu tệp vào thư mục `uploads/cv` với tên ngẫu nhiên; dùng PDFBox trích xuất văn bản; lưu bản ghi CV gồm tên tệp gốc, đường dẫn, kích thước và văn bản trích xuất.
- 7. Giao diện tải lại danh sách CV. Với mỗi CV, ứng viên có thể nhấn "Xem" để mở tệp, "Tải xuống" để lưu tệp (`GET /api/v1/cv/{id}/tai-xuong`).
- 8. Để ẩn một CV không còn dùng, ứng viên nhấn "Ẩn CV" và xác nhận. Hệ thống ghi thời điểm ẩn (`PATCH /api/v1/cv/{id}/an`); CV biến khỏi danh sách nhưng các hồ sơ đã nộp bằng CV đó vẫn giữ nguyên.
- 9. Ứng viên có thể chọn ảnh đại diện (JPG hoặc PNG, tối đa 2 MB) rồi nhấn "Lưu ảnh", và chọn ngày sinh rồi nhấn "Lưu ngày sinh".

Luồng thay thế và ngoại lệ:

- 4a. Họ tên để trống hoặc trường vượt quá độ dài: hệ thống trả HTTP 400, giao diện hiển thị lỗi, dữ liệu không được lưu.
- 5a. Tệp không phải PDF hoặc lớn hơn 5 MB: giao diện báo "Chọn CV PDF tối đa 5 MB." và không gửi yêu cầu. Nếu yêu cầu vẫn đến máy chủ, tệp quá dung lượng bị từ chối với HTTP 413, tệp sai định dạng bị từ chối với HTTP 400.
- 6a. Tệp PDF bị hỏng, có mật khẩu hoặc không cho phép trích xuất nội dung: hệ thống trả HTTP 400, xóa tệp vừa lưu và không tạo bản ghi CV.
- 6b. Tệp PDF hợp lệ nhưng là ảnh quét không có lớp văn bản: CV vẫn được lưu nhưng văn bản trích xuất rỗng; CV này về sau không đánh giá được bằng AI (xem UC06).
- 7a, 8a. CV không thuộc ứng viên hoặc đã bị ẩn: hệ thống từ chối tải xuống hoặc ẩn (HTTP 400); CV không tồn tại: HTTP 404.
- 9a. Ngày sinh ở tương lai: hệ thống trả HTTP 400.

### 2.7.3. Use case UC03 Nộp hồ sơ ứng tuyển

Bảng 2.11. Đặc tả use case UC03 Nộp hồ sơ ứng tuyển

| Mục | Nội dung |
|---|---|
| Mã | UC03 |
| Tên | Nộp hồ sơ ứng tuyển |
| Tác nhân | Ứng viên |
| Mô tả | Ứng viên chọn một tin tuyển dụng đang mở, chọn CV, viết thư giới thiệu (không bắt buộc) và gửi hồ sơ |
| Tiền điều kiện | Ứng viên đã đăng nhập; tin tuyển dụng đang ở trạng thái Đang mở và chưa hết hạn nộp; ứng viên chưa nộp hồ sơ vào tin này |
| Hậu điều kiện | Một hồ sơ ứng tuyển mới ở trạng thái Đã nộp được tạo, gắn với ứng viên, tin tuyển dụng và CV đã chọn, kèm bản chụp nội dung tin tại thời điểm nộp; hồ sơ xuất hiện trong danh sách của ứng viên và của nhân viên phụ trách tin |

Luồng sự kiện chính:

- 1. Ứng viên vào trang "Việc làm", tìm tin theo từ khóa hoặc địa điểm và chọn một tin.
- 2. Hệ thống hiển thị chi tiết tin (`GET /api/v1/tin-tuyen-dung/chi-tiet/{id}`), chỉ trả về tin đang mở và chưa hết hạn.
- 3. Ứng viên nhấn "Ứng tuyển ngay". Giao diện chuyển đến trang "Nộp hồ sơ ứng tuyển" (`/ung-vien/nop-ho-so/{id}`).
- 4. Hệ thống tải lại thông tin tin tuyển dụng và danh sách CV chưa bị ẩn của ứng viên; hiển thị tên vị trí, phòng ban, địa điểm, mức lương, hình thức làm việc, hạn nộp và thời gian còn lại; hiển thị email và số điện thoại của tài khoản ở dạng chỉ đọc.
- 5. Ứng viên chọn một CV trong ô "Chọn CV của bạn" (hoặc nhấn "Tải CV mới" để tải lên một tệp PDF, CV mới được tự động chọn), nhập thư giới thiệu tối đa 5000 ký tự nếu muốn, rồi nhấn "Gửi hồ sơ".
- 6. Giao diện gửi `POST /api/v1/ho-so-ung-tuyen` chứa mã tin, mã CV và thư giới thiệu.
- 7. Hệ thống khóa dòng tin tuyển dụng, kiểm tra tin đang mở và hạn nộp còn ở tương lai; kiểm tra CV tồn tại, thuộc ứng viên và chưa bị ẩn; kiểm tra ứng viên chưa nộp vào tin này.
- 8. Hệ thống tạo hồ sơ ứng tuyển với trạng thái Đã nộp, lưu bản chụp gồm tiêu đề, mô tả, yêu cầu, quyền lợi, địa điểm và số lượng tuyển của tin; trả về HTTP 201.
- 9. Giao diện hiển thị "Ứng tuyển thành công" và nút "Xem hồ sơ đã nộp" dẫn đến trang hồ sơ ứng tuyển của ứng viên.

Luồng thay thế và ngoại lệ:

- 2a. Tin đã đóng, đã hết hạn hoặc không tồn tại: hệ thống trả HTTP 404, giao diện báo lỗi và đưa nút quay về trang tìm việc.
- 3a. Người dùng chưa đăng nhập: trang chi tiết hiển thị nút "Đăng nhập để ứng tuyển" và liên kết "Đăng ký ứng viên" thay cho nút ứng tuyển.
- 5a. Ứng viên chưa có CV: ô chọn CV trống và nút "Gửi hồ sơ" bị vô hiệu hóa cho đến khi ứng viên tải lên một CV.
- 7a. Tin không còn mở hoặc đã hết hạn nộp tại thời điểm gửi: HTTP 400, hồ sơ không được tạo.
- 7b. CV không thuộc ứng viên: HTTP 403; CV đã bị ẩn: HTTP 400 yêu cầu chọn CV khác; CV hoặc tin không tồn tại: HTTP 404.
- 7c. Ứng viên đã nộp hồ sơ vào tin này (kể cả hồ sơ đã rút): HTTP 400. Nếu hai yêu cầu nộp đến đồng thời, ràng buộc UNIQUE của cơ sở dữ liệu chặn bản ghi thứ hai và hệ thống trả HTTP 409.

Ngoài trang nộp hồ sơ riêng, trang chi tiết tin cũng có biểu mẫu ứng tuyển rút gọn cho ứng viên đã đăng nhập, gọi cùng API và áp dụng cùng các kiểm tra trên.

### 2.7.4. Use case UC04 Quản lý tin tuyển dụng

Bảng 2.12. Đặc tả use case UC04 Quản lý tin tuyển dụng

| Mục | Nội dung |
|---|---|
| Mã | UC04 |
| Tên | Quản lý tin tuyển dụng |
| Tác nhân | Nhân viên tuyển dụng |
| Mô tả | Nhân viên tuyển dụng tạo tin mới ở dạng bản nháp, sửa tin, xóa tin nháp, mở tin để công khai và đóng tin |
| Tiền điều kiện | Nhân viên tuyển dụng đã đăng nhập; có ít nhất một phòng ban đang hoạt động |
| Hậu điều kiện | Tin được tạo, cập nhật, xóa hoặc đổi trạng thái; tin đang mở và còn hạn xuất hiện trên cổng tuyển dụng công khai |

Luồng sự kiện chính:

- 1. Nhân viên chọn mục "Tin tuyển dụng". Hệ thống hiển thị danh sách tin do nhân viên phụ trách với các thẻ lọc Tất cả, Bản nháp, Đang mở, Đã đóng kèm số lượng, ô tìm theo tiêu đề và cột hạn nộp, thời gian còn lại, trạng thái, thao tác.
- 2. Nhân viên mở biểu mẫu tạo tin và nhập: tiêu đề, phòng ban (chỉ liệt kê phòng ban đang hoạt động), địa điểm, hình thức làm việc, số lượng tuyển, hạn nộp hồ sơ, lương tối thiểu, lương tối đa, đơn vị tiền tệ, mô tả công việc, yêu cầu ứng viên và quyền lợi. Các trường có dấu sao là bắt buộc.
- 3. Nhân viên nhấn "Lưu tin tuyển dụng". Giao diện kiểm tra hạn nộp ở tương lai và lương tối thiểu không lớn hơn lương tối đa, rồi gửi `POST /api/v1/tin-tuyen-dung`.
- 4. Hệ thống kiểm tra dữ liệu (tiêu đề tối đa 200 ký tự, mô tả và yêu cầu không rỗng, số lượng tuyển tối thiểu 1, hạn nộp ở tương lai, đơn vị tiền tệ gồm 3 chữ cái), kiểm tra phòng ban tồn tại và đang hoạt động, lưu tin ở trạng thái Bản nháp với người phụ trách là nhân viên hiện tại. Giao diện báo đã tạo tin và nhắc bấm "Mở tin" để công khai.
- 5. Nhân viên nhấn "Mở tin" ở dòng tin và xác nhận. Hệ thống (`PATCH /api/v1/tin-tuyen-dung/{id}/mo`) khóa dòng tin, kiểm tra quyền phụ trách, phòng ban đang hoạt động, hạn nộp còn ở tương lai, chuyển tin sang Đang mở và ghi ngày đăng nếu là lần mở đầu tiên.
- 6. Khi cần sửa, nhân viên nhấn "Sửa" ở tin Bản nháp hoặc Đang mở, chỉnh nội dung và nhấn "Lưu thay đổi" (`PUT /api/v1/tin-tuyen-dung/{id}`). Hệ thống lưu nội dung mới; giao diện nhắc rằng hồ sơ đã nộp vẫn giữ nội dung tin tại thời điểm nộp.
- 7. Khi ngừng tuyển, nhân viên nhấn "Đóng tin" và xác nhận. Hệ thống (`PATCH /api/v1/tin-tuyen-dung/{id}/dong`) chuyển tin sang Đã đóng.
- 8. Với tin nháp không còn cần, nhân viên nhấn "Xóa" và xác nhận. Hệ thống (`DELETE /api/v1/tin-tuyen-dung/{id}`) xóa hẳn tin và trả HTTP 204.

Luồng thay thế và ngoại lệ:

- 3a. Hạn nộp không ở tương lai hoặc lương tối thiểu lớn hơn lương tối đa: giao diện báo lỗi tương ứng, không gửi yêu cầu. Máy chủ cũng kiểm tra lại và trả HTTP 400 nếu vi phạm.
- 4a. Thiếu trường bắt buộc hoặc sai định dạng: HTTP 400. Phòng ban không tồn tại: HTTP 404. Phòng ban đã ngừng hoạt động: HTTP 400 với thông báo không thể đăng tin.
- 5a. Tin đã hết hạn nộp: giao diện báo "Tin đã hết hạn nộp hồ sơ, chưa thể mở lại." và không gửi yêu cầu; máy chủ cũng từ chối mở tin khi hạn nộp không còn ở tương lai hoặc phòng ban đã ngừng hoạt động.
- 5b, 6a, 7a, 8a. Tin do nhân viên khác phụ trách: HTTP 403.
- 6b. Tin đã đóng: nút "Sửa" không hiển thị; máy chủ từ chối sửa với HTTP 400.
- 6c. Khi sửa, nếu đổi sang phòng ban khác thì phòng ban mới phải đang hoạt động; hạn nộp gửi lên vẫn phải ở tương lai.
- 7b. Chỉ đóng được tin đang mở; yêu cầu đóng tin ở trạng thái khác bị từ chối.
- 8b. Tin không ở trạng thái Bản nháp: nút "Xóa" không hiển thị; máy chủ trả HTTP 400 và gợi ý dùng thao tác đóng tin. Tin nháp đã có hồ sơ: HTTP 409.

### 2.7.5. Use case UC05 Xử lý hồ sơ ứng tuyển

Bảng 2.13. Đặc tả use case UC05 Xử lý hồ sơ ứng tuyển

| Mục | Nội dung |
|---|---|
| Mã | UC05 |
| Tên | Xử lý hồ sơ ứng tuyển |
| Tác nhân | Nhân viên tuyển dụng |
| Mô tả | Nhân viên tuyển dụng xem danh sách và chi tiết hồ sơ nộp vào các tin mình phụ trách, tải CV đã nộp, chuyển trạng thái hồ sơ theo quy trình và xem lịch sử trạng thái |
| Tiền điều kiện | Nhân viên tuyển dụng đã đăng nhập; hồ sơ thuộc tin do nhân viên phụ trách |
| Hậu điều kiện | Trạng thái hồ sơ được cập nhật; một bản ghi lịch sử trạng thái mới được tạo; nếu chuyển sang Từ chối thì các lịch Đã lên lịch của hồ sơ bị hủy |

Luồng sự kiện chính:

- 1. Nhân viên chọn mục "Hồ sơ ứng tuyển". Hệ thống (`GET /api/v1/ho-so-ung-tuyen`) trả về các hồ sơ nộp vào tin do nhân viên phụ trách, mới nhất trước.
- 2. Nhân viên tìm theo tên, email, điện thoại hoặc vị trí, lọc theo tin tuyển dụng và theo trạng thái.
- 3. Nhân viên chọn một hồ sơ. Hệ thống hiển thị khung chi tiết gồm họ tên, trạng thái, thanh tiến độ năm bước, email, điện thoại, địa chỉ, ngày nộp, nút "Tải CV đã nộp", khối "Đánh giá CV bằng AI", thư giới thiệu, khối "Cập nhật trạng thái" và khối "Lịch sử trạng thái" (`GET /api/v1/ho-so-ung-tuyen/{id}/lich-su`).
- 4. Nhân viên nhấn "Tải CV đã nộp" để tải đúng tệp CV ứng viên đã chọn khi nộp (`GET /api/v1/ho-so-ung-tuyen/{id}/cv/tai-xuong`), kể cả khi ứng viên đã ẩn CV đó.
- 5. Trong khối "Cập nhật trạng thái", nhân viên chọn trạng thái mới trong danh sách chỉ gồm các trạng thái hợp lệ, nhập "Lý do / ghi chú" nếu cần và lưu.
- 6. Giao diện gửi `PATCH /api/v1/ho-so-ung-tuyen/{id}/trang-thai`. Hệ thống khóa dòng hồ sơ, kiểm tra nhân viên phụ trách tin, kiểm tra trạng thái mới khác trạng thái hiện tại và thuộc các bước chuyển hợp lệ.
- 7. Nếu trạng thái mới là Từ chối, hệ thống chuyển các lịch phỏng vấn Đã lên lịch của hồ sơ sang Đã hủy. Nếu trạng thái mới là Đề nghị tuyển, hệ thống kiểm tra hồ sơ không còn lịch Đã lên lịch.
- 8. Hệ thống cập nhật trạng thái hồ sơ và thêm bản ghi lịch sử gồm trạng thái cũ, trạng thái mới, người thay đổi, lý do và thời điểm.
- 9. Giao diện báo "Đã cập nhật trạng thái hồ sơ", cập nhật nhãn trạng thái, thanh tiến độ và danh sách lịch sử.

Luồng thay thế và ngoại lệ:

- 3a. Hồ sơ đã ở trạng thái kết thúc (Trúng tuyển, Từ chối, Đã rút): khối cập nhật hiển thị "Hồ sơ đã kết thúc quy trình, không thể chuyển trạng thái."
- 4a. Tệp CV không còn trên máy chủ: HTTP 404.
- 6a. Hồ sơ không tồn tại: HTTP 404. Nhân viên không phụ trách tin của hồ sơ: HTTP 403.
- 6b. Chưa chọn trạng thái mới, trùng trạng thái hiện tại hoặc bước chuyển không hợp lệ (ví dụ từ Đã nộp sang Phỏng vấn): HTTP 400.
- 6c. Lý do dài quá 5000 ký tự: HTTP 400.
- 7a. Chuyển sang Đề nghị tuyển khi hồ sơ còn lịch Đã lên lịch: HTTP 400 với thông báo cần hoàn thành hoặc hủy các lịch phỏng vấn trước.

### 2.7.6. Use case UC06 Đánh giá CV bằng AI

Bảng 2.14. Đặc tả use case UC06 Đánh giá CV bằng AI

| Mục | Nội dung |
|---|---|
| Mã | UC06 |
| Tên | Đánh giá CV bằng AI |
| Tác nhân | Nhân viên tuyển dụng (chính), Gemini API (phụ) |
| Mô tả | Nhân viên tuyển dụng yêu cầu AI đối chiếu văn bản CV đã nộp với bản chụp tin tuyển dụng của hồ sơ; hệ thống gọi Gemini, kiểm tra và lưu kết quả gồm điểm phù hợp 0 đến 100, các điểm phù hợp và các điểm còn thiếu |
| Tiền điều kiện | Nhân viên tuyển dụng đã đăng nhập và phụ trách tin của hồ sơ; CV của hồ sơ có văn bản trích xuất; hồ sơ có bản chụp tin tuyển dụng |
| Hậu điều kiện | Một bản ghi đánh giá AI được lưu với trạng thái Hoàn thành (kèm điểm và nhận xét) hoặc Thất bại (kèm thông báo lỗi); trạng thái hồ sơ ứng tuyển không thay đổi |

Luồng sự kiện chính:

- 1. Nhân viên mở chi tiết một hồ sơ trong trang "Hồ sơ ứng tuyển" (UC05). Khối "Đánh giá CV bằng AI" tải các lần đánh giá trước của hồ sơ (`GET /api/v1/ho-so-ung-tuyen/{id}/danh-gia-ai`), mới nhất trước. Nếu chưa có, khối hiển thị "Hồ sơ chưa có đánh giá AI".
- 2. Nhân viên nhấn "Đánh giá bằng AI" (hoặc "Tạo đánh giá mới" nếu đã có đánh giá trước).
- 3. Giao diện gửi `POST /api/v1/danh-gia-ai` với mã hồ sơ. Hệ thống kiểm tra quyền phụ trách, kiểm tra văn bản CV và bản chụp tin, tạo bản ghi đánh giá ở trạng thái Chờ xử lý với bản chụp dữ liệu đầu vào (văn bản CV và nội dung tin tại thời điểm nộp) và phiên bản câu lệnh `v1`.
- 4. Giao diện gửi tiếp `POST /api/v1/danh-gia-ai/{id}/xu-ly`. Trong một giao dịch ngắn, hệ thống khóa dòng đánh giá, chuyển sang Đang xử lý và ghi tên mô hình.
- 5. Ngoài giao dịch, hệ thống ghép câu lệnh hướng dẫn với dữ liệu đầu vào và gửi đến Gemini API.
- 6. Gemini API phân tích và trả về một đối tượng JSON gồm `diemPhuHop`, `diemPhuHopChiTiet`, `diemConThieu` và `tomTat`.
- 7. Hệ thống kiểm tra kết quả (điểm là số từ 0 đến 100, ba trường văn bản không rỗng); nếu hợp lệ, lưu điểm (làm tròn 2 chữ số thập phân), nhận xét, toàn bộ dữ liệu kết quả, chuyển sang Hoàn thành và ghi thời điểm hoàn thành.
- 8. Giao diện hiển thị vòng điểm, mức phù hợp (từ 75 điểm: Phù hợp cao; từ 50 đến dưới 75: Phù hợp một phần; dưới 50: Phù hợp thấp), danh sách "Điểm phù hợp" và "Điểm còn thiếu", cùng ghi chú kết quả chỉ mang tính tham khảo.

Luồng thay thế và ngoại lệ:

- 2a. Đang có yêu cầu ở trạng thái Đang xử lý: nút bị vô hiệu hóa với nhãn "AI đang xử lý..."; giao diện tự tải lại kết quả sau mỗi 5 giây.
- 2b. Đang có yêu cầu Chờ xử lý (ví dụ lần trước bị ngắt giữa chừng): nút đổi thành "Xử lý yêu cầu đang chờ" và giao diện xử lý tiếp yêu cầu đó thay vì tạo yêu cầu mới.
- 3a. Nhân viên không phụ trách tin: HTTP 403.
- 3b. CV không có văn bản trích xuất (ví dụ PDF dạng ảnh quét) hoặc hồ sơ thiếu bản chụp tin: hệ thống từ chối tạo yêu cầu và giao diện hiển thị thông báo lỗi.
- 4a. Yêu cầu đã hoàn thành hoặc đang được xử lý ở phiên khác: hệ thống từ chối xử lý lại.
- 5a, 6a. Không kết nối được Gemini, hết thời gian chờ, Gemini trả mã HTTP lỗi hoặc không trả nội dung: hệ thống chuyển đánh giá sang Thất bại và lưu thông báo lỗi; giao diện hiển thị thông báo lỗi trong thẻ đánh giá. Nhân viên có thể tạo đánh giá mới; các chức năng khác vẫn hoạt động bình thường.
- 7a. Kết quả không phải JSON, thiếu trường, điểm không phải số hoặc ngoài khoảng 0 đến 100: hệ thống chuyển đánh giá sang Thất bại, không lưu điểm.

### 2.7.7. Use case UC07 Quản lý lịch phỏng vấn

Bảng 2.15. Đặc tả use case UC07 Quản lý lịch phỏng vấn

| Mục | Nội dung |
|---|---|
| Mã | UC07 |
| Tên | Quản lý lịch phỏng vấn |
| Tác nhân | Nhân viên tuyển dụng |
| Mô tả | Nhân viên tuyển dụng tạo lịch phỏng vấn theo vòng cho hồ sơ đang ở trạng thái Phỏng vấn, phân công người phỏng vấn, hủy lịch và đánh dấu lịch hoàn thành |
| Tiền điều kiện | Nhân viên tuyển dụng đã đăng nhập; để tạo lịch, nhân viên phải phụ trách tin của hồ sơ và hồ sơ đang ở trạng thái Phỏng vấn |
| Hậu điều kiện | Lịch mới ở trạng thái Đã lên lịch được tạo và hiển thị cho ứng viên; hoặc lịch được chuyển sang Đã hủy hay Hoàn thành |

Luồng sự kiện chính:

- 1. Nhân viên chọn mục "Lịch phỏng vấn". Hệ thống tải các lịch do nhân viên tạo hoặc được phân công phỏng vấn, danh sách hồ sơ và danh sách người phỏng vấn; hiển thị lịch tháng và danh sách lịch có lọc theo trạng thái.
- 2. Trong biểu mẫu "Tạo lịch phỏng vấn", nhân viên chọn hồ sơ ứng tuyển (chỉ liệt kê hồ sơ ở trạng thái Phỏng vấn). Giao diện tự điền số vòng kế tiếp của hồ sơ.
- 3. Nhân viên chọn người phỏng vấn (nhân viên tuyển dụng hoặc quản trị viên đang hoạt động), thời gian bắt đầu, thời gian kết thúc, hình thức Trực tuyến hoặc Trực tiếp, nhập đường dẫn cuộc họp (với Trực tuyến) hoặc địa điểm (với Trực tiếp) và hướng dẫn cho ứng viên nếu có.
- 4. Nhân viên nhấn "Lưu lịch phỏng vấn". Giao diện kiểm tra thời gian bắt đầu ở tương lai, thời gian kết thúc sau thời gian bắt đầu, số vòng nguyên dương, đường dẫn bắt đầu bằng `http://` hoặc `https://`, địa điểm không rỗng; rồi gửi `POST /api/v1/lich-phong-van`.
- 5. Hệ thống khóa dòng hồ sơ, kiểm tra quyền phụ trách, hồ sơ ở trạng thái Phỏng vấn, thời gian hợp lệ, đường dẫn hoặc địa điểm theo hình thức, hồ sơ chưa có lịch cho vòng này; kiểm tra người phỏng vấn đang hoạt động và có vai trò phù hợp.
- 6. Hệ thống kiểm tra trùng lịch: người phỏng vấn và ứng viên đều không được có lịch Đã lên lịch nào giao với khoảng thời gian mới.
- 7. Hệ thống lưu lịch ở trạng thái Đã lên lịch với người tạo là nhân viên hiện tại. Lịch hiển thị trên lịch tháng của nhân viên và trong trang "Lịch phỏng vấn của tôi" của ứng viên.
- 8. Khi cần hủy, người tạo lịch nhấn "Hủy lịch" và xác nhận (`PATCH /api/v1/lich-phong-van/{id}/huy`); lịch chuyển sang Đã hủy.
- 9. Sau buổi phỏng vấn, người được phân công nhấn "Hoàn thành" và xác nhận (`PATCH /api/v1/lich-phong-van/{id}/hoan-thanh`); lịch chuyển sang Hoàn thành và sẵn sàng để đánh giá (UC08).

Luồng thay thế và ngoại lệ:

- 4a. Dữ liệu sai ở giao diện: hiển thị lỗi tương ứng như "Thời gian bắt đầu phải ở tương lai.", "Thời gian kết thúc phải sau thời gian bắt đầu.", "Vui lòng nhập địa điểm phỏng vấn.", không gửi yêu cầu.
- 5a. Hồ sơ không tồn tại hoặc người phỏng vấn không tồn tại: HTTP 404. Nhân viên không phụ trách tin: HTTP 403.
- 5b. Hồ sơ không ở trạng thái Phỏng vấn, thời gian không hợp lệ, thiếu đường dẫn hoặc địa điểm, vòng đã có lịch (kể cả lịch đã hủy), người phỏng vấn bị khóa hoặc là ứng viên: HTTP 400.
- 6a. Người phỏng vấn hoặc ứng viên bị trùng lịch: HTTP 409.
- 8a. Người hủy không phải người tạo lịch: HTTP 403. Lịch không ở trạng thái Đã lên lịch: HTTP 400.
- 9a. Người thao tác không phải người được phân công: HTTP 403. Chưa đến thời điểm kết thúc buổi phỏng vấn hoặc lịch không ở trạng thái Đã lên lịch: HTTP 400.

### 2.7.8. Use case UC08 Đánh giá và công bố kết quả phỏng vấn

Bảng 2.16. Đặc tả use case UC08 Đánh giá và công bố kết quả phỏng vấn

| Mục | Nội dung |
|---|---|
| Mã | UC08 |
| Tên | Đánh giá và công bố kết quả phỏng vấn |
| Tác nhân | Nhân viên tuyển dụng |
| Mô tả | Người phỏng vấn được phân công chấm điểm và kết luận cho buổi phỏng vấn đã hoàn thành; nhân viên phụ trách tin công bố kết quả kèm lời nhắn cho ứng viên |
| Tiền điều kiện | Nhân viên đã đăng nhập; lịch phỏng vấn ở trạng thái Hoàn thành; để chấm điểm, nhân viên phải là người được phân công; để công bố, nhân viên phải phụ trách tin của hồ sơ |
| Hậu điều kiện | Đánh giá phỏng vấn được lưu; sau khi công bố, ứng viên thấy kết luận và lời nhắn trong trang "Kết quả phỏng vấn"; trạng thái hồ sơ không tự thay đổi |

Luồng sự kiện chính:

- 1. Nhân viên chọn mục "Kết quả phỏng vấn". Hệ thống hiển thị danh sách "Buổi đã hoàn thành" gồm các lịch Hoàn thành mà nhân viên tạo hoặc được phân công.
- 2. Nhân viên chọn một buổi. Hệ thống hiển thị thông tin ứng viên, vòng, mã lịch, khối "Đánh giá đã lưu" (`GET /api/v1/ho-so-ung-tuyen/{id}/danh-gia-phong-van`) và khối "Nhập đánh giá".
- 3. Nếu là người được phân công và chưa đánh giá, nhân viên nhập điểm Chuyên môn, Giao tiếp, Thái độ (0 đến 10, tối đa 2 chữ số thập phân), nhận xét và chọn kết luận Đạt, Không đạt hoặc Cần cân nhắc; nhấn "Lưu đánh giá".
- 4. Giao diện gửi `POST /api/v1/danh-gia-phong-van`. Hệ thống kiểm tra người đánh giá là người được phân công, lịch đã Hoàn thành, người này chưa đánh giá lịch này; lưu đánh giá. Giao diện hiển thị đánh giá trong khối "Đánh giá đã lưu" kèm điểm trung bình.
- 5. Với đánh giá chưa công bố, nhân viên phụ trách tin nhập "Lời nhắn cho ứng viên" (1 đến 5000 ký tự) và nhấn "Công bố kết quả".
- 6. Giao diện gửi `PATCH /api/v1/danh-gia-phong-van/{id}/cong-bo`. Hệ thống khóa dòng đánh giá, kiểm tra quyền phụ trách, lịch đã Hoàn thành, đánh giá chưa được công bố; lưu lời nhắn và thời điểm công bố.
- 7. Giao diện báo "Đã công bố kết quả cho ứng viên." Ứng viên xem được tên vị trí, vòng, thời gian phỏng vấn, kết luận và lời nhắn trong trang "Kết quả phỏng vấn" của mình (`GET /api/v1/danh-gia-phong-van/cua-toi`); điểm số và nhận xét nội bộ không được gửi cho ứng viên.
- 8. Dựa trên kết quả, nhân viên chuyển trạng thái hồ sơ ở UC05 nếu cần.

Luồng thay thế và ngoại lệ:

- 3a. Nhân viên không phải người được phân công: khối "Nhập đánh giá" hiển thị "Bạn không phải người được phân công phỏng vấn lịch này." Nếu đã đánh giá: hiển thị "Bạn đã đánh giá buổi phỏng vấn này."
- 3b. Thiếu nhận xét hoặc chưa chọn kết luận: giao diện báo "Vui lòng nhập nhận xét." hoặc "Vui lòng chọn kết luận."
- 4a. Điểm ngoài khoảng 0 đến 10 hoặc thiếu trường: HTTP 400. Người gửi không phải người được phân công: HTTP 403. Lịch chưa Hoàn thành hoặc đã đánh giá trước đó: hệ thống từ chối lưu.
- 5a. Lời nhắn rỗng hoặc quá 5000 ký tự: giao diện báo "Nhập lời nhắn từ 1 đến 5000 ký tự."; máy chủ cũng trả HTTP 400.
- 6a. Đánh giá không tồn tại: HTTP 404. Nhân viên không phụ trách tin: HTTP 403. Lịch chưa Hoàn thành: HTTP 400. Đánh giá đã được công bố: HTTP 409.
