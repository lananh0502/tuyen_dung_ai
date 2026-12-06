package com.example.recruitment.dulieumau;

import java.util.List;

/**
 * Noi dung du lieu mau de trinh dien he thong. Toan bo ten, email, so dien thoai
 * deu la hu cau (email duoi @demo.local, so dien thoai 090000xxxx).
 *
 * <p>Kich ban ho so ung tuyen (ma sau dau ":" trong {@link UngVien#ungTuyen()}):
 * NOP da nop; SL dang sang loc; PVC cho phong van vong 1; PV2 da phong van vong 1, cho vong 2;
 * PVX da phong van, dang can nhac; DN de nghi tuyen; TT trung tuyen; TC_NOP, TC_SL, TC_PV, TC_PV2
 * tu choi o cac buoc; RUT_NOP, RUT_SL, RUT_PV ung vien rut ho so.
 */
final class DuLieuMau {

    private DuLieuMau() {
    }

    record PhongBan(long id, String ma, String ten, String moTa, boolean hoatDong) {
    }

    record NhanVien(long id, String hoTen, String email, boolean hoatDong) {
    }

    /** dangCachNgay: so ngay truoc hom nay; hanNop: so ngay tinh tu hom nay (am la da qua). */
    record Tin(long id, String ma, long idPhongBan, long idNhanVien, String tieuDe, String moTa,
            String yeuCau, String quyenLoi, String diaDiem, String hinhThuc, Long luongMin,
            Long luongMax, int soLuong, String trangThai, int dangCachNgay, int hanNop) {
    }

    record UngVien(long id, String hoTen, String email, int namSinh, String diaChi, String tieuDe,
            String gioiThieu, String hocVan, List<String> kinhNghiem, String kyNang,
            List<String> duAn, boolean hoatDong, List<String> ungTuyen) {
    }

    static final List<PhongBan> PHONG_BAN = List.of(
            new PhongBan(101, "PTPM", "Phòng Phát triển phần mềm",
                    "Xây dựng và vận hành các sản phẩm phần mềm của công ty.", true),
            new PhongBan(102, "DLAI", "Phòng Dữ liệu và Trí tuệ nhân tạo",
                    "Phân tích dữ liệu, xây dựng mô hình học máy phục vụ sản phẩm.", true),
            new PhongBan(103, "KDDN", "Phòng Kinh doanh doanh nghiệp",
                    "Bán giải pháp phần mềm cho khách hàng doanh nghiệp (B2B).", true),
            new PhongBan(104, "MKT", "Phòng Marketing",
                    "Truyền thông thương hiệu, nội dung và quảng cáo số.", true),
            new PhongBan(105, "NS", "Phòng Nhân sự",
                    "Tuyển dụng, đào tạo và chính sách nhân sự.", true),
            new PhongBan(106, "KTTC", "Phòng Kế toán - Tài chính",
                    "Kế toán, thuế, ngân sách và kiểm soát nội bộ.", true),
            new PhongBan(107, "CSKH", "Phòng Chăm sóc khách hàng",
                    "Đã sáp nhập vào Phòng Kinh doanh doanh nghiệp từ quý trước.", false));

    static final List<NhanVien> NHAN_VIEN = List.of(
            new NhanVien(901, "Phạm Thu Hà", "ha.pham@demo.local", true),
            new NhanVien(902, "Lê Quang Huy", "huy.le@demo.local", true),
            new NhanVien(903, "Vũ Ngọc Lan", "lan.vu@demo.local", true),
            new NhanVien(904, "Trần Đức Mạnh", "manh.tran@demo.local", true),
            new NhanVien(905, "Hoàng Mai Anh", "anh.hoang@demo.local", false));

    private static final String QL_IT = """
            - Lương tháng 13, thưởng hiệu quả theo quý.
            - Bảo hiểm sức khỏe cho nhân viên và người thân.
            - Làm việc linh hoạt, 2 ngày/tuần từ xa.
            - Ngân sách học tập 10 triệu đồng/năm.""";

    private static final String QL_CHUNG = """
            - Lương tháng 13, xét tăng lương 2 lần/năm.
            - Đóng bảo hiểm đầy đủ theo lương thực tế.
            - Du lịch công ty hằng năm, môi trường trẻ.""";

