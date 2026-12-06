import { api } from "./apiClient";
export const dangNhap = (body) =>
  api("/auth/dang-nhap", { method: "POST", body, auth: false });
export const dangKy = (body) =>
  api("/auth/dang-ky", { method: "POST", body, auth: false });
export const taiKhoanCuaToi = (signal) => api("/tai-khoan/toi", { signal });
