// Bieu do hoat dong: Nop ho so ung tuyen
// Theo NopHoSo.jsx, CvService.taiLenCv, HoSoUngTuyenService.taoHoSo
const { SoDo } = require('./lib-so-do');
const d = new SoDo();

d.lanes([{ title: 'Ứng viên', x: 0, w: 250 }, { title: 'Hệ thống', x: 250, w: 465 }], 0, 805);

const UV = 125, H1 = 415, H2 = 640;
const D = (id, x, y, t) => d.node(id, x, y, 178, 62, t, { shape: 'diamond', size: 13 });

d.node('S', UV, 58, 18, 18, null, { shape: 'start' });
d.node('A1', UV, 112, 180, 44, 'Mở chi tiết tin tuyển dụng,\nchọn Ứng tuyển');
d.node('B1', H1, 112, 190, 44, 'Tải chi tiết tin và\ndanh sách CV của ứng viên');
D('A2', UV, 190, 'Đã có CV\nphù hợp?');
d.node('A3', UV, 262, 180, 44, 'Chọn tệp CV PDF\nđể tải lên');
D('B2', H1, 262, 'Tệp hợp lệ? (.pdf,\n≤ 5 MB, %PDF-)');
d.node('B3', H1, 345, 200, 60, 'Lưu tệp vào uploads/cv,\ntrích xuất văn bản (PDFBox),\nlưu bản ghi cv');
d.node('M', UV, 410, 26, 26, null, { shape: 'diamond' });
d.node('A4', UV, 470, 180, 60, 'Chọn CV, nhập thư\ngiới thiệu, bấm\nGửi hồ sơ');
D('B4', H1, 470, 'Tin đang mở và\ncòn hạn nộp?');
D('B5', H1, 557, 'CV của ứng viên\nvà chưa bị ẩn?');
D('B6', H1, 644, 'Đã nộp vào\ntin này?');
d.node('B7', H1, 730, 200, 60, 'Tạo hồ sơ trạng thái DA_NOP,\nlưu bản chụp tin tuyển dụng,\ntrả về 201 Created');
d.node('A6', UV, 730, 180, 44, 'Xem thông báo\nnộp hồ sơ thành công');
d.node('E', UV, 780, 22, 22, null, { shape: 'end' });
d.node('ERR', H2, 600, 130, 76, 'Trả về lỗi\n(400 / 403),\nhiển thị\nthông báo lỗi');
d.node('E2', H2, 700, 22, 22, null, { shape: 'end' });

d.arrow(['S', 'b'], ['A1', 't']);
d.arrow(['A1', 'r'], ['B1', 'l']);
d.arrow(['B1', 'b'], ['A2', 'r'], { route: 'vh' });
d.arrow(['A2', 'b'], ['A3', 't'], { label: '[Chưa]', labelAt: [UV + 30, 228] });
d.arrow(['A2', 'l'], ['M', 'l'], { via: [[18, 190], [18, 410]], label: '[Có]', labelAt: [18, 300] });
d.arrow(['A3', 'r'], ['B2', 'l']);
d.arrow(['B2', 'b'], ['B3', 't'], { label: '[Có]', labelAt: [H1 + 20, 302] });
d.arrow(['B2', 'r'], ['ERR', 't'], { route: 'hv', label: '[Không]', labelAt: [H2 - 55, 251] });
d.arrow(['B3', 'b'], ['M', 'r'], { route: 'vh' });
d.arrow(['M', 'b'], ['A4', 't']);
d.arrow(['A4', 'r'], ['B4', 'l']);
d.arrow(['B4', 'b'], ['B5', 't'], { label: '[Có]', labelAt: [H1 + 20, 514] });
d.arrow(['B5', 'b'], ['B6', 't'], { label: '[Có]', labelAt: [H1 + 20, 601] });
d.arrow(['B6', 'b'], ['B7', 't'], { label: '[Chưa]', labelAt: [H1 + 26, 687] });
d.line([[504, 470], [548, 470], [548, 644], [504, 644]]);
d.line([[504, 557], [548, 557]]);
d.arrow([548, 600], ['ERR', 'l']);
d.text(526, 459, '[Không]', { size: 13, bg: true });
d.text(526, 546, '[Không]', { size: 13, bg: true });
d.text(526, 633, '[Rồi]', { size: 13, bg: true });
d.arrow(['ERR', 'b'], ['E2', 't']);
d.arrow(['B7', 'l'], ['A6', 'r']);
d.arrow(['A6', 'b'], ['E', 't']);

d.save(__dirname + '/hd-nop-ho-so.svg');
