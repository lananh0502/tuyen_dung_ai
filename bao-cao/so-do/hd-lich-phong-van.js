// Bieu do hoat dong: Quan ly lich phong van (tao, huy, hoan thanh)
// Theo LichPhongVanHr.jsx, LichPhongVanService.taoLich / huyLich / hoanThanhLich
const { SoDo } = require('./lib-so-do');
const d = new SoDo();

d.lanes([{ title: 'Nhân viên tuyển dụng', x: 0, w: 250 }, { title: 'Hệ thống', x: 250, w: 465 }], 0, 905);

const NV = 125, H1 = 415, H2 = 640, BUS = 548;
const D = (id, x, y, t, w = 200, h = 64) => d.node(id, x, y, w, h, t, { shape: 'diamond', size: 13 });

d.node('S', NV, 58, 18, 18, null, { shape: 'start' });
d.node('A1', NV, 125, 200, 76, 'Chọn hồ sơ, nhập vòng,\nthời gian, hình thức\n(trực tuyến / trực tiếp),\nngười phỏng vấn');
D('D1', H1, 125, 'Phụ trách tin và hồ\nsơ đang PHONG_VAN?');
D('D2', H1, 210, 'Kết thúc sau bắt đầu, có\nlink hoặc địa điểm?', 210);
D('D3', H1, 295, 'Vòng chưa có lịch, người\nPV là NV/QTV hoạt động?', 220);
D('D4', H1, 380, 'Trùng lịch người phỏng\nvấn hoặc ứng viên?');
d.node('B1', H1, 462, 220, 44, 'Lưu lịch trạng thái DA_LEN_LICH,\ntrả về 201 Created');
d.node('A2', NV, 462, 200, 44, 'Xem lịch đã tạo,\ntheo dõi buổi phỏng vấn');
D('D5', NV, 545, 'Thao tác\ntiếp theo?', 140, 56);
D('D6', 345, 650, 'Là người tạo hoặc\nQTV, lịch đang\nDA_LEN_LICH?', 180, 84);
D('D7', 590, 650, 'Là người PV hoặc QTV,\nđang DA_LEN_LICH, đã\nqua giờ kết thúc?', 210, 84);
d.node('B2', 345, 755, 160, 44, 'Đặt DA_HUY,\ntrả về 200 OK');
d.node('B3', 590, 755, 160, 44, 'Đặt HOAN_THANH,\ntrả về 200 OK');
d.node('A3', NV, 755, 200, 60, 'Xem trạng thái lịch;\nlịch HOAN_THANH được\nđánh giá phỏng vấn');
d.node('E', NV, 820, 22, 22, null, { shape: 'end' });
d.node('E3', 590, 820, 22, 22, null, { shape: 'end' });
d.node('ERR2', 467, 840, 150, 44, 'Trả về lỗi (403 / 400),\nhiển thị lỗi');
d.node('E4', 610 + 55, 840, 22, 22, null, { shape: 'end' });
d.node('ERR', H2, 250, 120, 76, 'Trả về lỗi\n(403 / 400 / 409),\nhiển thị\nthông báo lỗi');
d.node('E2', H2, 340, 22, 22, null, { shape: 'end' });

d.arrow(['S', 'b'], ['A1', 't']);
d.arrow(['A1', 'r'], ['D1', 'l']);
d.arrow(['D1', 'b'], ['D2', 't'], { label: '[Có]', labelAt: [H1 + 20, 167] });
d.arrow(['D2', 'b'], ['D3', 't'], { label: '[Có]', labelAt: [H1 + 20, 252] });
d.arrow(['D3', 'b'], ['D4', 't'], { label: '[Có]', labelAt: [H1 + 20, 337] });
d.arrow(['D4', 'b'], ['B1', 't'], { label: '[Không]', labelAt: [H1 + 30, 422] });
d.line([[515, 125], [BUS, 125], [BUS, 380], [515, 380]]);
d.line([[520, 210], [BUS, 210]]);
d.line([[525, 295], [BUS, 295]]);
d.arrow([BUS, 250], ['ERR', 'l']);
d.text(531, 114, '[Không]', { size: 13, bg: true });
d.text(531, 199, '[Không]', { size: 13, bg: true });
d.text(570, 284, '[Không]', { size: 13, bg: true, anchor: 'start' });
d.text(531, 369, '[Có]', { size: 13, bg: true });
d.arrow(['ERR', 'b'], ['E2', 't']);
d.arrow(['B1', 'l'], ['A2', 'r']);
d.arrow(['A2', 'b'], ['D5', 't']);
d.arrow(['D5', 'b'], ['D6', 't'], { via: [[NV, 590], [345, 590]], label: '[Hủy lịch]', labelAt: [NV + 45, 600] });
d.arrow(['D5', 'r'], ['D7', 't'], { route: 'hv', label: '[Hoàn thành]', labelAt: [300, 534] });
d.arrow(['D6', 'b'], ['B2', 't'], { label: '[Có]', labelAt: [345 + 20, 713] });
d.arrow(['D7', 'b'], ['B3', 't'], { label: '[Có]', labelAt: [590 + 20, 713] });
d.arrow(['B2', 'l'], ['A3', 'r']);
d.arrow(['A3', 'b'], ['E', 't']);
d.arrow(['B3', 'b'], ['E3', 't']);
d.arrow(['D6', 'r'], ['ERR2', 't'], { via: [[467, 650]] });
d.line([[485, 650], [467, 650]]);
d.text(461, 638, '[Không]', { size: 13, bg: true });
d.arrow(['ERR2', 'r'], ['E4', 'l']);

d.save(__dirname + '/hd-lich-phong-van.svg');
