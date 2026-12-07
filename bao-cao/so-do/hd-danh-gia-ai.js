// Bieu do hoat dong: Danh gia CV bang AI
// Theo DanhGiaAiHoSo.jsx, DanhGiaAiService.taoYeuCau, XuLyDanhGiaAiService.xuLy, GeminiService.danhGia
const { SoDo } = require('./lib-so-do');
const d = new SoDo();

d.lanes([
  { title: 'Nhân viên tuyển dụng', x: 0, w: 230 },
  { title: 'Hệ thống', x: 230, w: 430 },
  { title: 'Gemini API', x: 660, w: 160 },
], 0, 995);

const NV = 115, H1 = 380, H2 = 591, G = 740, BUS = 514;
const D = (id, x, y, t, w = 190, h = 64) => d.node(id, x, y, w, h, t, { shape: 'diamond', size: 13 });

d.node('S', NV, 58, 18, 18, null, { shape: 'start' });
d.node('A1', NV, 108, 190, 44, 'Mở chi tiết hồ sơ, bấm\nĐánh giá bằng AI');
D('D1', H1, 175, 'Đã có yêu cầu\nCHO_XU_LY?', 180);
d.node('B1', H1, 260, 220, 60, 'POST /danh-gia-ai: kiểm tra\nquyền phụ trách, CV đã có văn\nbản trích xuất, có bản chụp tin');
D('D2', H1, 340, 'Hợp lệ?', 120, 50);
d.node('B2', H1, 418, 220, 60, 'Tạo danh_gia_ai CHO_XU_LY,\nlưu bản chụp đầu vào (CV +\ntin), trả về 201 Created');
d.node('M', H1, 482, 26, 26, null, { shape: 'diamond' });
D('D3', H1, 550, 'Có quyền và đang\nCHO_XU_LY / THAT_BAI?', 236, 70);
d.node('B3', H1, 638, 230, 60, 'POST /danh-gia-ai/{id}/xu-ly:\nkhóa dòng, đặt DANG_XU_LY,\nghi tên mô hình, kết thúc giao dịch');
d.node('G1', G, 638, 136, 60, 'Đối chiếu CV với\nyêu cầu tin, sinh\nkết quả JSON');
D('D4', H1, 728, 'Gọi thành công, JSON\nđủ trường, điểm 0-100?', 220);
d.node('B4', H2, 728, 114, 60, 'Lưu THAT_BAI\nvà thông báo lỗi');
d.node('B5', H1, 810, 230, 60, 'Lưu điểm, nhận xét phù hợp,\nđiểm còn thiếu, JSON kết quả;\nđặt HOAN_THANH');
d.node('M2', H1, 868, 26, 26, null, { shape: 'diamond' });
d.node('B6', H1, 918, 200, 36, 'Trả về 200 OK kèm kết quả');
d.node('A2', NV, 905, 190, 76, 'Xem điểm (0 - 100),\nnhận xét phù hợp và\nđiểm còn thiếu; nếu\nTHAT_BAI có thể thử lại');
d.node('E', NV, 968, 22, 22, null, { shape: 'end' });
d.node('ERR', H2, 445, 114, 60, 'Trả về lỗi\n(403 / 500),\nhiển thị lỗi');
d.node('E2', H2, 515, 22, 22, null, { shape: 'end' });

d.arrow(['S', 'b'], ['A1', 't']);
d.arrow(['A1', 'r'], ['D1', 't'], { route: 'hv' });
d.arrow(['D1', 'b'], ['B1', 't'], { label: '[Chưa]', labelAt: [H1 + 28, 219] });
d.arrow(['D1', 'l'], ['M', 'l'], { via: [[250, 175], [250, 482]], label: '[Có]', labelAt: [250, 300] });
d.arrow(['B1', 'b'], ['D2', 't']);
d.arrow(['D2', 'b'], ['B2', 't'], { label: '[Có]', labelAt: [H1 + 20, 375] });
d.arrow(['B2', 'b'], ['M', 't']);
d.arrow(['M', 'b'], ['D3', 't']);
// Loi gom ve ERR
d.line([[440, 340], [BUS, 340], [BUS, 550], [498, 550]]);
d.arrow([BUS, 445], ['ERR', 'l']);
d.text(482, 329, '[Không]', { size: 13, bg: true });
d.text(547, 538, '[Không]', { size: 13, bg: true });
d.arrow(['D3', 'b'], ['B3', 't'], { label: '[Có]', labelAt: [H1 + 20, 595] });
d.arrow(['ERR', 'b'], ['E2', 't']);
d.arrow(['B3', 'r'], ['G1', 'l'], { label: 'gửi câu lệnh\n+ dữ liệu', labelAt: [583, 618], labelSize: 12 });
d.arrow(['G1', 'b'], ['D4', 't'], { via: [[G, 682], [H1, 682]] });
d.text(592, 671, 'văn bản phản hồi / lỗi', { size: 12, bg: true });
d.arrow(['D4', 'r'], ['B4', 'l'], { label: '[Không]', labelAt: [511, 716] });
d.arrow(['D4', 'b'], ['B5', 't'], { label: '[Có]', labelAt: [H1 + 20, 770] });
d.arrow(['B4', 'b'], ['M2', 'r'], { route: 'vh' });
d.arrow(['B5', 'b'], ['M2', 't']);
d.arrow(['M2', 'b'], ['B6', 't']);
d.arrow(['B6', 'l'], ['A2', 'r', 13]);
d.arrow(['A2', 'b'], ['E', 't']);

d.save(__dirname + '/hd-danh-gia-ai.svg');
