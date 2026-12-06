import { useState, useEffect, useCallback } from "react";
import { AuthContext } from "./authContext";
import { dangNhap, taiKhoanCuaToi } from "../services/authService";
import { TOKEN_KEY } from "../services/apiClient";
import { homeByRole } from "../utils/roles";
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const logout = useCallback(() => {
    sessionStorage.removeItem(TOKEN_KEY);
    setUser(null);
    setError("");
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    async function restore() {
      if (!sessionStorage.getItem(TOKEN_KEY)) {
        if (active) setLoading(false);
        return;
      }
      try {
        const result = await taiKhoanCuaToi(controller.signal);
        const account = result?.thongTin;
        if (!account || !homeByRole[account.maVaiTro])
          throw new Error(
            "Thông tin tài khoản chưa đầy đủ. Hãy cập nhật backend hoặc đăng nhập lại.",
          );
        if (active) {
          setUser(account);
          setError("");
        }
      } catch (e) {
        if (e.name !== "AbortError" && active) {
          if (e.status === 401) logout();
          else setError(e.message);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    restore();
    window.addEventListener("auth-expired", logout);
    return () => {
      active = false;
      controller.abort();
      window.removeEventListener("auth-expired", logout);
    };
  }, [logout, attempt]);
  async function login(credentials) {
    const result = await dangNhap(credentials);
    if (!result.accessToken || !homeByRole[result.maVaiTro])
      throw new Error("Tài khoản không có vai trò hợp lệ.");
    sessionStorage.setItem(TOKEN_KEY, result.accessToken);
    setUser({
      idNguoiDung: result.idNguoiDung,
      hoTen: result.hoTen,
      maVaiTro: result.maVaiTro,
      thuDienTu: credentials.thuDienTu,
    });
    setError("");
    return result;
  }
  function retry() {
    setLoading(true);
    setError("");
    setAttempt((v) => v + 1);
  }
  function capNhatTaiKhoan(thongTin) {
    setUser((cu) => (cu ? { ...cu, ...thongTin } : null));
  }
  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        error,
        login,
        logout,
        retry,
        capNhatTaiKhoan,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
