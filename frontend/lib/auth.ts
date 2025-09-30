export const getToken = () =>
  typeof window !== "undefined" ? localStorage.getItem("token") ?? "" : "";

export const setToken = (t: string) =>
  typeof window !== "undefined" ? localStorage.setItem("token", t) : void 0;

export const clearToken = () =>
  typeof window !== "undefined" ? localStorage.removeItem("token") : void 0;

// ✅ เพิ่มฟังก์ชัน getUser
export const getUser = () =>
  typeof window !== "undefined"
    ? JSON.parse(localStorage.getItem("user") ?? "null")
    : null;

// ✅ เพิ่มฟังก์ชัน clearUser
export const clearUser = () =>
  typeof window !== "undefined" ? localStorage.removeItem("user") : void 0;

export type JwtUser = { id?: number; username?: string; role?: string };

// decode JWT (fallback ถ้าไม่มี user ใน localStorage)
export function parseJwt(token: string): JwtUser | null {
  try {
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    return JSON.parse(jsonPayload);
  } catch {
    return null;
  }
}
