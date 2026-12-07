import { useEffect, useState } from "react";
import {
    Search,
    RefreshCw,
    Download,
    X,
    Mail,
    Phone,
    MapPin,
    CalendarDays,
    ChevronRight,
    Inbox,
} from "lucide-react";
import { api } from "../../services/apiClient";
import { dateTime } from "../../utils/format";
import usePhanTrang from "../../utils/usePhanTrang";
import PhanTrang from "../../components/common/PhanTrang";
import DanhGiaAiHoSo from "../../components/hr/DanhGiaAiHoSo";
import { TEN_TRANG_THAI_HO_SO as TEN_TRANG_THAI } from "../../components/hr/hrHangSo";
import { AnhDaiDien, NguoiUngTuyen, TheTrangThai } from "../../components/hr/HrChung";
import "./HoSoUngTuyenHr.css";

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

// Thu tu cac buoc chinh cua quy trinh, dung cho thanh tien do.
const CAC_BUOC = ["DA_NOP", "SANG_LOC", "PHONG_VAN", "DE_NGHI_TUYEN", "TRUNG_TUYEN"];

function NhanTrangThai({ value }) {
    return <TheTrangThai ma={value} ten={TEN_TRANG_THAI[value]} />;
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

    const pt = usePhanTrang(danhSachLoc, 10);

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

    const buocHienTai = hoSoChon ? CAC_BUOC.indexOf(hoSoChon.trangThai) : -1;

    return (
        <div className="hrhs-page">
            <div className="hrhs-heading hr-head">
                <div>
                    <h1>Hồ sơ ứng tuyển</h1>
                    <p>Quản lý ứng viên thuộc các tin tuyển dụng bạn phụ trách.</p>
                </div>

                <button
                    type="button"
                    className="hr-btn"
                    disabled={dangTai || dangLuu || dangTaiCv}
                    onClick={() => setLanTai((value) => value + 1)}
                >
                    <RefreshCw size={16} />
                    Làm mới
                </button>
            </div>

            {thongBao && (
                <div className="hr-alert hr-alert-success hrhs-message" role="status">
                    {thongBao}
                </div>
            )}

            {loi && (
                <div className="hr-alert hr-alert-error hrhs-message" role="alert">
                    {loi}
                </div>
            )}

            <div className={`hrhs-grid ${hoSoChon ? "has-detail" : ""}`}>
                <section className="hrhs-panel hrhs-list">
                    <div className="hrhs-filters">
                        <label className="hr-search hrhs-search">
                            <Search size={17} />
                            <input
                                aria-label="Tìm hồ sơ"
                                placeholder="Tìm tên, email, điện thoại hoặc vị trí..."
                                value={tuKhoa}
                                onChange={(event) => {
                                    setTuKhoa(event.target.value);
                                    pt.setTrang(0);
                                }}
                            />
                        </label>

                        <select
                            className="hr-control"
                            aria-label="Lọc theo tin tuyển dụng"
                            value={idTin}
                            onChange={(event) => {
                                setIdTin(event.target.value);
                                pt.setTrang(0);
                            }}
                        >
                            <option value="">Tất cả tin tuyển dụng</option>
                            {cacTin.map((tin) => (
                                <option key={tin.id} value={tin.id}>
                                    {tin.tieuDe} — #{tin.id}
                                </option>
                            ))}
                        </select>

                        <select
                            className="hr-control"
                            aria-label="Lọc theo trạng thái"
                            value={boLocTrangThai}
                            onChange={(event) => {
                                setBoLocTrangThai(event.target.value);
                                pt.setTrang(0);
                            }}
                        >
                            <option value="">Tất cả trạng thái</option>
                            {Object.entries(TEN_TRANG_THAI).map(([value, ten]) => (
                                <option key={value} value={value}>
                                    {ten}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="hrhs-count">
                        <strong>{danhSachLoc.length}</strong> hồ sơ
                        {danhSachLoc.length !== danhSach.length &&
                            ` (lọc từ ${danhSach.length})`}
                    </div>

                    {dangTai && danhSach.length === 0 ? (
                        <div className="hr-empty">Đang tải hồ sơ...</div>
                    ) : loi ? (
                        <div className="hr-empty">
                            <strong>Không tải được dữ liệu</strong>
                            <p>Bấm Làm mới để thử lại.</p>
                        </div>
                    ) : danhSachLoc.length === 0 ? (
                        <div className="hr-empty">
                            <span className="hr-empty-icon">
                                <Inbox size={22} />
                            </span>
                            <strong>Không có hồ sơ phù hợp</strong>
                            <p>Thử đổi từ khóa hoặc bộ lọc.</p>
                        </div>
                    ) : (
                        <>
                            <div className="hr-table-wrap">
                                <table className="hr-table hrhs-table">
                                    <thead>
                                        <tr>
                                            <th>Ứng viên</th>
                                            <th>Vị trí ứng tuyển</th>
                                            <th className="hrhs-col-date">Ngày nộp</th>
                                            <th>Trạng thái</th>
                                            <th className="hr-right">
                                                <span className="hrhs-sr">Thao tác</span>
                                            </th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {pt.phanTu.map((hoSo) => (
                                            <tr
                                                key={hoSo.idHoSoUngTuyen}
                                                className={
                                                    idChon === hoSo.idHoSoUngTuyen
                                                        ? "hrhs-selected"
                                                        : ""
                                                }
                                            >
                                                <td>
                                                    <NguoiUngTuyen
                                                        hoTen={hoSo.hoTen || `Ứng viên #${hoSo.idUngVien}`}
                                                        phu={hoSo.thuDienTu || "Chưa có email"}
                                                    />
                                                </td>
                                                <td>
                                                    <span className="hr-cell-strong">{hoSo.tieuDeTin}</span>
                                                    <span className="hr-cell-sub">
                                                        Hồ sơ #{hoSo.idHoSoUngTuyen} · Tin #{hoSo.idTinTuyenDung}
                                                    </span>
                                                </td>
                                                <td className="hr-nowrap hrhs-col-date">
                                                    {dateTime(hoSo.ngayNop)}
                                                </td>
                                                <td>
                                                    <NhanTrangThai value={hoSo.trangThai} />
                                                </td>
                                                <td className="hr-right">
                                                    <button
                                                        type="button"
                                                        className="hr-btn hr-btn-sm"
                                                        disabled={dangLuu || dangTaiCv}
                                                        onClick={() => moChiTiet(hoSo)}
                                                    >
                                                        Xem
                                                        <ChevronRight size={14} />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            <div className="hrhs-paging">
                                <PhanTrang {...pt} donVi="hồ sơ" />
                            </div>
                        </>
                    )}
                </section>

                {hoSoChon && (
                    <aside className="hrhs-panel hrhs-detail" aria-label="Chi tiết hồ sơ">
                        <div className="hrhs-detail-top">
                            <AnhDaiDien
                                hoTen={hoSoChon.hoTen || `Ứng viên #${hoSoChon.idUngVien}`}
                                lon
                            />
                            <div className="hrhs-detail-name">
                                <h2>
                                    {hoSoChon.hoTen || `Ứng viên #${hoSoChon.idUngVien}`}
                                </h2>
                                <p>{hoSoChon.tieuDeTin}</p>
                                <NhanTrangThai value={hoSoChon.trangThai} />
                            </div>
                            <button
                                type="button"
                                className="hr-btn hr-btn-icon hrhs-close"
                                aria-label="Đóng chi tiết"
                                disabled={dangLuu || dangTaiCv}
                                onClick={() => setIdChon(null)}
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <ol className="hrhs-steps" aria-label="Tiến độ hồ sơ">
                            {CAC_BUOC.map((buoc, index) => (
                                <li
                                    key={buoc}
                                    className={
                                        buocHienTai < 0
                                            ? ""
                                            : index < buocHienTai
                                              ? "done"
                                              : index === buocHienTai
                                                ? "current"
                                                : ""
                                    }
                                >
                                    <span />
                                    <small>{TEN_TRANG_THAI[buoc]}</small>
                                </li>
                            ))}
                        </ol>
                        {buocHienTai < 0 && (
                            <p className="hrhs-ended">
                                Hồ sơ đã kết thúc ở trạng thái “{TEN_TRANG_THAI[hoSoChon.trangThai]}”.
                            </p>
                        )}

                        <dl className="hrhs-info">
                            <div>
                                <dt><Mail size={15} /><span>Email</span></dt>
                                <dd>{hoSoChon.thuDienTu || "Chưa cập nhật"}</dd>
                            </div>
                            <div>
                                <dt><Phone size={15} /><span>Điện thoại</span></dt>
                                <dd>{hoSoChon.soDienThoai || "Chưa cập nhật"}</dd>
                            </div>
                            <div>
                                <dt><MapPin size={15} /><span>Địa chỉ</span></dt>
                                <dd>{hoSoChon.diaChi || "Chưa cập nhật"}</dd>
                            </div>
                            <div>
                                <dt><CalendarDays size={15} /><span>Ngày nộp</span></dt>
                                <dd>
                                    {dateTime(hoSoChon.ngayNop)}
                                    <small> · Hồ sơ #{hoSoChon.idHoSoUngTuyen}</small>
                                </dd>
                            </div>
                        </dl>

                        <button
                            type="button"
                            className="hr-btn hr-btn-block"
                            disabled={dangTaiCv || dangLuu}
                            onClick={taiCv}
                        >
                            <Download size={16} />
                            {dangTaiCv ? "Đang tải CV..." : "Tải CV đã nộp"}
                        </button>

                        <DanhGiaAiHoSo
                            key={hoSoChon.idHoSoUngTuyen}
                            idHoSo={hoSoChon.idHoSoUngTuyen}
                        />

                        <div className="hrhs-section">
                            <h3>Thư giới thiệu</h3>
                            <p className="hrhs-letter">
                                {hoSoChon.thuGioiThieu || "Ứng viên chưa viết thư giới thiệu."}
                            </p>
                        </div>

                        {loiChiTiet && (
                            <div className="hr-alert hr-alert-error hrhs-detail-error" role="alert">
                                {loiChiTiet}
                            </div>
                        )}

                        <form className="hrhs-section" onSubmit={luuTrangThai}>
                            <h3>Cập nhật trạng thái</h3>

                            {luaChonTrangThai.length === 0 ? (
                                <p className="hr-muted hrhs-small">
                                    Hồ sơ đã kết thúc quy trình, không thể chuyển trạng thái.
                                </p>
                            ) : (
                                <fieldset disabled={dangLuu || dangTai || dangTaiCv}>
                                    <label className="hr-field">
                                        <span>Trạng thái mới</span>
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

                                    <label className="hr-field">
                                        <span>Lý do / ghi chú</span>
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
                                        className="hr-btn hr-btn-primary hr-btn-block"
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
                                <p className="hr-muted hrhs-small">Đang tải lịch sử...</p>
                            ) : loiLichSu ? (
                                <p className="hrhs-error-text">{loiLichSu}</p>
                            ) : lichSu.length === 0 ? (
                                <p className="hr-muted hrhs-small">Chưa có lịch sử thay đổi.</p>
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
                                                {dateTime(item.ngayTao)}
                                                {" · Người thay đổi #"}
                                                {item.idNguoiThayDoi}
                                            </small>
                                            {item.lyDo && <p>{item.lyDo}</p>}
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </aside>
                )}
            </div>
        </div>
    );
}