    static final List<Tin> TIN = List.of(
            new Tin(2001, "J01", 101, 901, "Lập trình viên Java Backend (Spring Boot)",
                    "Phát triển và bảo trì các dịch vụ backend cho hệ thống quản lý nhân sự và tuyển dụng "
                            + "phục vụ hơn 200 doanh nghiệp. Tham gia thiết kế API, tối ưu truy vấn và review code.",
                    """
                    - Tối thiểu 2 năm kinh nghiệm Java, Spring Boot.
                    - Thành thạo REST API, JPA/Hibernate, MySQL hoặc PostgreSQL.
                    - Biết viết unit test (JUnit, Mockito), dùng Git.
                    - Ưu tiên: Docker, Redis, kinh nghiệm microservice.""",
                    QL_IT, "Hà Nội", "TOAN_THOI_GIAN", 20_000_000L, 35_000_000L, 2, "DANG_MO", 40, 25),
            new Tin(2002, "J02", 101, 904, "Lập trình viên Frontend ReactJS",
                    "Xây dựng giao diện web cho các sản phẩm SaaS, phối hợp với đội thiết kế và backend.",
                    """
                    - Tối thiểu 1 năm kinh nghiệm ReactJS.
                    - Nắm vững JavaScript/TypeScript, HTML, CSS.
                    - Có kinh nghiệm gọi REST API, quản lý state (Redux, Zustand...).
                    - Ưu tiên: Next.js, viết test giao diện.""",
                    QL_IT, "Hà Nội", "TOAN_THOI_GIAN", 15_000_000L, 28_000_000L, 2, "DANG_MO", 30, 30),
            new Tin(2003, "J03", 101, 904, "Lập trình viên Mobile Flutter",
                    "Phát triển ứng dụng di động chấm công và nghỉ phép cho nhân viên khách hàng.",
                    """
                    - Tối thiểu 1 năm kinh nghiệm Flutter/Dart.
                    - Đã phát hành ít nhất 1 ứng dụng lên App Store hoặc Google Play.
                    - Hiểu về quản lý state (Bloc, Provider), gọi REST API.
                    - Ưu tiên: biết Kotlin hoặc Swift.""",
                    QL_IT, "Hồ Chí Minh", "TOAN_THOI_GIAN", 18_000_000L, 30_000_000L, 1, "DANG_MO", 25, 20),
            new Tin(2004, "J04", 101, 901, "Kỹ sư kiểm thử phần mềm (Tester)",
                    "Đảm bảo chất lượng sản phẩm qua kiểm thử thủ công và tự động.",
                    """
                    - Tối thiểu 1 năm kinh nghiệm kiểm thử phần mềm.
                    - Viết được test case, test plan, báo lỗi rõ ràng (Jira).
                    - Biết kiểm thử API bằng Postman.
                    - Ưu tiên: kiểm thử tự động với Selenium hoặc Cypress, chứng chỉ ISTQB.""",
                    QL_IT, "Hà Nội", "TOAN_THOI_GIAN", 12_000_000L, 22_000_000L, 1, "DANG_MO", 35, 15),
            new Tin(2005, "J05", 101, 904, "Kỹ sư DevOps",
                    "Vận hành hạ tầng cloud, xây dựng quy trình CI/CD cho các đội phát triển.",
                    """
                    - Tối thiểu 3 năm kinh nghiệm quản trị hệ thống Linux.
                    - Thành thạo Docker, có kinh nghiệm Kubernetes.
                    - Xây dựng pipeline CI/CD (GitLab CI, GitHub Actions hoặc Jenkins).
                    - Ưu tiên: AWS hoặc GCP, Terraform, giám sát với Prometheus/Grafana.""",
                    QL_IT, "Hà Nội", "TOAN_THOI_GIAN", 30_000_000L, 50_000_000L, 1, "DANG_MO", 45, 10),
            new Tin(2006, "J06", 101, 901, "Thực tập sinh lập trình Java",
                    "Chương trình thực tập 3 tháng, có người hướng dẫn, cơ hội trở thành nhân viên chính thức.",
                    """
                    - Sinh viên năm 3, năm 4 hoặc mới tốt nghiệp ngành CNTT.
                    - Nắm vững lập trình hướng đối tượng và Java cơ bản.
                    - Biết SQL cơ bản.
                    - Ưu tiên: đã làm đồ án với Spring Boot.""",
                    "- Trợ cấp 5 triệu đồng/tháng.\n- Được đào tạo bài bản, xét tuyển chính thức sau thực tập.",
                    "Hà Nội", "THUC_TAP", 5_000_000L, 5_000_000L, 5, "DANG_MO", 20, 30),
            new Tin(2007, "J07", 101, 901, "Chuyên viên phân tích nghiệp vụ (BA)",
                    "Làm việc với khách hàng để thu thập yêu cầu và viết tài liệu đặc tả.",
                    """
                    - Tối thiểu 2 năm kinh nghiệm BA trong dự án phần mềm.
                    - Viết được tài liệu SRS, use case, vẽ BPMN.
                    - Giao tiếp tốt với khách hàng.""",
                    QL_IT, "Hà Nội", "TOAN_THOI_GIAN", 18_000_000L, 30_000_000L, 1, "BAN_NHAP", 0, 45),
            new Tin(2008, "J08", 101, 904, "Thiết kế UI/UX (hợp đồng 6 tháng)",
                    "Thiết kế lại giao diện ứng dụng web và di động theo hệ thống thiết kế mới.",
                    """
                    - Tối thiểu 2 năm kinh nghiệm thiết kế UI/UX sản phẩm số.
                    - Thành thạo Figma, biết xây dựng design system.
                    - Có portfolio thể hiện quy trình nghiên cứu người dùng.""",
                    "- Thù lao theo hợp đồng, thanh toán hằng tháng.\n- Làm việc từ xa hoàn toàn.",
                    "Làm việc từ xa", "HOP_DONG", 20_000_000L, 30_000_000L, 1, "DANG_MO", 35, 20),
            new Tin(2009, "J09", 102, 901, "Chuyên viên phân tích dữ liệu",
                    "Xây dựng báo cáo, dashboard và phân tích hành vi người dùng để hỗ trợ ra quyết định.",
                    """
                    - Tối thiểu 1 năm kinh nghiệm phân tích dữ liệu.
                    - Thành thạo SQL, Excel; dùng được Power BI hoặc Tableau.
                    - Biết Python (pandas) để xử lý dữ liệu.
                    - Ưu tiên: kiến thức thống kê, A/B testing.""",
                    QL_IT, "Hà Nội", "TOAN_THOI_GIAN", 15_000_000L, 25_000_000L, 2, "DANG_MO", 28, 22),
            new Tin(2010, "J10", 102, 901, "Kỹ sư AI/Machine Learning",
                    "Nghiên cứu và triển khai mô hình học máy cho tính năng gợi ý ứng viên.",
                    """
                    - Tối thiểu 2 năm kinh nghiệm Python, học máy.
                    - Thành thạo scikit-learn, PyTorch hoặc TensorFlow.
                    - Có kinh nghiệm đưa mô hình lên môi trường production.""",
                    QL_IT, "Hà Nội", "TOAN_THOI_GIAN", 30_000_000L, 55_000_000L, 1, "DA_DONG", 110, -70),
            new Tin(2011, "J11", 103, 902, "Nhân viên kinh doanh phần mềm B2B",
                    "Tìm kiếm và chăm sóc khách hàng doanh nghiệp sử dụng phần mềm quản trị nhân sự.",
                    """
                    - Tối thiểu 1 năm kinh nghiệm bán hàng B2B, ưu tiên lĩnh vực phần mềm.
                    - Kỹ năng thuyết trình, đàm phán tốt.
                    - Biết sử dụng CRM (HubSpot, Salesforce...).""",
                    "- Lương cứng 12 triệu + hoa hồng không giới hạn.\n" + QL_CHUNG,
                    "Hồ Chí Minh", "TOAN_THOI_GIAN", 12_000_000L, 40_000_000L, 3, "DANG_MO", 38, 18),
            new Tin(2012, "J12", 103, 902, "Trưởng nhóm kinh doanh",
                    "Quản lý nhóm 6 nhân viên kinh doanh, chịu trách nhiệm doanh số khu vực phía Nam.",
                    """
                    - Tối thiểu 5 năm kinh nghiệm kinh doanh, 2 năm quản lý nhóm.
                    - Có mạng lưới khách hàng doanh nghiệp.""",
                    "- Thu nhập 35-60 triệu theo doanh số.\n" + QL_CHUNG,
                    "Hồ Chí Minh", "TOAN_THOI_GIAN", 35_000_000L, 60_000_000L, 1, "DA_DONG", 95, -55),
            new Tin(2013, "J13", 104, 902, "Cộng tác viên viết nội dung",
                    "Viết bài blog, kịch bản video ngắn về chủ đề nhân sự và tuyển dụng.",
                    """
                    - Viết tiếng Việt mạch lạc, đúng chính tả.
                    - Có bài viết mẫu (blog, fanpage).
                    - Ưu tiên: hiểu SEO cơ bản.""",
                    "- Nhuận bút theo bài, làm việc linh hoạt 20 giờ/tuần.", "Làm việc từ xa",
                    "BAN_THOI_GIAN", 5_000_000L, 8_000_000L, 2, "DANG_MO", 22, 25),
            new Tin(2014, "J14", 104, 902, "Chuyên viên quảng cáo số",
                    "Lập kế hoạch và tối ưu chiến dịch quảng cáo Facebook, Google cho sản phẩm phần mềm.",
                    """
                    - Tối thiểu 2 năm chạy quảng cáo Facebook Ads, Google Ads.
                    - Quản lý ngân sách từ 200 triệu/tháng, đo lường bằng Google Analytics.
                    - Ưu tiên: kinh nghiệm marketing B2B.""",
                    QL_CHUNG, "Hà Nội", "TOAN_THOI_GIAN", 15_000_000L, 25_000_000L, 1, "DANG_MO", 33, 12),
            new Tin(2015, "J15", 105, 903, "Chuyên viên tuyển dụng",
                    "Tuyển dụng nhân sự khối công nghệ và kinh doanh, xây dựng thương hiệu tuyển dụng.",
                    """
                    - Tối thiểu 2 năm kinh nghiệm tuyển dụng, ưu tiên tuyển dụng IT.
                    - Thành thạo tìm nguồn ứng viên qua LinkedIn, TopCV, ITviec.
                    - Kỹ năng phỏng vấn sơ bộ, đàm phán lương.""",
                    QL_CHUNG, "Hà Nội", "TOAN_THOI_GIAN", 14_000_000L, 22_000_000L, 1, "DANG_MO", 30, 20),
            new Tin(2016, "J16", 106, 903, "Kế toán tổng hợp",
                    "Phụ trách sổ sách kế toán, báo cáo tài chính và quyết toán thuế.",
                    """
                    - Tốt nghiệp chuyên ngành Kế toán, Kiểm toán.
                    - Tối thiểu 3 năm kinh nghiệm kế toán tổng hợp.
                    - Thành thạo MISA, Excel; nắm vững luật thuế hiện hành.""",
                    QL_CHUNG, "Hà Nội", "TOAN_THOI_GIAN", 15_000_000L, 22_000_000L, 1, "DANG_MO", 42, 8),
            new Tin(2017, "J17", 106, 903, "Chuyên viên kiểm toán nội bộ",
                    "Đánh giá quy trình kiểm soát nội bộ và tuân thủ.",
                    """
                    - Tối thiểu 3 năm kinh nghiệm kiểm toán (ưu tiên Big4).
                    - Có chứng chỉ ACCA hoặc CPA là lợi thế.""",
                    QL_CHUNG, "Hà Nội", "TOAN_THOI_GIAN", 20_000_000L, 32_000_000L, 1, "BAN_NHAP", 0, 60),
            new Tin(2018, "J18", 107, 905, "Nhân viên chăm sóc khách hàng",
                    "Hỗ trợ khách hàng sử dụng phần mềm qua điện thoại, email và chat.",
                    """
                    - Giọng nói rõ ràng, kiên nhẫn.
                    - Ưu tiên có kinh nghiệm tổng đài hoặc hỗ trợ kỹ thuật.""",
                    "- Lương 9-12 triệu, phụ cấp ca tối.\n" + QL_CHUNG,
                    "Hà Nội", "TOAN_THOI_GIAN", 9_000_000L, 12_000_000L, 2, "DA_DONG", 120, -80),
            new Tin(2019, "J19", 102, 901, "Kỹ sư dữ liệu (Data Engineer)",
                    "Xây dựng kho dữ liệu và các luồng ETL phục vụ báo cáo, phân tích.",
                    """
                    - Tối thiểu 1 năm kinh nghiệm xây dựng ETL hoặc kho dữ liệu.
                    - Thành thạo SQL và Python.
                    - Ưu tiên: Airflow, Spark, dịch vụ dữ liệu trên cloud.""",
                    QL_IT, "Hà Nội", "TOAN_THOI_GIAN", 20_000_000L, 35_000_000L, 1, "DANG_MO", 2, 40));

