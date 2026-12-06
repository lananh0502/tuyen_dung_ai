import { useEffect, useState } from "react";
import { Search, RefreshCw, Download, X } from "lucide-react";
import { api } from "../../services/apiClient";
import "./HoSoUngTuyenHr.css";
import DanhGiaAiHoSo from "../../components/hr/DanhGiaAiHoSo";
const TEN_TRANG_THAI = {
    DA_NOP: "Đã nộp",
    SANG_LOC: "Sàng lọc",
    PHONG_VAN: "Phỏng vấn",
    DE_NGHI_TUYEN: "Đề nghị tuyển",
    TRUNG_TUYEN: "Trúng tuyển",
    TU_CHOI: "Từ chối",
    DA_RUT: "Đã rút",
};

// Khop quy tac chuyen trang thai trong backend.
const CHUYEN_TRANG_THAI = {
    DA_NOP: ["SANG_LOC", "TU_CHOI"],
    SANG_LOC: ["PHONG_VAN", "TU_CHOI"],
    PHONG_VAN: ["DE_NGHI_TUYEN", "TU_CHOI"],
    DE_NGHI_TUYEN: ["TRUNG_TUYEN", "TU_CHOI"],
    TRUNG_TUYEN: [],
    TU_CHOI: [],
    DA_RUT: [],
};

function ngayGio(value) {
    if (!value) return "—";

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "—";

    return date.toLocaleString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
}

function NhanTrangThai({ value }) {
    return (
        <span className={`hrhs-status hrhs-status-${value}`}>
            {TEN_TRANG_THAI[value] || value}
        </span>
    );
}

