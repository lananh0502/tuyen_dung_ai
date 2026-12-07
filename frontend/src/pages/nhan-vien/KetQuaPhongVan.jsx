import { useEffect, useRef, useState } from "react";
import {
    ClipboardCheck,
    RefreshCw,
    Send,
    Clock,
    MapPin,
    Video,
    CircleCheck,
    MousePointerClick,
} from "lucide-react";
import { api } from "../../services/apiClient";
import { useAuth } from "../../contexts/useAuth";
import { dateTime, gio, ngay } from "../../utils/format";
import usePhanTrang from "../../utils/usePhanTrang";
import PhanTrang from "../../components/common/PhanTrang";
import { AnhDaiDien, NguoiUngTuyen, TheTrangThai } from "../../components/hr/HrChung";
import "./KetQuaPhongVan.css";

const KET_LUAN = {
    DAT: "Đạt",
    KHONG_DAT: "Không đạt",
    CAN_CAN_NHAC: "Cần cân nhắc",
};

const CAC_DIEM = [
    ["diemChuyenMon", "Chuyên môn"],
    ["diemGiaoTiep", "Giao tiếp"],
    ["diemThaiDo", "Thái độ"],
];

const dinhDangDiem = new Intl.NumberFormat("vi-VN", {
    maximumFractionDigits: 2,
});
function CongBoKetQua({ item, onDaCongBo }) {
    const khoa = useRef(false);
    const [loiNhan, setLoiNhan] = useState("");
    const [dangGui, setDangGui] = useState(false);
    const [loi, setLoi] = useState("");

    async function congBo(event) {
        event.preventDefault();

        if (khoa.current || item.ngayCongBo) return;

        const noiDung = loiNhan.trim();

        if (!noiDung || noiDung.length > 5000) {
            setLoi("Nhập lời nhắn từ 1 đến 5000 ký tự.");
            return;
        }

        khoa.current = true;
        setDangGui(true);
        setLoi("");

        try {
            const ketQua = await api(
                `/danh-gia-phong-van/${item.idDanhGiaPhongVan}/cong-bo`,
                {
                    method: "PATCH",
                    body: { loiNhanUngVien: noiDung },
                }
            );

            if (!ketQua?.ngayCongBo) {
                throw new Error(
                    "Chưa nhận được thông tin công bố. Hãy làm mới đánh giá để kiểm tra."
                );
            }

            onDaCongBo(ketQua);
        } catch (error) {
            setLoi(
                error.message ||
                "Không công bố được kết quả. Hãy làm mới đánh giá để kiểm tra."
            );
        } finally {
            khoa.current = false;
            setDangGui(false);
        }
    }

    if (item.ngayCongBo) {
        return (
            <div className="kqpv-publication kqpv-published">
                <div className="kqpv-row">
                    <strong>
                        <CircleCheck size={16} />
                        Đã công bố cho ứng viên
                    </strong>
                    <small className="kqpv-note">
                        {dateTime(item.ngayCongBo)}
                    </small>
                </div>

                <p className="kqpv-comment">{item.loiNhanUngVien}</p>
            </div>
        );
    }

    return (
        <form className="kqpv-publication" onSubmit={congBo}>
            <h3>Công bố kết quả cho ứng viên</h3>

            <p className="kqpv-note">
                Ứng viên sẽ thấy kết luận “
                {KET_LUAN[item.ketLuan] || item.ketLuan}
                ” và lời nhắn bên dưới. Điểm chấm và nhận xét nội bộ được giữ riêng.
            </p>

            {loi && (
                <p className="kqpv-error" role="alert">
                    {loi}
                </p>
            )}

            <label className="hr-field">
                <span>Lời nhắn cho ứng viên *</span>
                <textarea
                    required
                    rows={4}
                    maxLength={5000}
                    value={loiNhan}
                    disabled={dangGui}
                    onChange={(event) => setLoiNhan(event.target.value)}
                    placeholder="Cảm ơn bạn đã tham gia phỏng vấn. Chúng tôi..."
                />
            </label>

            <div className="kqpv-row">
                <small className="kqpv-note">
                    {loiNhan.length}/5000 ký tự
                </small>

                <button
                    type="submit"
                    className="hr-btn hr-btn-primary"
                    disabled={dangGui || !loiNhan.trim()}
                >
                    <Send size={15} />
                    {dangGui ? "Đang công bố..." : "Công bố kết quả"}
                </button>
            </div>
        </form>
    );
}
function ChiTietDanhGia({ lich, hoSo, user }) {
    const khoa = useRef(false);

    const [danhGia, setDanhGia] = useState([]);
    const [dangTai, setDangTai] = useState(true);
    const [dangLuu, setDangLuu] = useState(false);
    const [loi, setLoi] = useState("");
    const [loiForm, setLoiForm] = useState("");
    const [thongBao, setThongBao] = useState("");
    const [lanTai, setLanTai] = useState(0);

    const [form, setForm] = useState({
        diemChuyenMon: "",
        diemGiaoTiep: "",
        diemThaiDo: "",
        nhanXet: "",
        ketLuan: "",
    });

    useEffect(() => {
        const controller = new AbortController();

        async function taiDanhGia() {
            setDangTai(true);
            setLoi("");

            try {
                const data = await api(
                    `/ho-so-ung-tuyen/${lich.idHoSoUngTuyen}/danh-gia-phong-van`,
                    { signal: controller.signal }
                );

                if (!Array.isArray(data)) {
                    throw new Error("Dữ liệu đánh giá không hợp lệ.");
                }

                setDanhGia(
                    data
                        .filter(
                            (item) =>
                                String(item.idLichPhongVan) ===
                                String(lich.idLichPhongVan)
                        )
                        .sort(
                            (a, b) =>
                                Number(b.idDanhGiaPhongVan) -
                                Number(a.idDanhGiaPhongVan)
                        )
                );
            } catch (error) {
                if (!controller.signal.aborted) {
                    setLoi(error.message || "Không tải được đánh giá.");
                }
            } finally {
                if (!controller.signal.aborted) setDangTai(false);
            }
        }

        taiDanhGia();
        return () => controller.abort();
    }, [lich.idHoSoUngTuyen, lich.idLichPhongVan, lanTai]);

    const daDanhGia = danhGia.some(
        (item) =>
            String(item.idNguoiDanhGia) === String(user.idNguoiDung)
    );

    const laNguoiPhongVan =
        String(lich.idNguoiPhongVan) === String(user.idNguoiDung);

    function capNhat(event) {
        const { name, value } = event.target;
        setForm((cu) => ({ ...cu, [name]: value }));
    }

    async function luuDanhGia(event) {
        event.preventDefault();

        if (khoa.current || dangTai || loi || daDanhGia) return;

        setLoiForm("");
        setThongBao("");

        const body = {
            idLichPhongVan: Number(lich.idLichPhongVan),
            nhanXet: form.nhanXet.trim(),
            ketLuan: form.ketLuan,
        };

        for (const [ten, nhan] of CAC_DIEM) {
            const value = form[ten].trim();
            const diem = Number(value);

            if (
                !value ||
                !Number.isFinite(diem) ||
                diem < 0 ||
                diem > 10 ||
                !/^\d+(\.\d{1,2})?$/.test(value)
            ) {
                setLoiForm(
                    `Điểm ${nhan.toLowerCase()} phải từ 0 đến 10, tối đa 2 chữ số thập phân.`
                );
                return;
            }

            body[ten] = diem;
        }

        if (!body.nhanXet) {
            setLoiForm("Vui lòng nhập nhận xét.");
            return;
        }

        if (!Object.hasOwn(KET_LUAN, body.ketLuan)) {
            setLoiForm("Vui lòng chọn kết luận.");
            return;
        }

        khoa.current = true;
        setDangLuu(true);

        try {
            const moi = await api("/danh-gia-phong-van", {
                method: "POST",
                body,
            });

            if (!moi?.idDanhGiaPhongVan) {
                throw new Error("API chưa trả thông tin đánh giá hợp lệ.");
            }

            setDanhGia((cu) => [
                moi,
                ...cu.filter(
                    (item) =>
                        item.idDanhGiaPhongVan !== moi.idDanhGiaPhongVan
                ),
            ]);

            setThongBao("Đã lưu đánh giá phỏng vấn.");
        } catch (error) {
            setLoiForm(error.message || "Không lưu được đánh giá.");
            // Kiem tra lai de tranh nop trung neu server da luu.
            setLanTai((value) => value + 1);
        } finally {
            khoa.current = false;
            setDangLuu(false);
        }
    }

    const trucTuyen = lich.hinhThuc === "TRUC_TUYEN";
    const hoTen = hoSo?.hoTen || `Hồ sơ #${lich.idHoSoUngTuyen}`;

    return (
        <div className="kqpv-detail">
            <section className="kqpv-box kqpv-summary">
                <AnhDaiDien hoTen={hoTen} lon />
                <div className="kqpv-summary-main">
                    <h2>{hoTen}</h2>
                    <p>{hoSo?.tieuDeTin || "Chưa có thông tin vị trí"}</p>
                    <div className="kqpv-chips">
                        <span>Vòng {lich.soVong}</span>
                        <span>Lịch #{lich.idLichPhongVan}</span>
                        <span>
                            <Clock size={13} />
                            {dateTime(lich.thoiGianBatDau)} – {gio(lich.thoiGianKetThuc)}
                        </span>
                        <span>
                            {trucTuyen ? <Video size={13} /> : <MapPin size={13} />}
                            {trucTuyen ? "Trực tuyến" : "Trực tiếp"}
                        </span>
                    </div>
                </div>
            </section>

            <section className="kqpv-box">
                <div className="kqpv-row kqpv-box-head">
                    <h2>Đánh giá đã lưu</h2>
                    <button
                        type="button"
                        className="hr-btn hr-btn-sm"
                        disabled={dangTai || dangLuu}
                        onClick={() => setLanTai((value) => value + 1)}
                    >
                        <RefreshCw size={14} /> Làm mới
                    </button>
                </div>

                {loi && <p className="kqpv-error" role="alert">{loi}</p>}
                {thongBao && (
                    <p className="kqpv-success" role="status">{thongBao}</p>
                )}

                {dangTai ? (
                    <p className="kqpv-note">Đang tải đánh giá...</p>
                ) : !loi && danhGia.length === 0 ? (
                    <p className="kqpv-note kqpv-none">Buổi phỏng vấn chưa có đánh giá.</p>
                ) : (
                    danhGia.map((item) => {
                        const diemTb =
                            CAC_DIEM.reduce((tong, [ten]) => tong + Number(item[ten] || 0), 0) /
                            CAC_DIEM.length;

                        return (
                            <article
                                className="kqpv-result"
                                key={item.idDanhGiaPhongVan}
                            >
                                <div className="kqpv-result-head">
                                    <div className="kqpv-avg">
                                        <strong>{dinhDangDiem.format(diemTb)}</strong>
                                        <span>Điểm TB / 10</span>
                                    </div>
                                    <div className="kqpv-result-title">
                                        <TheTrangThai
                                            ma={item.ketLuan}
                                            ten={KET_LUAN[item.ketLuan]}
                                        />
                                        <small className="kqpv-note">
                                            Đánh giá #{item.idDanhGiaPhongVan}
                                            {" · Người đánh giá #"}
                                            {item.idNguoiDanhGia}
                                            {" · "}
                                            {dateTime(item.ngayTao)}
                                        </small>
                                    </div>
                                </div>

                                <div className="kqpv-scores">
                                    {CAC_DIEM.map(([ten, nhan]) => (
                                        <div key={ten}>
                                            <div className="kqpv-score-label">
                                                <span>{nhan}</span>
                                                <strong>
                                                    {dinhDangDiem.format(Number(item[ten]))}{" "}
                                                    <small>/ 10</small>
                                                </strong>
                                            </div>
                                            <div className="kqpv-meter">
                                                <span
                                                    style={{
                                                        width: `${Math.min(100, Math.max(0, Number(item[ten]) * 10))}%`,
                                                    }}
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <p className="kqpv-comment">{item.nhanXet}</p>

                                <CongBoKetQua
                                    item={item}
                                    onDaCongBo={(ketQua) => {
                                        setDanhGia((cu) =>
                                            cu.map((danhGiaCu) =>
                                                String(danhGiaCu.idDanhGiaPhongVan) ===
                                                    String(ketQua.idDanhGiaPhongVan)
                                                    ? ketQua
                                                    : danhGiaCu
                                            )
                                        );

                                        setThongBao("Đã công bố kết quả cho ứng viên.");
                                    }}
                                />
                            </article>
                        );
                    })
                )}
            </section>

            <section className="kqpv-box">
                <div className="kqpv-box-head">
                    <h2>Nhập đánh giá</h2>
                </div>

                {daDanhGia ? (
                    <p className="kqpv-note kqpv-none">
                        Bạn đã đánh giá buổi phỏng vấn này.
                    </p>
                ) : !laNguoiPhongVan ? (
                    <p className="kqpv-note kqpv-none">
                        Bạn không phải người được phân công phỏng vấn lịch này.
                    </p>
                ) : (
                    <form onSubmit={luuDanhGia}>
                        <p className="kqpv-note">
                            Chấm từng tiêu chí từ 0 đến 10.
                            Kết luận đánh giá không tự thay đổi trạng thái hồ sơ.
                        </p>

                        {loiForm && (
                            <p className="kqpv-error" role="alert">{loiForm}</p>
                        )}

                        <fieldset disabled={dangTai || dangLuu || Boolean(loi)}>
                            <div className="kqpv-score-inputs">
                                {CAC_DIEM.map(([ten, nhan]) => (
                                    <label className="hr-field" key={ten}>
                                        <span>{nhan} *</span>
                                        <input
                                            required
                                            type="number"
                                            min="0"
                                            max="10"
                                            step="0.01"
                                            name={ten}
                                            value={form[ten]}
                                            onChange={capNhat}
                                            placeholder="0–10"
                                        />
                                    </label>
                                ))}
                            </div>

                            <label className="hr-field">
                                <span>Nhận xét *</span>
                                <textarea
                                    required
                                    rows={5}
                                    maxLength={5000}
                                    name="nhanXet"
                                    value={form.nhanXet}
                                    onChange={capNhat}
                                    placeholder="Nhận xét về kiến thức, giao tiếp và thái độ..."
                                />
                            </label>

                            <label className="hr-field">
                                <span>Kết luận *</span>
                                <select
                                    required
                                    name="ketLuan"
                                    value={form.ketLuan}
                                    onChange={capNhat}
                                >
                                    <option value="">Chọn kết luận</option>
                                    {Object.entries(KET_LUAN).map(([value, ten]) => (
                                        <option key={value} value={value}>{ten}</option>
                                    ))}
                                </select>
                            </label>

                            <div className="kqpv-form-actions">
                                <button type="submit" className="hr-btn hr-btn-primary">
                                    {dangLuu ? "Đang lưu..." : "Lưu đánh giá"}
                                </button>
                            </div>
                        </fieldset>
                    </form>
                )}
            </section>
        </div>
    );
}

export default function KetQuaPhongVan() {
    const { user } = useAuth();
    const vungChiTiet = useRef(null);

    const [lich, setLich] = useState([]);
    const [hoSo, setHoSo] = useState([]);
    const [idChon, setIdChon] = useState("");
    const [dangTai, setDangTai] = useState(true);
    const [loi, setLoi] = useState("");
    const [lanTai, setLanTai] = useState(0);

    useEffect(() => {
        const controller = new AbortController();

        async function taiDuLieu() {
            setDangTai(true);
            setLoi("");

            try {
                const [dsLich, dsHoSo] = await Promise.all([
                    api("/lich-phong-van", { signal: controller.signal }),
                    api("/ho-so-ung-tuyen", { signal: controller.signal }),
                ]);

                if (!Array.isArray(dsLich) || !Array.isArray(dsHoSo)) {
                    throw new Error("Dữ liệu phỏng vấn không hợp lệ.");
                }

                setLich(
                    dsLich
                        .filter((item) => item.trangThai === "HOAN_THANH")
                        .sort(
                            (a, b) =>
                                new Date(b.thoiGianBatDau).getTime() -
                                new Date(a.thoiGianBatDau).getTime()
                        )
                );
                setHoSo(dsHoSo);
            } catch (error) {
                if (!controller.signal.aborted) {
                    setLoi(error.message || "Không tải được dữ liệu.");
                }
            } finally {
                if (!controller.signal.aborted) setDangTai(false);
            }
        }

        taiDuLieu();
        return () => controller.abort();
    }, [lanTai]);

    const mapHoSo = new Map(
        hoSo.map((item) => [String(item.idHoSoUngTuyen), item])
    );

    const lichChon = lich.find(
        (item) => String(item.idLichPhongVan) === idChon
    );

    const pt = usePhanTrang(lich, 10);

    function chonLich(item) {
        setIdChon(String(item.idLichPhongVan));
        // Tren man hinh hep, cuon toi phan chi tiet ben duoi danh sach
        if (window.matchMedia("(max-width: 1100px)").matches) {
            window.requestAnimationFrame(() =>
                vungChiTiet.current?.scrollIntoView({ behavior: "smooth", block: "start" })
            );
        }
    }

    return (
        <div className="kqpv-page">
            <div className="kqpv-heading hr-head">
                <div>
                    <h1>Kết quả phỏng vấn</h1>
                    <p>Chấm điểm và ghi nhận kết quả các buổi đã hoàn thành.</p>
                </div>

                <button
                    type="button"
                    className="hr-btn"
                    disabled={dangTai}
                    onClick={() => setLanTai((value) => value + 1)}
                >
                    <RefreshCw size={16} /> Làm mới danh sách
                </button>
            </div>

            <div className="kqpv-layout">
                <section className="kqpv-box kqpv-list">
                    <div className="kqpv-list-head">
                        <h2>
                            <ClipboardCheck size={18} /> Buổi đã hoàn thành
                        </h2>
                        <span>{lich.length}</span>
                    </div>

                    {loi && <p className="kqpv-error kqpv-list-error" role="alert">{loi}</p>}

                    {dangTai && lich.length === 0 ? (
                        <div className="hr-empty">Đang tải...</div>
                    ) : !loi && lich.length === 0 ? (
                        <div className="hr-empty">
                            <span className="hr-empty-icon">
                                <ClipboardCheck size={22} />
                            </span>
                            <strong>Chưa có lịch đã hoàn thành</strong>
                            <p>
                                Vào Lịch phỏng vấn để đánh dấu hoàn thành sau giờ kết thúc.
                            </p>
                        </div>
                    ) : (
                        <>
                            <ul className="kqpv-items">
                                {pt.phanTu.map((item) => {
                                    const hs = mapHoSo.get(String(item.idHoSoUngTuyen));
                                    const dangChon = String(item.idLichPhongVan) === idChon;

                                    return (
                                        <li key={item.idLichPhongVan}>
                                            <button
                                                type="button"
                                                className={dangChon ? "active" : ""}
                                                aria-pressed={dangChon}
                                                disabled={dangTai || Boolean(loi)}
                                                onClick={() => chonLich(item)}
                                            >
                                                <NguoiUngTuyen
                                                    hoTen={hs?.hoTen || `Hồ sơ #${item.idHoSoUngTuyen}`}
                                                    phu={hs?.tieuDeTin || `Lịch #${item.idLichPhongVan}`}
                                                />
                                                <span className="kqpv-item-meta">
                                                    <span>Vòng {item.soVong}</span>
                                                    <small>{ngay(item.thoiGianBatDau)}</small>
                                                </span>
                                            </button>
                                        </li>
                                    );
                                })}
                            </ul>
                            <div className="kqpv-paging">
                                <PhanTrang {...pt} donVi="buổi" />
                            </div>
                        </>
                    )}
                </section>

                <div className="kqpv-main" ref={vungChiTiet}>
                    {lichChon && !dangTai && !loi ? (
                        <ChiTietDanhGia
                            key={lichChon.idLichPhongVan}
                            lich={lichChon}
                            hoSo={mapHoSo.get(String(lichChon.idHoSoUngTuyen))}
                            user={user}
                        />
                    ) : lichChon && dangTai ? (
                        <section className="kqpv-box kqpv-placeholder">
                            <div className="hr-empty">Đang tải buổi phỏng vấn...</div>
                        </section>
                    ) : (
                        <section className="kqpv-box kqpv-placeholder">
                            <div className="hr-empty">
                                <span className="hr-empty-icon">
                                    <MousePointerClick size={22} />
                                </span>
                                <strong>Chọn một buổi phỏng vấn</strong>
                                <p>
                                    Chọn buổi ở danh sách để xem điểm đã chấm, nhập đánh giá
                                    và công bố kết quả cho ứng viên.
                                </p>
                            </div>
                        </section>
                    )}
                </div>
            </div>
        </div>
    );
}
