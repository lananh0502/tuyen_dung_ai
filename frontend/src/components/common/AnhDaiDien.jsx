import { useEffect, useState } from "react";
import { api } from "../../services/apiClient";

export default function AnhDaiDien({ user, size = 42 }) {
  const id = user?.idNguoiDung;
  const [anh, setAnh] = useState(null);
  const [lanTai, setLanTai] = useState(0);

  useEffect(() => {
    function capNhat() {
      setLanTai((value) => value + 1);
    }

    window.addEventListener("avatar-updated", capNhat);

    return () => {
      window.removeEventListener("avatar-updated", capNhat);
    };
  }, []);

  useEffect(() => {
    if (!id) return;

    const controller = new AbortController();
    let objectUrl;

    async function taiAnh() {
      try {
        const blob = await api(
          `/tai-khoan/toi/anh-dai-dien?v=${Date.now()}`,
          {
            responseType: "blob",
            signal: controller.signal,
          }
        );

        if (controller.signal.aborted) return;

        if (!(blob instanceof Blob) || !blob.type.startsWith("image/")) {
          return;
        }

        objectUrl = URL.createObjectURL(blob);
        setAnh({ id, url: objectUrl });
      } catch {
        // Chua co anh: hien chu cai dau ten.
      }
    }

    taiAnh();

    return () => {
      controller.abort();

      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
        // Bo anh vua thu hoi de khong hien link hong trong luc tai lai
        setAnh((cu) => (cu?.url === objectUrl ? null : cu));
      }
    };
  }, [id, lanTai]);

  const url = anh?.id === id ? anh.url : null;

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        width: size,
        height: size,
        flexShrink: 0,
        overflow: "hidden",
        borderRadius: "50%",
        background: "#e8efff",
        color: "#2563eb",
        fontWeight: 700,
      }}
    >
      {url ? (
        <img
          src={url}
          alt={`Ảnh đại diện ${user?.hoTen || ""}`}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            display: "block",
          }}
          onError={() => setAnh(null)}
        />
      ) : (
        user?.hoTen?.trim().slice(0, 1).toUpperCase() || "U"
      )}
    </span>
  );
}