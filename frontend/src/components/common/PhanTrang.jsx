import { ChevronLeft, ChevronRight } from "lucide-react";

// Day so trang gon: 1 … 4 5 6 … 12
function cacSoTrang(trang, soTrang) {
  const tap = new Set([0, soTrang - 1, trang - 1, trang, trang + 1]);
  const ds = [...tap].filter((t) => t >= 0 && t < soTrang).sort((a, b) => a - b);
  const kq = [];
  ds.forEach((t, i) => {
    if (i > 0 && t - ds[i - 1] > 1) kq.push(`gap-${t}`);
    kq.push(t);
  });
  return kq;
}

export default function PhanTrang({ trang, soTrang, tongSo, batDau, kichThuoc, setTrang, donVi = "mục" }) {
  if (tongSo <= kichThuoc) return null;
  const den = Math.min(batDau + kichThuoc, tongSo);
  return (
    <nav className="phan-trang" aria-label="Phân trang">
      <span className="phan-trang-info">
        Hiển thị {batDau + 1}–{den} trên {tongSo} {donVi}
      </span>
      <div className="phan-trang-nut">
        <button
          type="button"
          onClick={() => setTrang(trang - 1)}
          disabled={trang === 0}
          aria-label="Trang trước"
        >
          <ChevronLeft size={16} />
        </button>
        {cacSoTrang(trang, soTrang).map((t) =>
          typeof t === "string" ? (
            <span key={t} className="phan-trang-gap">…</span>
          ) : (
            <button
              type="button"
              key={t}
              className={t === trang ? "active" : ""}
              aria-current={t === trang ? "page" : undefined}
              onClick={() => setTrang(t)}
            >
              {t + 1}
            </button>
          ),
        )}
        <button
          type="button"
          onClick={() => setTrang(trang + 1)}
          disabled={trang >= soTrang - 1}
          aria-label="Trang sau"
        >
          <ChevronRight size={16} />
        </button>
      </div>
    </nav>
  );
}
