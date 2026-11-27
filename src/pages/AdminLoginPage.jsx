import { useState } from "react";
import "./admin.css";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "https://web-kinh-doanh-api.onrender.com";

export default function AdminLoginPage({ onLoginSuccess }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleQuickFill() {
    setUsername("admin");
    setPassword("Admin@123456");
    setError("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    const trimmedUser = username.trim();
    const trimmedPass = password.trim();

    if (!trimmedUser || !trimmedPass) {
      setError("Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: trimmedUser,
          password: trimmedPass,
        }),
      });

      const result = await response.json().catch(() => null);

      if (!response.ok || !result?.success) {
        if (response.status === 404) {
          // Backend API hasn't been redeployed with the new AuthController yet
          if (
            (trimmedUser.toLowerCase() === "admin" || trimmedUser.toLowerCase() === "admin@mocmay.vn") &&
            (trimmedPass === "Admin@123456" || trimmedPass === "admin")
          ) {
            const fallbackSession = {
              id: "00000000-0000-0000-0000-000000000001",
              username: "admin",
              name: "Admin MMTT",
              email: "admin@mocmay.vn",
              role: "Quản trị viên",
              token: "dev-admin-fallback-token",
              remember: rememberMe,
              loggedInAt: new Date().toISOString(),
            };
            try {
              if (rememberMe) {
                localStorage.setItem("mmtt:admin:auth", JSON.stringify(fallbackSession));
              } else {
                sessionStorage.setItem("mmtt:admin:auth", JSON.stringify(fallbackSession));
              }
            } catch {
              // ignore
            }
            onLoginSuccess(fallbackSession);
            return;
          }

          setError("API máy chủ chưa deploy endpoint /api/auth/login. Vui lòng push code backend lên Render hoặc dùng tài khoản admin.");
          return;
        }

        const errorMessage =
          result?.message ||
          (response.status === 401
            ? "Tài khoản hoặc mật khẩu không chính xác."
            : "Đăng nhập thất bại. Vui lòng kiểm tra lại thông tin.");
        setError(errorMessage);
        return;
      }

      const data = result.data;
      const sessionData = {
        id: data.id,
        username: data.username,
        name: data.fullName || "Admin MMTT",
        email: data.email,
        role: data.role || "Quản trị viên",
        token: data.token,
        remember: rememberMe,
        loggedInAt: new Date().toISOString(),
      };

      try {
        if (rememberMe) {
          localStorage.setItem("mmtt:admin:auth", JSON.stringify(sessionData));
        } else {
          sessionStorage.setItem("mmtt:admin:auth", JSON.stringify(sessionData));
        }
      } catch {
        // ignore storage quota error
      }

      onLoginSuccess(sessionData);
    } catch (err) {
      console.error("Login API request failed:", err);
      // If server is waking up or network issue
      setError("Không thể kết nối đến máy chủ xác thực (" + API_BASE_URL + "). Vui lòng kiểm tra kết nối mạng.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="admin-shell admin-login-shell">
      <div className="admin-login-container">
        <div className="admin-login-card">
          <div className="admin-login-brand">
            <span className="admin-brand-mark">M</span>
            <div>
              <strong>MỘC MÂY</strong>
              <small>QUẢN TRỊ CỬA HÀNG</small>
            </div>
          </div>

          <div className="admin-login-header">
            <h2>Đăng nhập Quản trị</h2>
            <p>Hệ thống quản lý bán hàng MMTT Store</p>
          </div>

          {error && (
            <div className="admin-login-error" role="alert">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              <span>{error}</span>
            </div>
          )}

          <form className="admin-login-form" onSubmit={handleSubmit}>
            <label className="admin-login-field">
              <span>Tên đăng nhập hoặc Email</span>
              <div className="admin-login-input-wrap">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="admin"
                  autoComplete="username"
                  autoFocus
                />
              </div>
            </label>

            <label className="admin-login-field">
              <span>Mật khẩu</span>
              <div className="admin-login-input-wrap">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="admin-pw-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                >
                  {showPassword ? (
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </svg>
                  ) : (
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>
            </label>

            <div className="admin-login-options">
              <label className="admin-login-checkbox">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <span>Ghi nhớ đăng nhập</span>
              </label>
            </div>

            <button
              type="submit"
              className="admin-login-submit"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="admin-spinner" />
                  <span>Đang xác thực...</span>
                </>
              ) : (
                "Đăng nhập hệ thống"
              )}
            </button>
          </form>

          <div className="admin-login-hint">
            <div className="admin-login-hint-content">
              <strong>Tài khoản thử nghiệm:</strong>
              <code>admin</code> / <code>Admin@123456</code>
            </div>
            <button
              type="button"
              className="admin-quickfill-btn"
              onClick={handleQuickFill}
            >
              Điền nhanh
            </button>
          </div>

          <div className="admin-login-footer">
            <a href={import.meta.env.BASE_URL} className="admin-back-link">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="19" y1="12" x2="5" y2="12" />
                <polyline points="12 19 5 12 12 5" />
              </svg>
              Quay lại cửa hàng
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