    static final List<UngVien> UNG_VIEN = List.of(
            new UngVien(1001, "Nguyễn Hoàng Nam", "nam.nguyen@demo.local", 1995, "Cầu Giấy, Hà Nội",
                    "Senior Java Backend Developer",
                    "6 năm phát triển hệ thống backend quy mô lớn với Java và Spring. Mong muốn tham gia "
                            + "sản phẩm SaaS và hướng dẫn các bạn junior.",
                    "Kỹ sư Công nghệ thông tin, Đại học Bách khoa Hà Nội (2013 - 2018), GPA 3.2/4.",
                    List.of("2021 - nay: Senior Backend Developer, Công ty phần mềm Sao Mai. Thiết kế "
                                    + "microservice Spring Boot cho hệ thống thanh toán, xử lý 2 triệu giao dịch/ngày.",
                            "2018 - 2021: Java Developer, Công ty TNHH Giải pháp Số An Phát. Xây dựng REST API, "
                                    + "tối ưu truy vấn MySQL giảm 60% thời gian phản hồi."),
                    "Java 17, Spring Boot, Spring Security, JPA/Hibernate, MySQL, PostgreSQL, Redis, Kafka, "
                            + "Docker, Kubernetes cơ bản, JUnit, Mockito, Git, CI/CD với GitLab",
                    List.of("Chứng chỉ Oracle Certified Professional Java SE 11.",
                            "Dẫn dắt nhóm 4 người chuyển hệ thống monolith sang microservice."),
                    true, List.of("J01:TT")),
            new UngVien(1002, "Trần Minh Khoa", "khoa.tran@demo.local", 1998, "Quận 7, Hồ Chí Minh",
                    "Java Developer",
                    "3 năm kinh nghiệm phát triển API bằng Spring Boot, muốn làm việc tại Hà Nội.",
                    "Cử nhân Khoa học máy tính, Đại học Khoa học Tự nhiên TP.HCM (2016 - 2020).",
                    List.of("2021 - nay: Java Developer, Công ty Công nghệ Bình Minh. Phát triển API quản lý "
                                    + "kho cho chuỗi bán lẻ, viết unit test đạt độ phủ 75%.",
                            "2020 - 2021: Thực tập sinh Java, Công ty Phần mềm Hải Âu."),
                    "Java, Spring Boot, JPA, MySQL, REST API, JUnit, Mockito, Docker, Git",
                    List.of("Dự án cá nhân: hệ thống đặt lịch khám bệnh (Spring Boot + React)."),
                    true, List.of("J01:DN", "J10:TC_NOP")),
            new UngVien(1003, "Lê Thị Thu Trang", "trang.le@demo.local", 2000, "Hai Bà Trưng, Hà Nội",
                    "Backend Developer (Java)",
                    "2 năm làm backend Java, quan tâm kiến trúc microservice và hiệu năng hệ thống.",
                    "Kỹ sư Hệ thống thông tin, Học viện Công nghệ Bưu chính Viễn thông (2018 - 2022).",
                    List.of("2022 - nay: Backend Developer, Công ty Giải pháp Phần mềm Trường Sơn. Phát triển "
                            + "module đặt hàng bằng Spring Boot, tích hợp cổng thanh toán, viết test với JUnit."),
                    "Java, Spring Boot, MySQL, REST API, RabbitMQ cơ bản, JUnit, Git, Postman",
                    List.of("Đồ án tốt nghiệp: hệ thống quản lý thư viện theo kiến trúc microservice."),
                    true, List.of("J01:PV2", "J02:NOP")),
            new UngVien(1004, "Phạm Đức Anh", "ducanh.pham@demo.local", 2003, "Hải Châu, Đà Nẵng",
                    "Lập trình viên Java mới tốt nghiệp",
                    "Mới tốt nghiệp, có 3 tháng thực tập Java, mong muốn phát triển ở vị trí backend.",
                    "Kỹ sư Công nghệ phần mềm, Đại học Bách khoa Đà Nẵng (2020 - 2025), GPA 3.4/4.",
                    List.of("06/2024 - 09/2024: Thực tập sinh Java, Công ty Phần mềm Sông Hàn. Viết API CRUD "
                            + "với Spring Boot và sửa lỗi theo yêu cầu của người hướng dẫn."),
                    "Java, Spring Boot cơ bản, MySQL, HTML/CSS, Git",
                    List.of("Đồ án: website bán sách (Spring Boot + Thymeleaf).", "TOEIC 750."),
                    true, List.of("J01:TC_SL", "J04:SL", "J06:PVX")),
            new UngVien(1005, "Đỗ Ngọc Hân", "han.do@demo.local", 2004, "Thanh Xuân, Hà Nội",
                    "Sinh viên năm 4 ngành Công nghệ thông tin",
                    "Sinh viên năm cuối, tìm kiếm vị trí thực tập Java để áp dụng kiến thức vào dự án thật.",
                    "Sinh viên năm 4 ngành Công nghệ thông tin, Đại học Công nghệ - ĐHQG Hà Nội, GPA 3.5/4.",
                    List.of("Trợ giảng môn Lập trình hướng đối tượng (2024 - nay)."),
                    "Java, OOP, Spring Boot cơ bản, SQL, Git",
                    List.of("Đồ án môn học: ứng dụng quản lý chi tiêu với Spring Boot và MySQL.",
                            "Giải Khuyến khích Olympic Tin học sinh viên cấp trường."),
                    true, List.of("J06:PVC", "J01:RUT_NOP")),
            new UngVien(1006, "Bùi Quang Vinh", "vinh.bui@demo.local", 1997, "Bình Thạnh, Hồ Chí Minh",
                    "PHP Developer chuyển hướng Java",
                    "4 năm làm PHP/Laravel, đang tự học Java Spring Boot để chuyển hướng backend Java.",
                    "Cử nhân Công nghệ thông tin, Đại học Công nghiệp TP.HCM (2015 - 2019).",
                    List.of("2019 - nay: PHP Developer, Công ty Thiết kế Web Đại Dương. Xây dựng website "
                            + "thương mại điện tử bằng Laravel, quản trị máy chủ Linux cơ bản."),
                    "PHP, Laravel, MySQL, JavaScript, Linux, Docker cơ bản, Java (tự học)",
                    List.of("Khóa học Spring Boot trực tuyến (hoàn thành 2025)."),
                    true, List.of("J01:TC_PV", "J05:NOP")),
            new UngVien(1007, "Vũ Thị Hồng Nhung", "nhung.vu@demo.local", 1999, "Đống Đa, Hà Nội",
                    "Frontend Developer (ReactJS)",
                    "4 năm phát triển giao diện web với React, chú trọng trải nghiệm người dùng và hiệu năng.",
                    "Kỹ sư Công nghệ thông tin, Đại học Thủy lợi (2017 - 2021).",
                    List.of("2021 - nay: Frontend Developer, Công ty Công nghệ Ánh Dương. Phát triển "
                            + "dashboard quản trị bằng React, TypeScript, Redux Toolkit; viết test với Jest."),
                    "ReactJS, TypeScript, JavaScript, Redux Toolkit, Next.js, HTML/CSS, Tailwind, Jest, Git",
                    List.of("Tối ưu tốc độ tải trang từ 4,2s xuống 1,6s."),
                    true, List.of("J02:PVX", "J08:NOP")),
            new UngVien(1008, "Ngô Gia Bảo", "bao.ngo@demo.local", 2001, "Thủ Đức, Hồ Chí Minh",
                    "Frontend Developer",
                    "1,5 năm làm React, muốn phát triển thêm về TypeScript và mobile.",
                    "Cử nhân Kỹ thuật phần mềm, Đại học FPT TP.HCM (2019 - 2023).",
                    List.of("2023 - nay: Frontend Developer, Công ty Khởi nghiệp Lá Xanh. Xây dựng trang "
                            + "đặt món ăn bằng React, gọi REST API, quản lý state bằng Zustand."),
                    "ReactJS, JavaScript, TypeScript cơ bản, Zustand, HTML/CSS, Git, Flutter cơ bản",
                    List.of("Ứng dụng ghi chú cá nhân bằng Flutter (dự án học tập)."),
                    true, List.of("J02:SL", "J03:NOP")),
            new UngVien(1009, "Đặng Thảo Vy", "vy.dang@demo.local", 2002, "TP. Huế",
                    "Mobile Developer (Flutter)",
                    "2 năm phát triển ứng dụng Flutter, đã phát hành 3 ứng dụng lên cửa hàng.",
                    "Kỹ sư Công nghệ thông tin, Đại học Khoa học Huế (2020 - 2024).",
                    List.of("2023 - nay: Flutter Developer, Công ty Phần mềm Cố Đô. Phát triển ứng dụng "
                            + "đặt tour du lịch (Bloc, REST API), đã phát hành trên App Store và Google Play."),
                    "Flutter, Dart, Bloc, Provider, Firebase, REST API, Git, Kotlin cơ bản",
                    List.of("Ứng dụng đặt tour đạt 50.000 lượt tải."),
                    true, List.of("J03:PV2", "J02:RUT_SL")),
            new UngVien(1010, "Hoàng Văn Long", "long.hoang@demo.local", 1996, "Long Biên, Hà Nội",
                    "Android Developer (Kotlin)",
                    "5 năm phát triển ứng dụng Android, đang mở rộng sang Flutter.",
                    "Kỹ sư Điện tử viễn thông, Đại học Bách khoa Hà Nội (2014 - 2019).",
                    List.of("2019 - nay: Android Developer, Công ty Ví điện tử Thiên Long. Phát triển ứng dụng "
                            + "ví điện tử với Kotlin, Jetpack Compose; 1 năm làm thêm module Flutter."),
                    "Kotlin, Java, Android SDK, Jetpack Compose, Flutter, Dart, REST API, Git",
                    List.of("Phát hành 4 ứng dụng trên Google Play."),
                    true, List.of("J03:PVC", "J01:SL")),
            new UngVien(1011, "Phan Thị Mai", "mai.phan@demo.local", 1998, "Hoàng Mai, Hà Nội",
                    "QA Engineer",
                    "3 năm kiểm thử phần mềm, 1 năm kiểm thử tự động với Selenium.",
                    "Cử nhân Hệ thống thông tin, Đại học Kinh tế Quốc dân (2016 - 2020).",
                    List.of("2020 - nay: QA Engineer, Công ty Phần mềm Hồng Hà. Viết test case, kiểm thử API "
                            + "bằng Postman, xây dựng bộ test tự động Selenium + Java cho 120 kịch bản."),
                    "Kiểm thử thủ công, Selenium, Postman, Jira, SQL, Java cơ bản",
                    List.of("Chứng chỉ ISTQB Foundation Level."),
                    true, List.of("J04:TT")),
            new UngVien(1012, "Trịnh Văn Tùng", "tung.trinh@demo.local", 2000, "Nam Từ Liêm, Hà Nội",
                    "Tester",
                    "1 năm kiểm thử thủ công ứng dụng web, đang học kiểm thử tự động.",
                    "Cử nhân Công nghệ thông tin, Đại học Mỏ - Địa chất (2018 - 2022).",
                    List.of("2023 - nay: Tester, Công ty Giải pháp Số Việt Tiến. Kiểm thử chức năng web "
                            + "bán hàng, viết báo cáo lỗi trên Jira."),
                    "Kiểm thử thủ công, Jira, Postman cơ bản, SQL cơ bản",
                    List.of("Đang học khóa Cypress."),
                    true, List.of("J04:PVC", "J06:RUT_PV")),
            new UngVien(1013, "Lý Minh Tuấn", "tuan.ly@demo.local", 1993, "Quận 1, Hồ Chí Minh",
                    "DevOps Engineer",
                    "7 năm quản trị hệ thống và DevOps, có kinh nghiệm vận hành Kubernetes trên AWS.",
                    "Kỹ sư Mạng máy tính, Đại học Bách khoa TP.HCM (2011 - 2016).",
                    List.of("2020 - nay: DevOps Engineer, Công ty Thương mại điện tử Phương Nam. Vận hành "
                                    + "cụm Kubernetes 60 node trên AWS, xây dựng CI/CD với GitLab CI và Terraform.",
                            "2016 - 2020: System Administrator, Công ty Viễn thông Sài Gòn Net."),
                    "Linux, Docker, Kubernetes, AWS, Terraform, GitLab CI, Jenkins, Prometheus, Grafana, Bash",
                    List.of("AWS Certified Solutions Architect - Associate.", "Certified Kubernetes Administrator."),
                    true, List.of("J05:DN", "J10:RUT_SL")),
            new UngVien(1014, "Mai Anh Dũng", "dung.mai@demo.local", 1999, "Hà Đông, Hà Nội",
                    "System Administrator",
                    "3 năm quản trị máy chủ Linux, đang chuyển hướng sang DevOps.",
                    "Cử nhân Mạng máy tính, Học viện Kỹ thuật Mật mã (2017 - 2021).",
                    List.of("2021 - nay: System Administrator, Công ty Dịch vụ Dữ liệu Hà Thành. Quản trị "
                            + "50 máy chủ Linux, triển khai Docker cho môi trường test, viết script Bash."),
                    "Linux, Bash, Docker, Nginx, Jenkins cơ bản, Zabbix",
                    List.of("Chứng chỉ RHCSA."),
                    true, List.of("J05:PV2")),
            new UngVien(1015, "Cao Thị Yến", "yen.cao@demo.local", 1997, "Quận 3, Hồ Chí Minh",
                    "UI/UX Designer",
                    "5 năm thiết kế sản phẩm số, từng xây dựng design system cho ứng dụng tài chính.",
                    "Cử nhân Thiết kế đồ họa, Đại học Kiến trúc TP.HCM (2015 - 2019).",
                    List.of("2020 - nay: Product Designer, Công ty Fintech Kim Long. Thiết kế ứng dụng "
                            + "ngân hàng số, xây dựng design system 200 thành phần trên Figma."),
                    "Figma, Design system, User research, Prototyping, Adobe XD, HTML/CSS cơ bản",
                    List.of("Portfolio: 12 dự án có tài liệu nghiên cứu người dùng."),
                    true, List.of("J08:TT")),
            new UngVien(1016, "Đinh Quốc Việt", "viet.dinh@demo.local", 2001, "Tây Hồ, Hà Nội",
                    "Graphic Designer",
                    "2 năm thiết kế ấn phẩm truyền thông, muốn chuyển sang thiết kế UI.",
                    "Cử nhân Thiết kế đồ họa, Đại học Mỹ thuật Công nghiệp (2019 - 2023).",
                    List.of("2023 - nay: Graphic Designer, Công ty Truyền thông Sao Việt. Thiết kế banner, "
                            + "ấn phẩm mạng xã hội; tự học Figma qua 2 dự án cá nhân."),
                    "Photoshop, Illustrator, Figma cơ bản, viết nội dung mạng xã hội",
                    List.of("Thiết kế lại giao diện ứng dụng đặt lịch (dự án cá nhân)."),
                    true, List.of("J08:PVC", "J02:TC_NOP", "J13:NOP")),
            new UngVien(1017, "Nguyễn Thị Lan Phương", "phuong.nguyen@demo.local", 1998, "Cầu Giấy, Hà Nội",
                    "Data Analyst",
                    "3 năm phân tích dữ liệu bán hàng và hành vi người dùng.",
                    "Cử nhân Toán ứng dụng, Đại học Khoa học Tự nhiên - ĐHQG Hà Nội (2016 - 2020).",
                    List.of("2020 - nay: Data Analyst, Công ty Thương mại điện tử Hà Nội Mart. Xây dựng "
                            + "dashboard Power BI cho ban giám đốc, phân tích A/B testing bằng Python."),
                    "SQL, Python (pandas, matplotlib), Power BI, Excel, thống kê, A/B testing",
                    List.of("Google Data Analytics Certificate."),
                    true, List.of("J09:PV2", "J10:TC_PV")),
            new UngVien(1018, "Trương Hải Đăng", "dang.truong@demo.local", 2000, "Gò Vấp, Hồ Chí Minh",
                    "Machine Learning Engineer",
                    "2 năm xây dựng mô hình học máy, có kinh nghiệm triển khai mô hình bằng FastAPI.",
                    "Kỹ sư Khoa học dữ liệu, Đại học Bách khoa TP.HCM (2018 - 2022).",
                    List.of("2022 - nay: ML Engineer, Công ty AI Tầm Nhìn. Huấn luyện mô hình phân loại văn "
                            + "bản bằng PyTorch, triển khai bằng FastAPI và Docker."),
                    "Python, PyTorch, scikit-learn, pandas, SQL, FastAPI, Docker",
                    List.of("Top 10% cuộc thi Kaggle về phân loại văn bản."),
                    true, List.of("J10:TT", "J09:TC_PV2", "J01:TC_NOP", "J19:NOP")),
            new UngVien(1019, "Kiều Bích Ngọc", "ngoc.kieu@demo.local", 2003, "Ba Đình, Hà Nội",
                    "Cử nhân Toán - Tin mới tốt nghiệp",
                    "Mới tốt nghiệp, yêu thích phân tích dữ liệu, sẵn sàng học hỏi.",
                    "Cử nhân Toán - Tin, Đại học Sư phạm Hà Nội (2021 - 2025), GPA 3.6/4.",
                    List.of("Thực tập 2 tháng tại phòng dữ liệu, Công ty Bảo hiểm An Tâm: làm sạch dữ liệu bằng Excel."),
                    "Excel, SQL cơ bản, Python cơ bản, Java cơ bản",
                    List.of("Khóa luận: dự báo doanh số bằng hồi quy tuyến tính."),
                    true, List.of("J09:SL", "J04:TC_SL", "J06:NOP")),
            new UngVien(1020, "Lâm Chí Thanh", "thanh.lam@demo.local", 1994, "Quận 10, Hồ Chí Minh",
                    "Chuyên viên kinh doanh phần mềm B2B",
                    "6 năm bán giải pháp phần mềm cho doanh nghiệp, vượt chỉ tiêu doanh số 4 năm liên tiếp.",
                    "Cử nhân Quản trị kinh doanh, Đại học Kinh tế TP.HCM (2012 - 2016).",
                    List.of("2019 - nay: Senior Account Executive, Công ty Phần mềm ERP Phương Đông. Quản lý "
                                    + "80 khách hàng doanh nghiệp, doanh số 6 tỷ đồng/năm, dùng Salesforce.",
                            "2016 - 2019: Nhân viên kinh doanh, Công ty Thiết bị văn phòng Hưng Thịnh."),
                    "Bán hàng B2B, đàm phán, thuyết trình, Salesforce, HubSpot, tiếng Anh giao tiếp",
                    List.of("Nhân viên kinh doanh xuất sắc năm 2022 và 2023."),
                    true, List.of("J11:DN", "J12:TC_PV")),
            new UngVien(1021, "Hồ Thị Kim Oanh", "oanh.ho@demo.local", 1999, "Phú Nhuận, Hồ Chí Minh",
                    "Nhân viên kinh doanh",
                    "3 năm bán lẻ, muốn chuyển sang kinh doanh B2B.",
                    "Cử nhân Marketing, Đại học Tài chính - Marketing (2017 - 2021).",
                    List.of("2021 - nay: Nhân viên bán hàng, Chuỗi điện máy Gia Phát. Tư vấn khách hàng cá "
                            + "nhân, đạt doanh số cao nhất cửa hàng 5 tháng."),
                    "Tư vấn bán hàng, chăm sóc khách hàng, giao tiếp, Excel",
                    List.of("Khóa học Bán hàng B2B cơ bản (2025)."),
                    true, List.of("J11:PVX", "J12:TC_NOP", "J18:RUT_SL")),
            new UngVien(1022, "Tạ Văn Hiếu", "hieu.ta@demo.local", 1990, "Bình Thạnh, Hồ Chí Minh",
                    "Sales Manager",
                    "10 năm kinh doanh, 4 năm quản lý đội 8 người trong lĩnh vực phần mềm doanh nghiệp.",
                    "Thạc sĩ Quản trị kinh doanh, Đại học Kinh tế TP.HCM (2015 - 2017).",
                    List.of("2020 - nay: Sales Manager, Công ty Giải pháp Nhân sự Việt. Quản lý đội 8 người, "
                                    + "doanh số đội 25 tỷ đồng/năm.",
                            "2014 - 2020: Trưởng nhóm kinh doanh, Công ty Phần mềm Kế toán Minh Phúc."),
                    "Quản lý đội kinh doanh, lập kế hoạch doanh số, đàm phán hợp đồng lớn, CRM",
                    List.of("Xây dựng quy trình bán hàng giúp tăng tỷ lệ chốt đơn 30%."),
                    true, List.of("J12:TT", "J11:SL")),
            new UngVien(1023, "Dương Khánh Linh", "linh.duong@demo.local", 2002, "Quận 5, Hồ Chí Minh",
                    "Content Writer",
                    "2 năm viết nội dung blog, fanpage; hiểu SEO cơ bản.",
                    "Cử nhân Báo chí, Đại học Khoa học Xã hội và Nhân văn TP.HCM (2020 - 2024).",
                    List.of("2023 - nay: Content Writer (bán thời gian), Công ty Truyền thông Mây Trắng. Viết "
                            + "60 bài blog chuẩn SEO, kịch bản video TikTok."),
                    "Viết nội dung, SEO cơ bản, Canva, CapCut",
                    List.of("Bài viết mẫu: chuỗi 10 bài về kỹ năng phỏng vấn."),
                    true, List.of("J13:PVC", "J14:TC_SL", "J11:NOP")),
            new UngVien(1024, "Châu Minh Nhật", "nhat.chau@demo.local", 1998, "Đống Đa, Hà Nội",
                    "Performance Marketing Specialist",
                    "4 năm chạy quảng cáo Facebook, Google cho sản phẩm phần mềm và giáo dục.",
                    "Cử nhân Marketing, Đại học Thương mại (2016 - 2020).",
                    List.of("2020 - nay: Performance Marketing, Công ty Giáo dục Trực tuyến Tri Thức. Quản lý "
                            + "ngân sách 500 triệu/tháng, giảm chi phí mỗi khách hàng tiềm năng 35%."),
                    "Facebook Ads, Google Ads, Google Analytics 4, Looker Studio, Excel",
                    List.of("Chứng chỉ Google Ads Search."),
                    true, List.of("J14:PV2")),
            new UngVien(1025, "Lại Thị Hà My", "my.lai@demo.local", 1997, "Thanh Xuân, Hà Nội",
                    "IT Recruiter",
                    "4 năm tuyển dụng IT, tuyển thành công hơn 120 vị trí kỹ sư phần mềm.",
                    "Cử nhân Quản trị nhân lực, Đại học Lao động - Xã hội (2015 - 2019).",
                    List.of("2020 - nay: IT Recruiter, Công ty Phần mềm Bình An. Tìm nguồn ứng viên qua "
                            + "LinkedIn, ITviec; phỏng vấn sơ bộ, đàm phán offer."),
                    "Tuyển dụng IT, LinkedIn Recruiter, phỏng vấn, employer branding, Excel",
                    List.of("Xây dựng chương trình giới thiệu ứng viên nội bộ, đóng góp 30% số tuyển mới."),
                    true, List.of("J15:DN")),
            new UngVien(1026, "Quách Thanh Hương", "huong.quach@demo.local", 2001, "Lê Chân, Hải Phòng",
                    "Chuyên viên nhân sự",
                    "1 năm làm nhân sự tổng hợp, muốn phát triển chuyên sâu về tuyển dụng.",
                    "Cử nhân Quản trị nhân lực, Đại học Hải Phòng (2019 - 2023).",
                    List.of("2023 - nay: Nhân viên nhân sự, Công ty May mặc Hải Phòng. Đăng tin tuyển dụng, "
                            + "sắp xếp lịch phỏng vấn, quản lý hồ sơ nhân viên."),
                    "Tuyển dụng cơ bản, hành chính nhân sự, Excel, giao tiếp",
                    List.of(),
                    true, List.of("J15:PVC", "J16:TC_NOP", "J18:TC_NOP")),
            new UngVien(1027, "Tô Văn Thịnh", "thinh.to@demo.local", 1992, "Hoàn Kiếm, Hà Nội",
                    "Kế toán tổng hợp",
                    "8 năm kế toán tổng hợp tại doanh nghiệp thương mại và công nghệ.",
                    "Cử nhân Kế toán, Học viện Tài chính (2010 - 2014).",
                    List.of("2018 - nay: Kế toán tổng hợp, Công ty Công nghệ Phương Bắc. Lập báo cáo tài chính, "
                                    + "quyết toán thuế, làm việc với kiểm toán độc lập.",
                            "2014 - 2018: Kế toán viên, Công ty Thương mại Hòa Bình."),
                    "Kế toán tổng hợp, MISA, Excel nâng cao, thuế GTGT, TNDN, TNCN",
                    List.of("Chứng chỉ Kế toán trưởng."),
                    true, List.of("J16:TT")),
            new UngVien(1028, "Âu Thị Diệu Linh", "linh.au@demo.local", 2000, "Quận 11, Hồ Chí Minh",
                    "Kế toán thuế",
                    "2 năm làm kế toán thuế, muốn phát triển lên kế toán tổng hợp.",
                    "Cử nhân Kế toán, Đại học Kinh tế TP.HCM (2018 - 2022).",
                    List.of("2022 - nay: Kế toán thuế, Công ty Dịch vụ Kế toán Tín Việt. Kê khai thuế cho "
                            + "15 doanh nghiệp nhỏ, sử dụng MISA."),
                    "Kê khai thuế, MISA, Excel, hóa đơn điện tử",
                    List.of(),
                    true, List.of("J16:PVX")),
            new UngVien(1029, "Nghiêm Xuân Trường", "truong.nghiem@demo.local", 1999, "Hà Đông, Hà Nội",
                    "Nhân viên chăm sóc khách hàng",
                    "3 năm làm tổng đài chăm sóc khách hàng ngành viễn thông.",
                    "Cao đẳng Quản trị kinh doanh, Cao đẳng Thương mại Hà Nội (2017 - 2020).",
                    List.of("2020 - nay: Tổng đài viên, Trung tâm CSKH Viễn thông Kết Nối. Xử lý 80 cuộc gọi/ngày, "
                            + "điểm hài lòng khách hàng 4,7/5."),
                    "Chăm sóc khách hàng, xử lý khiếu nại, giao tiếp qua điện thoại",
                    List.of(),
                    true, List.of("J18:TC_PV", "J11:TC_SL", "J15:RUT_SL")),
            new UngVien(1030, "Võ Thị Ngọc Ánh", "anh.vo@demo.local", 2004, "Ninh Kiều, Cần Thơ",
                    "Sinh viên Marketing",
                    "Sinh viên năm 3 ngành Marketing, năng động, thích viết nội dung.",
                    "Sinh viên năm 3 ngành Marketing, Đại học Cần Thơ.",
                    List.of("Cộng tác viên fanpage câu lạc bộ Truyền thông của trường (2024 - nay)."),
                    "Viết nội dung mạng xã hội, Canva, chụp ảnh",
                    List.of("Giải Nhì cuộc thi Ý tưởng truyền thông sinh viên 2025."),
                    true, List.of("J13:PV2", "J14:NOP", "J06:TC_NOP", "J18:TC_SL")),
            new UngVien(1031, "Hà Đức Thắng", "thang.ha@demo.local", 1995, "Bắc Từ Liêm, Hà Nội",
                    "Lập trình viên Java",
                    "Tài khoản bị khóa do gửi hồ sơ rác hàng loạt.",
                    "Cử nhân Công nghệ thông tin.",
                    List.of("Không cung cấp."),
                    "Java",
                    List.of(),
                    false, List.of()),
            new UngVien(1032, "Lưu Thị Phương Thảo", "thao.luu@demo.local", 1996, "Hai Bà Trưng, Hà Nội",
                    "Business Analyst",
                    "4 năm làm BA cho dự án ngân hàng, mạnh về phân tích dữ liệu và SQL.",
                    "Cử nhân Hệ thống thông tin quản lý, Học viện Ngân hàng (2014 - 2018).",
                    List.of("2019 - nay: Business Analyst, Công ty Phần mềm Ngân hàng Thịnh Vượng. Viết tài liệu "
                            + "đặc tả, phân tích dữ liệu giao dịch bằng SQL, xây dựng báo cáo Power BI."),
                    "Phân tích nghiệp vụ, SQL, Power BI, Excel, BPMN, Jira",
                    List.of("Chứng chỉ IIBA ECBA."),
                    true, List.of("J09:DN", "J19:NOP")));
}
