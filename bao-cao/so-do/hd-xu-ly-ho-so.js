// Bieu do hoat dong: Xu ly ho so ung tuyen (chuyen trang thai)
// Theo HoSoUngTuyenHr.jsx, HoSoUngTuyenService.capNhatTrangThai / duocChuyenTrangThai
const { SoDo } = require('./lib-so-do');
const d = new SoDo();

d.lanes([{ title: 'Nhân viên tuyển dụng', x: 0, w: 250 }, { title: 'Hệ thống', x: 250, w: 465 }], 0, 760);

const NV = 125, H1 = 415, H2 = 640, BUS = 548;
const D = (id, x, y, t, w = 178) => d.node(id, x, y, w, 64, t, { shape: 'diamond', size: 13 });

d.node('S', NV, 58, 18, 18, null, { shape: 'start' });
d.node('A1', NV, 112, 190, 44, 'Mở trang\nHồ sơ ứng tuyển');
d.node('B1', H1, 112, 210, 60, 'Lấy hồ sơ thuộc các tin do\nnhân viên phụ trách\n(quản trị viên: tất cả)');
d.node('A2', NV, 195, 190, 60, 'Chọn hồ sơ, xem chi tiết,\ntải CV, xem đánh giá AI\nvà lịch sử trạng thái');
d.node('A3', NV, 275, 190, 44, 'Chọn trạng thái mới,\nnhập lý do, bấm Lưu');
D('B2', H1, 275, 'Phụ trách tin này\n(hoặc là QTV)?');
D('B3', H1, 360, 'Khác trạng thái cũ và\nđúng bảng chuyển?', 190);
D('B4', H1, 445, 'Đề nghị tuyển khi còn\nlịch DA_LEN_LICH?', 200);
D('B5', H1, 530, 'Trạng thái mới\nlà TU_CHOI?');
d.node('B6', H2, 530, 120, 60, 'Hủy các lịch\nDA_LEN_LICH\ncòn lại');
d.node('M', H1, 600, 26, 26, null, { shape: 'diamond' });
d.node('B7', H1, 670, 230, 76, 'Cập nhật trạng thái hồ sơ,\nghi lich_su_trang_thai\n(cũ, mới, người đổi, lý do),\ntrả về 200 OK');
d.node('A4', NV, 670, 190, 44, 'Xem trạng thái mới\nvà lịch sử cập nhật');
d.node('E', NV, 730, 22, 22, null, { shape: 'end' });
d.node('ERR', H2, 360, 120, 60, 'Trả về lỗi\n(403 / 400),\nhiển thị lỗi');
d.node('E2', H2, 430, 22, 22, null, { shape: 'end' });

d.arrow(['S', 'b'], ['A1', 't']);
d.arrow(['A1', 'r'], ['B1', 'l']);
d.arrow(['B1', 'b'], ['A2', 'r'], { route: 'vh' });
d.arrow(['A2', 'b'], ['A3', 't']);
d.arrow(['A3', 'r'], ['B2', 'l']);
d.arrow(['B2', 'b'], ['B3', 't'], { label: '[Có]', labelAt: [H1 + 20, 318] });
d.arrow(['B3', 'b'], ['B4', 't'], { label: '[Có]', labelAt: [H1 + 20, 403] });
d.arrow(['B4', 'b'], ['B5', 't'], { label: '[Không]', labelAt: [H1 + 30, 488] });
// Nhanh loi gom vao truc doc BUS
d.line([[504, 275], [BUS, 275], [BUS, 445], [515, 445]]);
d.line([[510, 360], [BUS, 360]]);
d.arrow([BUS, 360], ['ERR', 'l']);
d.text(526, 264, '[Không]', { size: 13, bg: true });
d.text(527, 349, '[Không]', { size: 13, bg: true });
d.text(531, 434, '[Có]', { size: 13, bg: true });
d.arrow(['ERR', 'b'], ['E2', 't']);
d.arrow(['B5', 'r'], ['B6', 'l'], { label: '[Có]', labelAt: [541, 519], labelBg: true });
d.arrow(['B5', 'b'], ['M', 't'], { label: '[Không]', labelAt: [H1 + 30, 576] });
d.arrow(['B6', 'b'], ['M', 'r'], { route: 'vh' });
d.arrow(['M', 'b'], ['B7', 't']);
d.arrow(['B7', 'l'], ['A4', 'r']);
d.arrow(['A4', 'b'], ['E', 't']);

d.save(__dirname + '/hd-xu-ly-ho-so.svg');