export default function HoSoUngTuyenHr() {
    const [danhSach, setDanhSach] = useState([]);
    const [dangTai, setDangTai] = useState(true);
    const [loi, setLoi] = useState("");
    const [thongBao, setThongBao] = useState("");
    const [lanTai, setLanTai] = useState(0);

    const [tuKhoa, setTuKhoa] = useState("");
    const [idTin, setIdTin] = useState("");
    const [boLocTrangThai, setBoLocTrangThai] = useState("");

    const [idChon, setIdChon] = useState(null);
    const [trangThaiMoi, setTrangThaiMoi] = useState("");
    const [lyDo, setLyDo] = useState("");
    const [dangLuu, setDangLuu] = useState(false);
    const [dangTaiCv, setDangTaiCv] = useState(false);
    const [loiChiTiet, setLoiChiTiet] = useState("");

    const [lichSu, setLichSu] = useState([]);
    const [dangTaiLichSu, setDangTaiLichSu] = useState(false);
    const [loiLichSu, setLoiLichSu] = useState("");

    useEffect(() => {
        const controller = new AbortController();

        async function taiDanhSach() {
            setDangTai(true);
            setLoi("");

            try {
                const data = await api("/ho-so-ung-tuyen", {
                    signal: controller.signal,
                });

                if (!Array.isArray(data)) {
                    throw new Error("Dữ liệu danh sách hồ sơ không hợp lệ.");
                }

                setDanhSach(data);
            } catch (error) {
                if (!controller.signal.aborted) {
                    setLoi(error.message || "Không tải được hồ sơ.");
                }
            } finally {
                if (!controller.signal.aborted) setDangTai(false);
            }
        }

        taiDanhSach();
        return () => controller.abort();
    }, [lanTai]);

    useEffect(() => {
        if (idChon === null) return;

        const controller = new AbortController();

        async function taiLichSu() {
            setDangTaiLichSu(true);

            try {
                const data = await api(
                    `/ho-so-ung-tuyen/${idChon}/lich-su`,
                    { signal: controller.signal }
                );

                if (!Array.isArray(data)) {
                    throw new Error("Dữ liệu lịch sử không hợp lệ.");
                }

                setLichSu(data);
            } catch (error) {
                if (!controller.signal.aborted) {
                    setLoiLichSu(error.message || "Không tải được lịch sử.");
                }
            } finally {
                if (!controller.signal.aborted) setDangTaiLichSu(false);
            }
        }

        taiLichSu();
        return () => {
            controller.abort();
            // Xoa lich su cu truoc khi chon ho so khac hoac tai lai
            setLichSu([]);
            setLoiLichSu("");
        };
    }, [idChon, lanTai]);

    const hoSoChon = danhSach.find(
        (hoSo) => hoSo.idHoSoUngTuyen === idChon
    );

    const cacTin = Array.from(
        new Map(
            danhSach.map((hoSo) => [
                hoSo.idTinTuyenDung,
                {
                    id: hoSo.idTinTuyenDung,
                    tieuDe: hoSo.tieuDeTin,
                },
            ])
        ).values()
    );

    const danhSachLoc = danhSach.filter((hoSo) => {
        const keyword = tuKhoa.trim().toLocaleLowerCase("vi-VN");

        const noiDung = [
            hoSo.hoTen,
            hoSo.thuDienTu,
            hoSo.soDienThoai,
            hoSo.tieuDeTin,
            hoSo.idHoSoUngTuyen,
            hoSo.idUngVien,
        ]
            .join(" ")
            .toLocaleLowerCase("vi-VN");

        return (
            (!keyword || noiDung.includes(keyword)) &&
            (!idTin || String(hoSo.idTinTuyenDung) === idTin) &&
            (!boLocTrangThai || hoSo.trangThai === boLocTrangThai)
        );
    });

    function moChiTiet(hoSo) {
        setIdChon(hoSo.idHoSoUngTuyen);
        setTrangThaiMoi("");
        setLyDo("");
        setLoiChiTiet("");
    }

    async function luuTrangThai(event) {
        event.preventDefault();

        if (!hoSoChon || !trangThaiMoi || dangLuu) return;

        const idHoSo = hoSoChon.idHoSoUngTuyen;

        setDangLuu(true);
        setLoiChiTiet("");
        setThongBao("");

        try {
            await api(`/ho-so-ung-tuyen/${idHoSo}/trang-thai`, {
                method: "PATCH",
                body: {
                    trangThai: trangThaiMoi,
                    lyDo: lyDo.trim(),
                },
            });

            setDanhSach((hienTai) =>
                hienTai.map((hoSo) =>
                    hoSo.idHoSoUngTuyen === idHoSo
                        ? { ...hoSo, trangThai: trangThaiMoi }
                        : hoSo
                )
            );

            setThongBao(`Đã cập nhật trạng thái hồ sơ #${idHoSo}.`);
            setTrangThaiMoi("");
            setLyDo("");
            setLanTai((value) => value + 1);
        } catch (error) {
            setLoiChiTiet(error.message || "Không cập nhật được trạng thái.");
        } finally {
            setDangLuu(false);
        }
    }

    async function taiCv() {
        if (!hoSoChon || dangTaiCv) return;

        setDangTaiCv(true);
        setLoiChiTiet("");

        try {
            const blob = await api(
                `/ho-so-ung-tuyen/${hoSoChon.idHoSoUngTuyen}/cv/tai-xuong`,
                { responseType: "blob" }
            );

            if (!(blob instanceof Blob)) {
                throw new Error(
                    "apiClient chưa hỗ trợ tải file bằng responseType: blob."
                );
            }

            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");

            link.href = url;
            link.download = `CV-ho-so-${hoSoChon.idHoSoUngTuyen}.pdf`;

            document.body.appendChild(link);
            link.click();
            link.remove();

            window.setTimeout(() => URL.revokeObjectURL(url), 1000);
        } catch (error) {
            setLoiChiTiet(error.message || "Không tải được CV.");
        } finally {
            setDangTaiCv(false);
        }
    }

    const luaChonTrangThai = hoSoChon
        ? CHUYEN_TRANG_THAI[hoSoChon.trangThai] || []
        : [];

    return (
        <div className="hrhs-page">
            <div className="hrhs-heading">
                <div>
                    <h1>Hồ sơ ứng tuyển</h1>
                    <p>Quản lý ứng viên thuộc các tin tuyển dụng bạn phụ trách.</p>
                </div>

                <button
                    type="button"
                    className="hrhs-button hrhs-outline"
                    disabled={dangTai || dangLuu || dangTaiCv}
                    onClick={() => setLanTai((value) => value + 1)}
                >
                    <RefreshCw size={17} />
                    Làm mới
                </button>
            </div>

            {thongBao && (
                <div className="hrhs-message hrhs-success" role="status">
                    {thongBao}
                </div>
            )}

            {loi && (
                <div className="hrhs-message hrhs-error" role="alert">
                    {loi}
                </div>
            )}

            <div className={`hrhs-grid ${hoSoChon ? "has-detail" : ""}`}>
                <section className="hrhs-panel">
                    <div className="hrhs-panel-title">
                        <h2>Danh sách ứng tuyển</h2>
                        <span>{danhSachLoc.length} hồ sơ</span>
                    </div>

                    <div className="hrhs-filters">
                        <label className="hrhs-search">
                            <Search size={18} />
                            <input
                                aria-label="Tìm hồ sơ"
                                placeholder="Tìm tên, email, điện thoại hoặc vị trí..."
                                value={tuKhoa}
                                onChange={(event) => setTuKhoa(event.target.value)}
                            />
                        </label>

                        <select
                            aria-label="Lọc theo tin tuyển dụng"
                            value={idTin}
                            onChange={(event) => setIdTin(event.target.value)}
                        >
                            <option value="">Tất cả tin tuyển dụng</option>
                            {cacTin.map((tin) => (
                                <option key={tin.id} value={tin.id}>
                                    {tin.tieuDe} — #{tin.id}
                                </option>
                            ))}
                        </select>

                        <select
                            aria-label="Lọc theo trạng thái"
                            value={boLocTrangThai}
                            onChange={(event) => setBoLocTrangThai(event.target.value)}
                        >
                            <option value="">Tất cả trạng thái</option>
                            {Object.entries(TEN_TRANG_THAI).map(([value, ten]) => (
                                <option key={value} value={value}>
                                    {ten}
                                </option>
                            ))}
                        </select>
                    </div>

                    {dangTai ? (
                        <div className="hrhs-empty">Đang tải hồ sơ...</div>
                    ) : loi ? (
                        <div className="hrhs-empty">
                            Không tải được dữ liệu. Bấm Làm mới để thử lại.
                        </div>
                    ) : danhSachLoc.length === 0 ? (
                        <div className="hrhs-empty">
                            Không có hồ sơ phù hợp.
                        </div>
                    ) : (
                        <div className="hrhs-table-wrap">
                            <table className="hrhs-table">
                                <thead>
                                    <tr>
                                        <th>Ứng viên</th>
                                        <th>Vị trí ứng tuyển</th>
                                        <th>Ngày nộp</th>
                                        <th>Trạng thái</th>
                                        <th>Thao tác</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {danhSachLoc.map((hoSo) => (
                                        <tr
                                            key={hoSo.idHoSoUngTuyen}
                                            className={
                                                idChon === hoSo.idHoSoUngTuyen
                                                    ? "hrhs-selected"
                                                    : ""
                                            }
                                        >
                                            <td>
                                                <strong>
                                                    {hoSo.hoTen || `Ứng viên #${hoSo.idUngVien}`}
                                                </strong>
                                                <small>{hoSo.thuDienTu || "Chưa có email"}</small>
                                                <small>Hồ sơ #{hoSo.idHoSoUngTuyen}</small>
                                            </td>
                                            <td>
                                                <strong>{hoSo.tieuDeTin}</strong>
                                                <small>Tin tuyển dụng #{hoSo.idTinTuyenDung}</small>
                                            </td>
                                            <td>{ngayGio(hoSo.ngayNop)}</td>
                                            <td>
                                                <NhanTrangThai value={hoSo.trangThai} />
                                            </td>
                                            <td>
                                                <button
                                                    type="button"
                                                    className="hrhs-button hrhs-outline hrhs-small"
                                                    disabled={dangLuu || dangTaiCv}
                                                    onClick={() => moChiTiet(hoSo)}
                                                >
                                                    Xem hồ sơ
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>

                {hoSoChon && (
                    <aside className="hrhs-panel hrhs-detail">
                        <div className="hrhs-panel-title">
                            <h2>Chi tiết hồ sơ</h2>
                            <button
                                type="button"
                                className="hrhs-close"
                                aria-label="Đóng chi tiết"
                                disabled={dangLuu || dangTaiCv}
                                onClick={() => setIdChon(null)}
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="hrhs-person">
                            <div className="hrhs-person-icon">
                                #{hoSoChon.idUngVien}
                            </div>
                            <h3>
                                {hoSoChon.hoTen || `Ứng viên #${hoSoChon.idUngVien}`}
                            </h3>
                        </div>

                        <dl className="hrhs-info">
                            <div>
                                <dt>Email</dt>
                                <dd>{hoSoChon.thuDienTu || "Chưa cập nhật"}</dd>
                            </div>

                            <div>
                                <dt>Điện thoại</dt>
                                <dd>{hoSoChon.soDienThoai || "Chưa cập nhật"}</dd>
                            </div>

                            <div>
                                <dt>Địa chỉ</dt>
                                <dd>{hoSoChon.diaChi || "Chưa cập nhật"}</dd>
                            </div>
                            <div>
                                <dt>Mã hồ sơ</dt>
                                <dd>#{hoSoChon.idHoSoUngTuyen}</dd>
                            </div>
                            <div>
                                <dt>Ngày nộp</dt>
                                <dd>{ngayGio(hoSoChon.ngayNop)}</dd>
                            </div>
                            <div>
                                <dt>Trạng thái</dt>
                                <dd><NhanTrangThai value={hoSoChon.trangThai} /></dd>
                            </div>
                        </dl>

                        <button
                            type="button"
                            className="hrhs-button hrhs-outline hrhs-full"
                            disabled={dangTaiCv || dangLuu}
                            onClick={taiCv}
                        >
                            <Download size={17} />
                            {dangTaiCv ? "Đang tải CV..." : "Tải CV đã nộp"}
                        </button>

                        <div className="hrhs-section">
                            <h3>Thư giới thiệu</h3>
                            <p className="hrhs-letter">
                                {hoSoChon.thuGioiThieu || "Ứng viên chưa viết thư giới thiệu."}
                            </p>
                        </div>

                        {loiChiTiet && (
                            <div className="hrhs-message hrhs-error" role="alert">
                                {loiChiTiet}
                            </div>
                        )}

                        <form className="hrhs-section" onSubmit={luuTrangThai}>
                            <h3>Cập nhật trạng thái</h3>

                            {luaChonTrangThai.length === 0 ? (
                                <p className="hrhs-muted">
                                    Hồ sơ đã kết thúc quy trình, không thể chuyển trạng thái.
                                </p>
                            ) : (
                                <fieldset disabled={dangLuu || dangTai || dangTaiCv}>
                                    <label>
                                        Trạng thái mới
                                        <select
                                            required
                                            value={trangThaiMoi}
                                            onChange={(event) =>
                                                setTrangThaiMoi(event.target.value)
                                            }
                                        >
                                            <option value="">Chọn trạng thái</option>
                                            {luaChonTrangThai.map((value) => (
                                                <option key={value} value={value}>
                                                    {TEN_TRANG_THAI[value]}
                                                </option>
                                            ))}
                                        </select>
                                    </label>

                                    <label>
                                        Lý do / ghi chú
                                        <textarea
                                            rows={3}
                                            maxLength={2000}
                                            placeholder="Nhập lý do thay đổi trạng thái..."
                                            value={lyDo}
                                            onChange={(event) => setLyDo(event.target.value)}
                                        />
                                    </label>

                                    <button
                                        type="submit"
                                        className="hrhs-button hrhs-primary hrhs-full"
                                        disabled={!trangThaiMoi}
                                    >
                                        {dangLuu ? "Đang lưu..." : "Lưu thay đổi"}
                                    </button>
                                </fieldset>
                            )}
                        </form>

                        <div className="hrhs-section">
                            <h3>Lịch sử trạng thái</h3>

                            {dangTaiLichSu ? (
                                <p className="hrhs-muted">Đang tải lịch sử...</p>
                            ) : loiLichSu ? (
                                <p className="hrhs-error-text">{loiLichSu}</p>
                            ) : lichSu.length === 0 ? (
                                <p className="hrhs-muted">Chưa có lịch sử thay đổi.</p>
                            ) : (
                                <ul className="hrhs-history">
                                    {lichSu.map((item) => (
                                        <li key={item.idLichSuTrangThai}>
                                            <strong>
                                                {TEN_TRANG_THAI[item.trangThaiCu] || "Khởi tạo"}
                                                {" → "}
                                                {TEN_TRANG_THAI[item.trangThaiMoi] ||
                                                    item.trangThaiMoi}
                                            </strong>
                                            <small>
                                                {ngayGio(item.ngayTao)}
                                                {" · Người thay đổi #"}
                                                {item.idNguoiThayDoi}
                                            </small>
                                            {item.lyDo && <p>{item.lyDo}</p>}
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                        <DanhGiaAiHoSo
                            key={hoSoChon.idHoSoUngTuyen}
                            idHoSo={hoSoChon.idHoSoUngTuyen}
                        />
                    </aside>
                )}
        </div>
        </div >
    );
}