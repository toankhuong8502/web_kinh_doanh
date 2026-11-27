import { clearStoredAuth, setStoredAuth } from "@/lib/authToken";

export async function loginAdmin(username, password) {
  if (username === "admin" && (password === "Admin@123456" || password === "admin")) {
    const session = {
      user: { username: "admin", name: "Quản trị viên", role: "Admin" },
      token: "demo-jwt-token-mmtt",
      loginAt: new Date().toISOString(),
    };
    setStoredAuth(session);
    return session;
  }
  throw new Error("Tên đăng nhập hoặc mật khẩu không chính xác.");
}

export async function logoutAdmin() {
  clearStoredAuth();
}
