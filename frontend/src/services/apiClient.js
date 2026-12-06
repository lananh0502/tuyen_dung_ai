export const TOKEN_KEY = "tuyenDungAiToken";

const base = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8081/api/v1"
).replace(/\/$/, "");

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export async function api(
  path,
  {
    method = "GET",
    body,
    signal,
    auth = true,
    responseType = "json",
  } = {},
) {
  const headers = {
    Accept: responseType === "blob" ? "*/*" : "application/json",
  };

  const token = auth ? sessionStorage.getItem(TOKEN_KEY) : null;

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const multipart = body instanceof FormData;

  // Khi gửi FormData, trình duyệt tự đặt Content-Type và boundary.
  if (body !== undefined && !multipart) {
    headers["Content-Type"] = "application/json";
  }

  let response;

  try {
    response = await fetch(base + path, {
      method,
      headers,
      signal,
      body:
        body === undefined
          ? undefined
          : multipart
            ? body
            : JSON.stringify(body),
    });
  } catch (error) {
    if (error.name === "AbortError") throw error;

    throw new ApiError(
      "Không kết nối được hệ thống. Vui lòng thử lại.",
      0,
    );
  }

  if (response.ok && responseType === "blob") {
    return response.blob();
  }

  const text = await response.text();
  let data;

  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }

  if (!response.ok) {
    if (
      response.status === 401 &&
      token &&
      token === sessionStorage.getItem(TOKEN_KEY)
    ) {
      sessionStorage.removeItem(TOKEN_KEY);
      window.dispatchEvent(new Event("auth-expired"));
    }

    throw new ApiError(
      data?.message ||
        (response.status === 401
          ? token
            ? "Phiên đăng nhập hết hiệu lực. Hãy đăng nhập lại."
            : "Email hoặc mật khẩu không đúng."
          : response.status === 403
            ? "Bạn không có quyền thực hiện thao tác này."
            : "Không thực hiện được yêu cầu."),
      response.status,
    );
  }

  return data;
}