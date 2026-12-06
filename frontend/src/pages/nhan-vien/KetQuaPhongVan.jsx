import { useEffect, useRef, useState } from "react";
import { ClipboardCheck, RefreshCw, Send } from "lucide-react";
import { api } from "../../services/apiClient";
import { useAuth } from "../../contexts/useAuth";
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

function ngayGio(value) {
    if (!value) return "—";
    const date = new Date(value);

    return Number.isNaN(date.getTime())
        ? "—"
        : date.toLocaleString("vi-VN");
}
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
            <div className="kqpv-publication">
                <div className="kqpv-row">
                    <strong>Kết quả đã công bố cho ứng viên</strong>
                    <span className="kqpv-badge DAT">Đã công bố</span>
                </div>

                <p className="kqpv-comment">{item.loiNhanUngVien}</p>

                <small className="kqpv-note">
                    Công bố lúc {ngayGio(item.ngayCongBo)}
                </small>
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

            <label className="kqpv-field">
                Lời nhắn cho ứng viên *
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
                    className="kqpv-btn kqpv-primary"
                    disabled={dangGui || !loiNhan.trim()}
                >
                    <Send size={16} />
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

    return (
        <div className="kqpv-detail">
            <section className="kqpv-panel">
                <h2>Thông tin buổi phỏng vấn</h2>

                <dl className="kqpv-info">
                    <div>
                        <dt>Ứng viên</dt>
                        <dd>{hoSo?.hoTen || `Hồ sơ #${lich.idHoSoUngTuyen}`}</dd>
                    </div>
                    <div>
                        <dt>Vị trí</dt>
                        <dd>{hoSo?.tieuDeTin || "Chưa có thông tin vị trí"}</dd>
                    </div>
                    <div>
                        <dt>Lịch / vòng</dt>
                        <dd>#{lich.idLichPhongVan} / Vòng {lich.soVong}</dd>
                    </div>
                    <div>
                        <dt>Bắt đầu</dt>
                        <dd>{ngayGio(lich.thoiGianBatDau)}</dd>
                    </div>
                    <div>
                        <dt>Kết thúc</dt>
                        <dd>{ngayGio(lich.thoiGianKetThuc)}</dd>
                    </div>
                    <div>
                        <dt>Hình thức</dt>
                        <dd>
                            {lich.hinhThuc === "TRUC_TUYEN"
                                ? "Trực tuyến"
                                : "Trực tiếp"}
                        </dd>
                    </div>
                </dl>
            </section>

            <section className="kqpv-panel">
                <div className="kqpv-row">
                    <h2>Đánh giá đã lưu</h2>
                    <button
                        type="button"
                        className="kqpv-btn kqpv-outline"
                        disabled={dangTai || dangLuu}
                        onClick={() => setLanTai((value) => value + 1)}
                    >
                        <RefreshCw size={16} /> Làm mới
                    </button>
                </div>

                {loi && <p className="kqpv-error" role="alert">{loi}</p>}
                {thongBao && (
                    <p className="kqpv-success" role="status">{thongBao}</p>
                )}

                {dangTai ? (
                    <p className="kqpv-note">Đang tải đánh giá...</p>
                ) : !loi && danhGia.length === 0 ? (
                    <p className="kqpv-note">Buổi phỏng vấn chưa có đánh giá.</p>
                ) : (
                    danhGia.map((item) => (
                        <article
                            className="kqpv-result"
                            key={item.idDanhGiaPhongVan}
                        >
                            <div className="kqpv-row">
                                <strong>Đánh giá #{item.idDanhGiaPhongVan}</strong>
                                <span className={`kqpv-badge ${item.ketLuan}`}>
                                    {KET_LUAN[item.ketLuan] || item.ketLuan}
                                </span>
                            </div>

                            <div className="kqpv-scores">
                                {CAC_DIEM.map(([ten, nhan]) => (
                                    <div key={ten}>
                                        <span>{nhan}</span>
                                        <strong>{item[ten]} <small>/ 10</small></strong>
                                    </div>
                                ))}
                            </div>

                            <p className="kqpv-comment">{item.nhanXet}</p>
                            <small className="kqpv-note">
                                Người đánh giá #{item.idNguoiDanhGia}
                                {" · "}
                                {ngayGio(item.ngayTao)}
                            </small>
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
                    ))
                )}
            </section>

            <section className="kqpv-panel">
                <h2>Nhập đánh giá</h2>

                {daDanhGia ? (
                    <p className="kqpv-note">
                        Bạn đã đánh giá buổi phỏng vấn này.
                    </p>
                ) : !laNguoiPhongVan ? (
                    <p className="kqpv-note">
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
                                    <label key={ten}>
                                        {nhan} *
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

                            <label className="kqpv-field">
                                Nhận xét *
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

                            <label className="kqpv-field">
                                Kết luận *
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
                                <button type="submit" className="kqpv-btn kqpv-primary">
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

    return (
        <div className="kqpv-page">
            <div className="kqpv-heading">
                <div>
                    <h1>Kết quả phỏng vấn</h1>
                    <p>Chấm điểm và ghi nhận kết quả các buổi đã hoàn thành.</p>
                </div>

                <button
                    type="button"
                    className="kqpv-btn kqpv-outline"
                    disabled={dangTai}
                    onClick={() => setLanTai((value) => value + 1)}
                >
                    <RefreshCw size={17} /> Làm mới danh sách
                </button>
            </div>

            <section className="kqpv-panel">
                <h2><ClipboardCheck size={19} /> Chọn buổi phỏng vấn</h2>

                {loi && <p className="kqpv-error" role="alert">{loi}</p>}

                <label className="kqpv-field">
                    Lịch đã hoàn thành
                    <select
                        value={idChon}
                        disabled={dangTai || Boolean(loi)}
                        onChange={(event) => setIdChon(event.target.value)}
                    >
                        <option value="">
                            {dangTai ? "Đang tải..." : "Chọn buổi phỏng vấn"}
                        </option>

                        {lich.map((item) => {
                            const hs = mapHoSo.get(String(item.idHoSoUngTuyen));

                            return (
                                <option
                                    key={item.idLichPhongVan}
                                    value={item.idLichPhongVan}
                                >
                                    Lịch #{item.idLichPhongVan}
                                    {" · "}
                                    {hs?.hoTen || `Hồ sơ #${item.idHoSoUngTuyen}`}
                                    {" · Vòng "}
                                    {item.soVong}
                                    {" · "}
                                    {hs?.tieuDeTin || ngayGio(item.thoiGianBatDau)}
                                </option>
                            );
                        })}
                    </select>
                </label>

                {!dangTai && !loi && lich.length === 0 && (
                    <p className="kqpv-note">
                        Chưa có lịch đã hoàn thành. Vào Lịch phỏng vấn để đánh dấu
                        hoàn thành sau giờ kết thúc.
                    </p>
                )}
            </section>

            {lichChon && !dangTai && !loi && (
                <ChiTietDanhGia
                    key={lichChon.idLichPhongVan}
                    lich={lichChon}
                    hoSo={mapHoSo.get(String(lichChon.idHoSoUngTuyen))}
                    user={user}
                />
            )}
        </div>
    );
}