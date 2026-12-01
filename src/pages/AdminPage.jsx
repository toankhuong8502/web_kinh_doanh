import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as signalR from "@microsoft/signalr";
import { categories, products, formatPrice, priceValue } from "../data/store";
import { navigateTo } from "../utils/navigation";
import { getStoredAdminAuth, clearStoredAdminAuth } from "../utils/auth";
import AdminLoginPage from "./AdminLoginPage.jsx";
import "./admin.css";

const initialProducts = products.map((product, index) => ({
  ...product,
  id: index + 1,
  sku: `MM-${String(index + 1).padStart(3, "0")}`,
  amount: priceValue(product.price),
  oldAmount: priceValue(product.oldPrice),
}));

const initialOrders = [
  { id: "MM20261118-024", customer: "Nguyễn Minh Anh", phone: "090 123 4567", date: "18/11/2026", amount: 628000, status: "Chờ xác nhận", items: 2 },
  { id: "MM20261118-023", customer: "Trần Ngọc Hà", phone: "091 234 5678", date: "18/11/2026", amount: 399000, status: "Đang giao", items: 1 },
  { id: "MM20261117-022", customer: "Lê Thu Trang", phone: "098 765 4321", date: "17/11/2026", amount: 588000, status: "Hoàn thành", items: 2 },
  { id: "MM20261117-021", customer: "Phạm Khánh Linh", phone: "093 456 7890", date: "17/11/2026", amount: 299000, status: "Hoàn thành", items: 1 },
  { id: "MM20261116-020", customer: "Vũ Hoàng Yến", phone: "097 111 2233", date: "16/11/2026", amount: 518000, status: "Đã hủy", items: 2 },
  { id: "MM20261116-019", customer: "Đỗ Mai Phương", phone: "096 222 3344", date: "16/11/2026", amount: 369000, status: "Đang giao", items: 1 },
];

const navigation = [
  { id: "overview", label: "Tổng quan", icon: "grid" },
  { id: "orders", label: "Đơn hàng", icon: "receipt" },
  { id: "products", label: "Sản phẩm", icon: "box" },
  { id: "inventory", label: "Kho hàng", icon: "layers" },
  { id: "customers", label: "Khách hàng", icon: "users" },
];

const pageTitles = {
  overview: ["Tổng quan", "Chào buổi sáng, Admin 👋"],
  orders: ["Đơn hàng", "Theo dõi và xử lý đơn hàng của cửa hàng."],
  products: ["Sản phẩm", "Quản lý danh sách sản phẩm MMTT."],
  inventory: ["Kho hàng", "Theo dõi số lượng tồn kho."],
  customers: ["Khách hàng", "Thông tin khách hàng từ các đơn hàng mẫu."],
  settings: ["Cài đặt", "Tùy chỉnh thông tin cửa hàng."],
  change_password: ["Đổi mật khẩu", "Cập nhật mật khẩu bảo mật cho tài khoản quản trị."],
};

function Icon({ name, size = 18 }) {
  const paths = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>,
    receipt: <><path d="M5 3h14v18l-3-2-4 2-4-2-3 2V3Z" /><path d="M8 8h8M8 12h8M8 16h4" /></>,
    box: <><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="m3 8 9 5 9-5M3 8v9l9 5 9-5V8M12 13v9" /></>,
    layers: <><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="m3 12 9 5 9-5M3 16l9 5 9-5" /></>,
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="10" cy="7" r="4" /><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></>,
    settings: <><circle cx="12" cy="12" r="3" /><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.8 1l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.8-1l-1.7.7-1.4-2.4L7.1 15a8 8 0 0 1 0-2l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.8-1l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.8 1l1.7-.7 1.4 2.4-1.4 1.1a8 8 0 0 1-.1 2Z" /></>,
    search: <><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.5 4.5" /></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    arrow: <><path d="M5 12h14M13 6l6 6-6 6" /></>,
    trend: <><path d="m3 17 6-6 4 4 8-8" /><path d="M15 7h6v6" /></>,
    more: <><circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /></>,
    close: <><path d="m18 6-12 12M6 6l12 12" /></>,
    chevron: <path d="m9 18 6-6-6-6" />,
    chevronDown: <path d="m6 9 6 6 6-6" />,
    minus: <path d="M5 12h14" />,
    logout: <><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" /></>,
    lock: <><rect x="3" y="11" width="18" height="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></>,
    eye: <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></>,
    eyeOff: <><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" /><line x1="1" y1="1" x2="23" y2="23" /></>,
    check: <polyline points="20 6 9 17 4 12" />,
    checkAll: <><path d="M18 6 7 17l-5-5" /><path d="m22 10-7.5 7.5L13 16" /></>,
    alert: <><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" /></>,
  };
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}

function StatusBadge({ status }) {
  const statusClass = status === "Hoàn thành"
    ? "done"
    : status === "Đang giao"
      ? "shipping"
      : status === "Đã hủy"
        ? "cancelled"
        : "pending";
  return <span className={`admin-status ${statusClass}`}><i />{status}</span>;
}

function OrdersTable({ orders, onSelect }) {
  return (
    <div className="admin-table-scroll">
      <table className="admin-table">
        <thead><tr><th>Mã đơn hàng</th><th>Khách hàng</th><th>Ngày đặt</th><th>Sản phẩm</th><th>Tổng tiền</th><th>Trạng thái</th><th /></tr></thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.id}>
              <td><button className="admin-order-link" onClick={() => onSelect(order)}>{order.id}</button></td>
              <td><div className="admin-customer-cell"><span className="admin-avatar">{order.customer.split(" ").slice(-1)[0].charAt(0)}</span><div><strong>{order.customer}</strong><small>{order.phone}</small></div></div></td>
              <td>{order.date}</td>
              <td>{order.items} sản phẩm</td>
              <td className="admin-money">{formatPrice(order.amount)}</td>
              <td><StatusBadge status={order.status} /></td>
              <td><button className="admin-icon-button" aria-label={`Xem đơn ${order.id}`} onClick={() => onSelect(order)}><Icon name="more" size={17} /></button></td>
            </tr>
          ))}
          {orders.length === 0 && <tr><td className="admin-empty" colSpan="7">Không tìm thấy đơn hàng phù hợp.</td></tr>}
        </tbody>
      </table>
    </div>
  );
}

function ProductThumbnail({ product }) {
  return <img className="admin-product-thumb" src={`https://images.unsplash.com/${product.image}?auto=format&fit=crop&w=120&q=75`} alt="" />;
}

function ProductModal({ product, onClose, onSave, onDelete }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function submit(event) {
    event.preventDefault();
    setError(null);
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name")).trim();
    const category = String(formData.get("category"));
    const price = Number(formData.get("price"));
    const oldPrice = Number(formData.get("oldPrice")) || null;
    const stock = Math.max(0, Number(formData.get("stock")));

    if (!name) {
      setError("Vui lòng nhập tên sản phẩm.");
      return;
    }
    if (price <= 0) {
      setError("Giá bán phải lớn hơn 0.");
      return;
    }

    setLoading(true);
    try {
      await onSave({
        name,
        category,
        amount: price,
        oldAmount: oldPrice,
        stock,
      });
      onClose();
    } catch (err) {
      setError(err?.message || "Lưu sản phẩm thất bại. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete() {
    if (!product || !onDelete) return;
    if (!window.confirm(`Bạn có chắc chắn muốn xóa sản phẩm "${product.name}"?`)) return;
    setLoading(true);
    try {
      await onDelete(product.id);
      onClose();
    } catch (err) {
      setError(err?.message || "Xóa sản phẩm thất bại.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="admin-modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && !loading && onClose()}>
      <section className="admin-modal" role="dialog" aria-modal="true" aria-labelledby="product-modal-title">
        <div className="admin-modal-heading">
          <div><span className="admin-eyebrow">QUẢN LÝ SẢN PHẨM</span><h2 id="product-modal-title">{product ? "Chỉnh sửa sản phẩm" : "Thêm sản phẩm mới"}</h2></div>
          <button className="admin-icon-button" aria-label="Đóng" onClick={onClose} disabled={loading}><Icon name="close" /></button>
        </div>
        {error && (
          <div className="admin-settings-alert alert-error" role="alert" style={{ marginBottom: 14 }}>
            <Icon name="close" size={16} />
            <span>{error}</span>
          </div>
        )}
        <form onSubmit={submit}>
          <label>Tên sản phẩm<input name="name" required maxLength="120" defaultValue={product?.name ?? ""} placeholder="Ví dụ: Serum dưỡng ẩm MMTT" /></label>
          <label>Danh mục<select name="category" defaultValue={product?.category ?? categories[0].name}>{categories.map((category) => <option key={category.name}>{category.name}</option>)}</select></label>
          <div className="admin-form-row">
            <label>Giá bán (đ)<input name="price" type="number" min="1000" step="1000" required defaultValue={product?.amount ?? ""} placeholder="299000" /></label>
            <label>Giá gốc (đ)<input name="oldPrice" type="number" min="0" step="1000" defaultValue={product?.oldAmount ?? ""} placeholder="390000" /></label>
          </div>
          <label>Số lượng tồn kho<input name="stock" type="number" min="0" max="99999" required defaultValue={product?.stock ?? 0} /></label>
          <div className="admin-modal-actions" style={{ justifyContent: "space-between" }}>
            {product ? (
              <button type="button" className="admin-secondary-button" style={{ color: "#bd4a44", borderColor: "#f8d7d5" }} onClick={handleDelete} disabled={loading}>
                Xóa sản phẩm
              </button>
            ) : <span />}
            <div style={{ display: "flex", gap: 8 }}>
              <button type="button" className="admin-secondary-button" onClick={onClose} disabled={loading}>Hủy</button>
              <button type="submit" className="admin-primary-button" disabled={loading}>{loading ? "Đang lưu..." : product ? "Lưu thay đổi" : "Thêm sản phẩm"}</button>
            </div>
          </div>
        </form>
      </section>
    </div>
  );
}

function OrderModal({ order, onClose, onStatusChange }) {
  const [updating, setUpdating] = useState(false);

  async function handleStatusSelect(event) {
    const newStatus = event.target.value;
    setUpdating(true);
    try {
      await onStatusChange(order.id, newStatus);
    } finally {
      setUpdating(false);
    }
  }

  return (
    <div className="admin-modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && !updating && onClose()}>
      <section className="admin-modal admin-order-modal" style={{ width: "min(100%, 540px)" }} role="dialog" aria-modal="true" aria-labelledby="order-modal-title">
        <div className="admin-modal-heading">
          <div>
            <span className="admin-eyebrow">CHI TIẾT ĐƠN HÀNG</span>
            <h2 id="order-modal-title">{order.id}</h2>
          </div>
          <button className="admin-icon-button" aria-label="Đóng" onClick={onClose} disabled={updating}><Icon name="close" /></button>
        </div>

        <div className="admin-order-detail">
          <div><span>Khách hàng</span><strong>{order.customer}</strong></div>
          <div><span>Số điện thoại</span><strong>{order.phone}</strong></div>
          {order.email && <div><span>Email</span><strong>{order.email}</strong></div>}
          <div><span>Địa chỉ giao hàng</span><strong style={{ maxWidth: "60%", textAlign: "right" }}>{order.address || "Chưa cập nhật"}</strong></div>
          {order.note && <div><span>Ghi chú đơn</span><strong style={{ maxWidth: "60%", textAlign: "right", fontStyle: "italic", color: "#546057" }}>{order.note}</strong></div>}
          <div><span>Ngày đặt</span><strong>{order.date}</strong></div>
          <div><span>Số lượng sản phẩm</span><strong>{order.items} sản phẩm</strong></div>
          <div><span>Tổng thanh toán</span><strong className="admin-money">{formatPrice(order.amount)}</strong></div>
          <label>
            <span>Trạng thái đơn</span>
            <select value={order.status} onChange={handleStatusSelect} disabled={updating}>
              <option>Chờ xác nhận</option>
              <option>Đang giao</option>
              <option>Hoàn thành</option>
              <option>Đã hủy</option>
            </select>
          </label>
        </div>

        {Array.isArray(order.orderItems) && order.orderItems.length > 0 && (
          <div style={{ marginTop: 14, borderTop: "1px solid #eff2f0", paddingTop: 10 }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: "#344139", display: "block", marginBottom: 8 }}>
              DANH SÁCH MẶT HÀNG ({order.orderItems.length})
            </span>
            <div style={{ maxHeight: 160, overflowY: "auto", display: "flex", flexDirection: "column", gap: 6 }}>
              {order.orderItems.map((item, idx) => (
                <div key={item.id || idx} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 11, padding: "5px 0", borderBottom: "1px dashed #f0f3f1" }}>
                  <div>
                    <strong style={{ color: "#2d3b33" }}>{item.productName}</strong>
                    {item.size && <span style={{ marginLeft: 6, padding: "1px 5px", background: "#f0f4f1", borderRadius: 3, fontSize: 10, fontWeight: 600 }}>{item.size}</span>}
                    <span style={{ color: "#77837b", marginLeft: 8 }}>x {item.quantity}</span>
                  </div>
                  <span style={{ color: "var(--primary, #0f766e)", fontWeight: 700 }}>{formatPrice(item.unitPrice * item.quantity)}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <p className="admin-demo-note" style={{ color: updating ? "#c26d1a" : "#0f766e" }}>
          {updating ? "Đang lưu trạng thái vào CSDL..." : "✓ Trạng thái được cập nhật trực tiếp vào cơ sở dữ liệu."}
        </p>
        <div className="admin-modal-actions"><button className="admin-primary-button" onClick={onClose} disabled={updating}>Đóng</button></div>
      </section>
    </div>
  );
}

function ChangePasswordModal({ adminUser, onClose }) {
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState(null);

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "https://web-kinh-doanh-api.onrender.com";

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  async function handleSubmit(e) {
    e.preventDefault();
    setAlert(null);

    const oldPass = oldPassword.trim();
    const newPass = newPassword.trim();
    const confirmPass = confirmPassword.trim();

    if (!oldPass || !newPass || !confirmPass) {
      setAlert({ type: "error", message: "Vui lòng nhập đầy đủ cả 3 trường mật khẩu." });
      return;
    }

    if (newPass.length < 6) {
      setAlert({ type: "error", message: "Mật khẩu mới phải có tối thiểu 6 ký tự." });
      return;
    }

    if (newPass !== confirmPass) {
      setAlert({ type: "error", message: "Mật khẩu mới và xác nhận mật khẩu không khớp nhau." });
      return;
    }

    if (newPass === oldPass) {
      setAlert({ type: "error", message: "Mật khẩu mới không được trùng với mật khẩu cũ." });
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/change-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: adminUser?.username || "admin",
          oldPassword: oldPass,
          newPassword: newPass,
          confirmPassword: confirmPass,
        }),
      });

      const result = await response.json().catch(() => null);

      if (response.ok && result?.success) {
        setAlert({ type: "success", message: result?.message || "Đổi mật khẩu thành công! Mật khẩu mới đã được lưu vào hệ thống." });
        setOldPassword("");
        setNewPassword("");
        setConfirmPassword("");
        setTimeout(() => {
          onClose();
        }, 1500);
      } else {
        const msg = result?.message || (response.status === 400 ? "Mật khẩu cũ không chính xác hoặc dữ liệu không hợp lệ." : "Đổi mật khẩu thất bại. Vui lòng thử lại.");
        setAlert({ type: "error", message: msg });
      }
    } catch (err) {
      console.error("Change password error:", err);
      setAlert({ type: "error", message: "Không thể kết nối đến máy chủ API. Vui lòng kiểm tra kết nối mạng." });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="admin-modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="admin-modal admin-password-modal" role="dialog" aria-modal="true" aria-labelledby="change-password-modal-title">
        <div className="admin-modal-heading">
          <div>
            <span className="admin-eyebrow">BẢO MẬT TÀI KHOẢN</span>
            <h2 id="change-password-modal-title">Đổi mật khẩu</h2>
          </div>
          <button className="admin-icon-button" aria-label="Đóng" onClick={onClose}><Icon name="close" /></button>
        </div>

        {alert && (
          <div className={`admin-settings-alert ${alert.type === "success" ? "alert-success" : "alert-error"}`} role="alert">
            <Icon name={alert.type === "success" ? "check" : "close"} size={16} />
            <span>{alert.message}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="admin-password-form">
          <label>
            <span>Mật khẩu cũ *</span>
            <div className="admin-pw-field">
              <input
                type={showOld ? "text" : "password"}
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                placeholder="Nhập mật khẩu hiện tại"
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                className="admin-pw-btn"
                onClick={() => setShowOld(!showOld)}
                aria-label={showOld ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
              >
                <Icon name={showOld ? "eyeOff" : "eye"} size={15} />
              </button>
            </div>
          </label>

          <label>
            <span>Mật khẩu mới *</span>
            <div className="admin-pw-field">
              <input
                type={showNew ? "text" : "password"}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Tối thiểu 6 ký tự"
                autoComplete="new-password"
                required
              />
              <button
                type="button"
                className="admin-pw-btn"
                onClick={() => setShowNew(!showNew)}
                aria-label={showNew ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
              >
                <Icon name={showNew ? "eyeOff" : "eye"} size={15} />
              </button>
            </div>
          </label>

          <label>
            <span>Xác nhận mật khẩu mới *</span>
            <div className="admin-pw-field">
              <input
                type={showConfirm ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Nhập lại mật khẩu mới"
                autoComplete="new-password"
                required
              />
              <button
                type="button"
                className="admin-pw-btn"
                onClick={() => setShowConfirm(!showConfirm)}
                aria-label={showConfirm ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
              >
                <Icon name={showConfirm ? "eyeOff" : "eye"} size={15} />
              </button>
            </div>
          </label>

          <div className="admin-modal-actions">
            <button type="button" className="admin-secondary-button" onClick={onClose} disabled={loading}>
              Hủy
            </button>
            <button type="submit" className="admin-primary-button" disabled={loading}>
              {loading ? "Đang cập nhật..." : "Cập nhật mật khẩu"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

function ChangePasswordCard({ adminUser }) {
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState(null);

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "https://web-kinh-doanh-api.onrender.com";

  async function handleSubmit(e) {
    e.preventDefault();
    setAlert(null);

    const oldPass = oldPassword.trim();
    const newPass = newPassword.trim();
    const confirmPass = confirmPassword.trim();

    if (!oldPass || !newPass || !confirmPass) {
      setAlert({ type: "error", message: "Vui lòng nhập đầy đủ cả 3 trường mật khẩu." });
      return;
    }

    if (newPass.length < 6) {
      setAlert({ type: "error", message: "Mật khẩu mới phải có tối thiểu 6 ký tự." });
      return;
    }

    if (newPass !== confirmPass) {
      setAlert({ type: "error", message: "Mật khẩu mới và xác nhận mật khẩu không khớp nhau." });
      return;
    }

    if (newPass === oldPass) {
      setAlert({ type: "error", message: "Mật khẩu mới không được trùng với mật khẩu cũ." });
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/change-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: adminUser?.username || "admin",
          oldPassword: oldPass,
          newPassword: newPass,
          confirmPassword: confirmPass,
        }),
      });

      const result = await response.json().catch(() => null);

      if (response.ok && result?.success) {
        setAlert({ type: "success", message: result?.message || "Đổi mật khẩu thành công! Mật khẩu mới đã được lưu vào hệ thống." });
        setOldPassword("");
        setNewPassword("");
        setConfirmPassword("");
      } else {
        const msg = result?.message || (response.status === 400 ? "Mật khẩu cũ không chính xác hoặc dữ liệu không hợp lệ." : "Đổi mật khẩu thất bại. Vui lòng thử lại.");
        setAlert({ type: "error", message: msg });
      }
    } catch (err) {
      console.error("Change password error:", err);
      setAlert({ type: "error", message: "Không thể kết nối đến máy chủ API. Vui lòng kiểm tra kết nối mạng." });
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="admin-panel admin-settings-panel">
      <span className="admin-settings-icon password-icon"><Icon name="lock" size={22} /></span>
      <h2>Đổi mật khẩu</h2>
      <p>Cập nhật mật khẩu đăng nhập cho tài khoản quản trị ({adminUser?.username || "admin"}).</p>

      {alert && (
        <div className={`admin-settings-alert ${alert.type === "success" ? "alert-success" : "alert-error"}`} role="alert">
          <Icon name={alert.type === "success" ? "check" : "close"} size={16} />
          <span>{alert.message}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="admin-password-form">
        <label>
          <span>Mật khẩu cũ *</span>
          <div className="admin-pw-field">
            <input
              type={showOld ? "text" : "password"}
              value={oldPassword}
              onChange={(e) => setOldPassword(e.target.value)}
              placeholder="Nhập mật khẩu hiện tại"
              autoComplete="current-password"
            />
            <button
              type="button"
              className="admin-pw-btn"
              onClick={() => setShowOld(!showOld)}
              aria-label={showOld ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
            >
              <Icon name={showOld ? "eyeOff" : "eye"} size={15} />
            </button>
          </div>
        </label>

        <label>
          <span>Mật khẩu mới *</span>
          <div className="admin-pw-field">
            <input
              type={showNew ? "text" : "password"}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Tối thiểu 6 ký tự"
              autoComplete="new-password"
            />
            <button
              type="button"
              className="admin-pw-btn"
              onClick={() => setShowNew(!showNew)}
              aria-label={showNew ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
            >
              <Icon name={showNew ? "eyeOff" : "eye"} size={15} />
            </button>
          </div>
        </label>

        <label>
          <span>Xác nhận mật khẩu mới *</span>
          <div className="admin-pw-field">
            <input
              type={showConfirm ? "text" : "password"}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Nhập lại mật khẩu mới"
              autoComplete="new-password"
            />
            <button
              type="button"
              className="admin-pw-btn"
              onClick={() => setShowConfirm(!showConfirm)}
              aria-label={showConfirm ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
            >
              <Icon name={showConfirm ? "eyeOff" : "eye"} size={15} />
            </button>
          </div>
        </label>

        <button type="submit" className="admin-primary-button admin-pw-submit" disabled={loading}>
          {loading ? "Đang cập nhật..." : "Cập nhật mật khẩu"}
        </button>
      </form>
    </section>
  );
}

function AdminDashboard({ adminUser, onLogout }) {
  const [section, setSection] = useState("overview");
  const [query, setQuery] = useState("");
  const [orderFilter, setOrderFilter] = useState("Tất cả");
  const [productFilter, setProductFilter] = useState("Tất cả");
  const [productRows, setProductRows] = useState(initialProducts);
  const [orderRows, setOrderRows] = useState(initialOrders);
  const [editingProduct, setEditingProduct] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showChangePasswordModal, setShowChangePasswordModal] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [notifTab, setNotifTab] = useState("all");
  const [readNotifIds, setReadNotifIds] = useState(() => {
    try {
      const saved = window.localStorage.getItem("mmtt:admin_read_notifications");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [liveToast, setLiveToast] = useState(null);
  const [realtimeState, setRealtimeState] = useState("connecting");
  const dropdownRef = useRef(null);
  const notifRef = useRef(null);
  const knownOrderIdsRef = useRef(null);

  useEffect(() => {
    try {
      window.localStorage.setItem("mmtt:admin_read_notifications", JSON.stringify(readNotifIds));
    } catch {}
  }, [readNotifIds]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setUserDropdownOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotifDropdownOpen(false);
      }
    }
    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setUserDropdownOpen(false);
        setNotifDropdownOpen(false);
      }
    }
    if (userDropdownOpen || notifDropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [userDropdownOpen, notifDropdownOpen]);

  const matchingProducts = useMemo(() => productRows.filter((product) => {
    const searchMatches = `${product.name} ${product.category} ${product.sku}`.toLowerCase().includes(query.toLowerCase());
    const filterMatches = productFilter === "Tất cả"
      || (productFilter === "Hết hàng" ? product.stock === 0 : productFilter === "Sắp hết" ? product.stock > 0 && product.stock < 10 : product.stock >= 10);
    return searchMatches && filterMatches;
  }), [productFilter, productRows, query]);

  const matchingOrders = useMemo(() => orderRows.filter((order) => {
    const searchMatches = `${order.id} ${order.customer} ${order.phone}`.toLowerCase().includes(query.toLowerCase());
    return searchMatches && (orderFilter === "Tất cả" || order.status === orderFilter);
  }), [orderFilter, orderRows, query]);

  const totalRevenue = orderRows
    .filter((order) => order.status !== "Đã hủy")
    .reduce((sum, order) => sum + order.amount, 0);
  const customers = new Set(orderRows.map((order) => order.phone)).size;
  const pageTitle = pageTitles[section];
  const now = new Date();
  const dateLabel = new Intl.DateTimeFormat("vi-VN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(now).toUpperCase();
  const greeting = now.getHours() < 12
    ? "Chào buổi sáng"
    : now.getHours() < 18
      ? "Chào buổi chiều"
      : "Chào buổi tối";

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "https://web-kinh-doanh-api.onrender.com";

  const loadProducts = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/products?pageSize=200`);
      if (res.ok) {
        const json = await res.json();
        const items = json?.data?.items || json?.items;
        if (Array.isArray(items) && items.length > 0) {
          const mapped = items.map((p) => ({
            id: p.id,
            name: p.name,
            sku: `MM-${String(p.id).padStart(3, "0")}`,
            category: p.category,
            amount: p.price,
            oldAmount: p.oldPrice || 0,
            price: formatPrice(p.price),
            oldPrice: p.oldPrice ? formatPrice(p.oldPrice) : "",
            stock: p.stock,
            image: p.image,
            badge: p.badge || "",
            description: p.description || "",
            detail: p.detail || "",
          }));
          setProductRows(mapped);
        }
      }
    } catch (err) {
      console.error("Error loading products:", err);
    }
  }, [API_BASE_URL]);

  const loadOrders = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/orders?pageSize=200`);
      if (res.ok) {
        const json = await res.json();
        const items = json?.data?.items || json?.items;
        if (Array.isArray(items) && items.length > 0) {
          const mapped = items.map((o) => ({
            id: o.orderNumber,
            dbId: o.id,
            customer: o.customerName,
            phone: o.phone,
            email: o.email || "",
            address: o.address,
            note: o.note || "",
            date: new Intl.DateTimeFormat("vi-VN", {
              day: "2-digit",
              month: "2-digit",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            }).format(new Date(o.createdAtUtc)),
            amount: o.subtotal,
            status: o.status,
            statusRaw: o.statusRaw,
            items: o.items ? o.items.reduce((sum, item) => sum + item.quantity, 0) : 0,
            orderItems: o.items || [],
          }));
          if (knownOrderIdsRef.current !== null) {
            const newestNewOrder = mapped.find((o) => !knownOrderIdsRef.current.has(o.id));
            if (newestNewOrder) {
              setLiveToast({
                id: newestNewOrder.id,
                title: `Đơn hàng mới #${newestNewOrder.id}`,
                message: `${newestNewOrder.customer} · ${formatPrice(newestNewOrder.amount)}`,
                order: newestNewOrder,
              });
            }
          }
          knownOrderIdsRef.current = new Set(mapped.map((o) => o.id));
          setOrderRows(mapped);
        }
      }
    } catch (err) {
      console.error("Lỗi khi tải danh sách đơn hàng:", err);
    }
  }, [API_BASE_URL]);

  useEffect(() => {
    if (!liveToast) return;
    const timer = window.setTimeout(() => setLiveToast(null), 6000);
    return () => window.clearTimeout(timer);
  }, [liveToast]);

  const notifications = useMemo(() => {
    const orderAlerts = orderRows
      .filter((order) => order.status === "Chờ xác nhận")
      .map((order) => ({
        id: `order:${order.id}`,
        category: "order",
        tone: "order",
        icon: "receipt",
        title: `Đơn mới #${order.id}`,
        message: `${order.customer} đặt ${order.items} sản phẩm · ${formatPrice(order.amount)}`,
        time: order.date,
        order,
      }));

    const stockAlerts = productRows
      .filter((product) => product.stock < 10)
      .sort((a, b) => a.stock - b.stock)
      .map((product) => ({
        id: `stock:${product.stock === 0 ? "out" : "low"}:${product.id}`,
        category: "stock",
        tone: product.stock === 0 ? "danger" : "warning",
        icon: product.stock === 0 ? "alert" : "layers",
        title: product.stock === 0 ? `Hết hàng: ${product.name}` : `Sắp hết: ${product.name}`,
        message: product.stock === 0
          ? `Mã ${product.sku} đã hết tồn kho (0 sản phẩm)`
          : `Mã ${product.sku} chỉ còn ${product.stock} sản phẩm trong kho`,
        time: product.category,
        product,
      }));

    return [...orderAlerts, ...stockAlerts];
  }, [orderRows, productRows]);

  const readSet = useMemo(() => new Set(readNotifIds), [readNotifIds]);
  const unreadCount = useMemo(
    () => notifications.filter((item) => !readSet.has(item.id)).length,
    [notifications, readSet],
  );
  const filteredNotifications = useMemo(
    () => (notifTab === "all" ? notifications : notifications.filter((item) => item.category === notifTab)),
    [notifications, notifTab],
  );

  function markNotifRead(id) {
    setReadNotifIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  }

  function markAllNotifsRead() {
    const allIds = notifications.map((item) => item.id);
    setReadNotifIds((prev) => Array.from(new Set([...prev, ...allIds])));
  }

  function handleNotifClick(item) {
    markNotifRead(item.id);
    setNotifDropdownOpen(false);
    if (item.category === "order" && item.order) {
      setSection("orders");
      setSelectedOrder(item.order);
    } else if (item.category === "stock" && item.product) {
      setSection("inventory");
      setProductFilter(item.product.stock === 0 ? "Hết hàng" : "Sắp hết");
      setEditingProduct(item.product);
    }
  }

  useEffect(() => {
    loadProducts();
    loadOrders();

    let disposed = false;
    const connection = new signalR.HubConnectionBuilder()
      .withUrl(`${API_BASE_URL}/hubs/admin-notifications`)
      .withAutomaticReconnect([0, 2000, 5000, 10000, 30000])
      .configureLogging(signalR.LogLevel.Warning)
      .build();

    connection.on("OrderCreated", () => {
      if (disposed) return;
      loadOrders();
      loadProducts();
    });

    connection.on("OrderStatusUpdated", () => {
      if (disposed) return;
      loadOrders();
    });

    connection.on("InventoryChanged", () => {
      if (disposed) return;
      loadProducts();
    });

    connection.onreconnecting(() => {
      if (!disposed) setRealtimeState("reconnecting");
    });

    connection.onreconnected(() => {
      if (disposed) return;
      setRealtimeState("connected");
      loadOrders();
      loadProducts();
    });

    connection.onclose(() => {
      if (!disposed) setRealtimeState("disconnected");
    });

    connection
      .start()
      .then(() => {
        if (disposed) {
          connection.stop().catch(() => {});
          return;
        }
        setRealtimeState("connected");
      })
      .catch((err) => {
        if (!disposed) {
          setRealtimeState("disconnected");
          console.warn("SignalR fallback to polling:", err?.message || err);
        }
      });

    function handleStorage(e) {
      if (e.key === "mmtt:order_ping") {
        loadOrders();
      }
    }
    function handleNewOrder() {
      loadOrders();
    }
    function handleFocus() {
      loadOrders();
      loadProducts();
    }

    window.addEventListener("storage", handleStorage);
    window.addEventListener("mmtt:new_order", handleNewOrder);
    window.addEventListener("focus", handleFocus);

    // Fallback polling phòng trường hợp Render Free ngủ đông hoặc proxy chặn WebSocket
    const interval = setInterval(() => {
      loadOrders();
    }, 45000);

    return () => {
      disposed = true;
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("mmtt:new_order", handleNewOrder);
      window.removeEventListener("focus", handleFocus);
      clearInterval(interval);
      connection.stop().catch(() => {});
    };
  }, [API_BASE_URL, loadProducts, loadOrders]);

  useEffect(() => {
    if (section === "orders" || section === "overview" || section === "customers") {
      loadOrders();
    }
  }, [section, loadOrders]);

  async function saveProduct(values) {
    if (editingProduct && !editingProduct.isNew) {
      const res = await fetch(`${API_BASE_URL}/api/products/${editingProduct.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: values.name,
          category: values.category,
          price: values.amount,
          oldPrice: values.oldAmount,
          stock: values.stock,
        }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(json?.message || "Cập nhật sản phẩm thất bại.");
      }
      const updated = json?.data || json?.value?.data;
      setProductRows((rows) => rows.map((row) => row.id === editingProduct.id
        ? {
            ...row,
            name: updated?.name || values.name,
            category: updated?.category || values.category,
            amount: updated?.price ?? values.amount,
            oldAmount: updated?.oldPrice ?? values.oldAmount,
            price: formatPrice(updated?.price ?? values.amount),
            oldPrice: (updated?.oldPrice ?? values.oldAmount) ? formatPrice(updated?.oldPrice ?? values.oldAmount) : "",
            stock: updated?.stock ?? values.stock,
          }
        : row));
    } else {
      const res = await fetch(`${API_BASE_URL}/api/products`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: values.name,
          category: values.category,
          price: values.amount,
          oldPrice: values.oldAmount,
          stock: values.stock,
          image: "photo-1596462502278-27bfdc403348",
          badge: "Mới về",
        }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(json?.message || "Thêm sản phẩm thất bại.");
      }
      const created = json?.data || json?.value?.data;
      const newId = created?.id || (Math.max(0, ...productRows.map((row) => row.id)) + 1);
      setProductRows((rows) => [{
        id: newId,
        sku: `MM-${String(newId).padStart(3, "0")}`,
        name: created?.name || values.name,
        category: created?.category || values.category,
        amount: created?.price ?? values.amount,
        oldAmount: created?.oldPrice ?? values.oldAmount,
        price: formatPrice(created?.price ?? values.amount),
        oldPrice: (created?.oldPrice ?? values.oldAmount) ? formatPrice(created?.oldPrice ?? values.oldAmount) : "",
        stock: created?.stock ?? values.stock,
        rating: "5",
        image: created?.image || "photo-1596462502278-27bfdc403348",
        badge: created?.badge || "Mới về",
        description: created?.description || "",
        detail: created?.detail || "",
      }, ...rows]);
    }
    setEditingProduct(null);
  }

  async function deleteProduct(productId) {
    const res = await fetch(`${API_BASE_URL}/api/products/${productId}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      const json = await res.json().catch(() => null);
      throw new Error(json?.message || "Xóa sản phẩm thất bại.");
    }
    setProductRows((rows) => rows.filter((row) => row.id !== productId));
    setEditingProduct(null);
  }

  async function updateOrderStatus(orderId, status) {
    setOrderRows((rows) => rows.map((row) => row.id === orderId ? { ...row, status } : row));
    setSelectedOrder((order) => order ? { ...order, status } : order);

    try {
      const res = await fetch(`${API_BASE_URL}/api/orders/${orderId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      if (!res.ok) {
        const json = await res.json().catch(() => null);
        throw new Error(json?.message || "Không thể cập nhật trạng thái đơn hàng.");
      }
    } catch (err) {
      console.error("Lỗi cập nhật trạng thái đơn hàng:", err);
      alert("Lỗi khi lưu trạng thái: " + err.message);
      loadOrders();
    }
  }

  async function updateStock(productId, delta) {
    setProductRows((rows) => rows.map((row) => row.id === productId
      ? { ...row, stock: Math.max(0, row.stock + delta) }
      : row));

    try {
      const res = await fetch(`${API_BASE_URL}/api/products/${productId}/stock`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ delta }),
      });
      if (res.ok) {
        const json = await res.json();
        if (json?.data?.stock !== undefined) {
          setProductRows((rows) => rows.map((row) => row.id === productId
            ? { ...row, stock: json.data.stock }
            : row));
        }
      }
    } catch (err) {
      console.error("Failed to update stock:", err);
    }
  }

  function renderProducts(inventoryOnly = false) {
    return (
      <>
        <div className="admin-panel-toolbar">
          <div className="admin-filter-pills">
            {(inventoryOnly ? ["Tất cả", "Sắp hết", "Hết hàng"] : ["Tất cả", "Còn hàng", "Sắp hết", "Hết hàng"]).map((filter) => (
              <button key={filter} className={productFilter === filter ? "active" : ""} onClick={() => setProductFilter(filter)}>{filter}</button>
            ))}
          </div>
          {!inventoryOnly && <button className="admin-primary-button" onClick={() => setEditingProduct({ isNew: true })}><Icon name="plus" size={16} />Thêm sản phẩm</button>}
        </div>
        <div className="admin-table-scroll">
          <table className="admin-table admin-product-table">
            <thead><tr><th>Sản phẩm</th><th>Mã SKU</th><th>Danh mục</th>{!inventoryOnly && <th>Giá bán</th>}<th>Tồn kho</th><th>Trạng thái</th>{inventoryOnly && <th>Điều chỉnh</th>}{!inventoryOnly && <th />}</tr></thead>
            <tbody>
              {matchingProducts.map((product) => (
                <tr key={product.id}>
                  <td><div className="admin-product-cell"><ProductThumbnail product={product} /><strong>{product.name}</strong></div></td>
                  <td className="admin-sku">{product.sku}</td>
                  <td>{product.category}</td>
                  {!inventoryOnly && <td className="admin-money">{formatPrice(product.amount)}</td>}
                  <td><span className={product.stock < 10 ? "admin-low-stock" : ""}>{product.stock}</span></td>
                  <td><span className={`admin-status ${product.stock === 0 ? "cancelled" : product.stock < 10 ? "pending" : "done"}`}><i />{product.stock === 0 ? "Hết hàng" : product.stock < 10 ? "Sắp hết" : "Còn hàng"}</span></td>
                  {inventoryOnly
                    ? <td><div className="admin-stock-adjust"><button aria-label={`Giảm tồn ${product.name}`} onClick={() => updateStock(product.id, -1)}><Icon name="minus" size={14} /></button><button aria-label={`Tăng tồn ${product.name}`} onClick={() => updateStock(product.id, 1)}><Icon name="plus" size={14} /></button></div></td>
                    : <td><button className="admin-icon-button" aria-label={`Chỉnh sửa ${product.name}`} onClick={() => setEditingProduct(product)}><Icon name="more" size={17} /></button></td>}
                </tr>
              ))}
              {matchingProducts.length === 0 && <tr><td className="admin-empty" colSpan={inventoryOnly ? 7 : 6}>Không tìm thấy sản phẩm phù hợp.</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="admin-table-footer">Hiển thị {matchingProducts.length} trên {productRows.length} sản phẩm <span>Dữ liệu thời gian thực từ CSDL</span></div>
      </>
    );
  }

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <a
          className="admin-brand"
          href={import.meta.env.BASE_URL || "/"}
          onClick={(e) => {
            e.preventDefault();
            navigateTo(import.meta.env.BASE_URL || "/");
          }}
          aria-label="Quay lại cửa hàng"
        >
          <span className="admin-brand-mark">M</span>
          <span><strong>MMTT</strong><small>QUẢN TRỊ CỬA HÀNG</small></span>
        </a>
        <div className="admin-nav-label">MENU CHÍNH</div>
        <nav className="admin-navigation" aria-label="Điều hướng quản trị">
          {navigation.map((item) => (
            <button key={item.id} className={section === item.id ? "active" : ""} aria-label={item.label} onClick={() => { setSection(item.id); setQuery(""); }}>
              <Icon name={item.icon} /><span>{item.label}</span>{item.id === "orders" && <small>{orderRows.length}</small>}
            </button>
          ))}
        </nav>
        <div className="admin-sidebar-bottom">
          <a
            className="admin-sidebar-back-link"
            href={import.meta.env.BASE_URL || "/"}
            onClick={(e) => {
              e.preventDefault();
              navigateTo(import.meta.env.BASE_URL || "/");
            }}
            title="Quay lại cửa hàng MMTT"
          >
            <Icon name="arrow" size={14} />
            <span>Về cửa hàng</span>
          </a>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <div className="admin-breadcrumb"><span>MMTT</span><Icon name="chevron" size={14} /><strong>{pageTitle[0]}</strong></div>
          <div className="admin-topbar-actions">
            <label className="admin-search"><Icon name="search" size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Tìm kiếm..." aria-label="Tìm kiếm" /><kbd>⌘ K</kbd></label>

            <div className="admin-notification-container" ref={notifRef}>
              <button
                type="button"
                className={`admin-notification ${notifDropdownOpen ? "open" : ""}`}
                aria-label={`Thông báo${unreadCount > 0 ? ` (${unreadCount} chưa đọc)` : ""}`}
                aria-expanded={notifDropdownOpen}
                aria-haspopup="true"
                onClick={() => {
                  setUserDropdownOpen(false);
                  setNotifDropdownOpen((prev) => !prev);
                }}
              >
                <Icon name="bell" size={18} />
                {unreadCount > 0 && (
                  <span className="admin-notification-badge">{unreadCount > 99 ? "99+" : unreadCount}</span>
                )}
              </button>

              {notifDropdownOpen && (
                <div className="admin-notification-dropdown" role="region" aria-label="Danh sách thông báo">
                  <div className="admin-notif-header">
                    <div className="admin-notif-title">
                      <strong>Thông báo</strong>
                      {unreadCount > 0 && <span className="admin-notif-count-pill">{unreadCount} mới</span>}
                      <span
                        className={`admin-realtime-pill ${realtimeState}`}
                        title={realtimeState === "connected" ? "Đã kết nối SignalR WebSocket thời gian thực" : "Đang đồng bộ tự động"}
                      >
                        <i />
                        {realtimeState === "connected" ? "Live" : realtimeState === "reconnecting" ? "Kết nối lại" : "Auto"}
                      </span>
                    </div>
                    <button
                      type="button"
                      className="admin-notif-mark-all"
                      disabled={unreadCount === 0}
                      onClick={markAllNotifsRead}
                    >
                      <Icon name="checkAll" size={13} />
                      <span>Đánh dấu đã đọc</span>
                    </button>
                  </div>

                  <div className="admin-notif-tabs" role="tablist">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={notifTab === "all"}
                      className={notifTab === "all" ? "active" : ""}
                      onClick={() => setNotifTab("all")}
                    >
                      Tất cả <small>{notifications.length}</small>
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={notifTab === "order"}
                      className={notifTab === "order" ? "active" : ""}
                      onClick={() => setNotifTab("order")}
                    >
                      Đơn mới <small>{notifications.filter((n) => n.category === "order").length}</small>
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={notifTab === "stock"}
                      className={notifTab === "stock" ? "active" : ""}
                      onClick={() => setNotifTab("stock")}
                    >
                      Kho hàng <small>{notifications.filter((n) => n.category === "stock").length}</small>
                    </button>
                  </div>

                  <div className="admin-notif-list">
                    {filteredNotifications.length === 0 ? (
                      <div className="admin-notif-empty">
                        <span className="admin-notif-empty-icon"><Icon name="bell" size={20} /></span>
                        <strong>Không có thông báo nào</strong>
                        <small>Mọi đơn hàng và tồn kho đều đã ổn định.</small>
                      </div>
                    ) : (
                      filteredNotifications.map((item) => {
                        const isUnread = !readSet.has(item.id);
                        return (
                          <button
                            type="button"
                            key={item.id}
                            className={`admin-notif-item ${isUnread ? "unread" : ""}`}
                            onClick={() => handleNotifClick(item)}
                          >
                            <span className={`admin-notif-icon ${item.tone}`}>
                              <Icon name={item.icon} size={15} />
                            </span>
                            <div className="admin-notif-body">
                              <div className="admin-notif-row">
                                <strong>{item.title}</strong>
                                {isUnread && <span className="admin-notif-dot" aria-label="Chưa đọc" />}
                              </div>
                              <p>{item.message}</p>
                              <small>{item.time}</small>
                            </div>
                          </button>
                        );
                      })
                    )}
                  </div>

                  <div className="admin-notif-footer">
                    <button
                      type="button"
                      onClick={() => {
                        setNotifDropdownOpen(false);
                        setSection("orders");
                        setOrderFilter("Chờ xác nhận");
                      }}
                    >
                      Xem đơn chờ xác nhận
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setNotifDropdownOpen(false);
                        setSection("inventory");
                        setProductFilter("Sắp hết");
                      }}
                    >
                      Kiểm tra kho
                    </button>
                  </div>
                </div>
              )}
            </div>

            <span className="admin-topbar-divider" />

            <div className="admin-profile-menu-container" ref={dropdownRef}>
              <button
                type="button"
                className={`admin-header-profile-btn ${userDropdownOpen ? "open" : ""}`}
                onClick={() => {
                  setNotifDropdownOpen(false);
                  setUserDropdownOpen((prev) => !prev);
                }}
                aria-expanded={userDropdownOpen}
                aria-haspopup="true"
                title={`Tài khoản: ${adminUser?.name || "Admin MMTT"}`}
              >
                <span className="admin-profile-avatar">{adminUser?.name?.charAt(0) || "A"}</span>
                <div className="admin-header-profile-text">
                  <strong>{adminUser?.name || "Admin MMTT"}</strong>
                  <small>{adminUser?.role || "Admin"}</small>
                </div>
                <span className={`admin-profile-chevron ${userDropdownOpen ? "rotated" : ""}`}>
                  <Icon name="chevronDown" size={12} />
                </span>
              </button>

              {userDropdownOpen && (
                <div className="admin-profile-dropdown" role="menu">
                  <div className="admin-dropdown-header">
                    <span className="admin-profile-avatar-lg">{adminUser?.name?.charAt(0) || "A"}</span>
                    <div className="admin-dropdown-header-info">
                      <strong>{adminUser?.name || "Admin MMTT"}</strong>
                      <small>{adminUser?.email || "admin@mmtt.vn"}</small>
                    </div>
                  </div>
                  <div className="admin-dropdown-divider" />
                  <button
                    type="button"
                    className={`admin-dropdown-item ${section === "settings" ? "active" : ""}`}
                    role="menuitem"
                    onClick={() => {
                      setSection("settings");
                      setQuery("");
                      setUserDropdownOpen(false);
                    }}
                  >
                    <Icon name="settings" size={15} />
                    <span>Cài đặt</span>
                  </button>
                  <button
                    type="button"
                    className="admin-dropdown-item"
                    role="menuitem"
                    onClick={() => {
                      setUserDropdownOpen(false);
                      setShowChangePasswordModal(true);
                    }}
                  >
                    <Icon name="lock" size={15} />
                    <span>Đổi mật khẩu</span>
                  </button>
                  <div className="admin-dropdown-divider" />
                  <button
                    type="button"
                    className="admin-dropdown-item admin-dropdown-logout"
                    role="menuitem"
                    onClick={() => {
                      setUserDropdownOpen(false);
                      onLogout();
                    }}
                  >
                    <Icon name="logout" size={15} />
                    <span>Đăng xuất</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <div className="admin-page-content">
          <div className="admin-page-heading">
            <div><span className="admin-eyebrow">{dateLabel}</span><h1>{pageTitle[0]}</h1><p>{section === "overview" ? `${greeting}, Admin 👋` : pageTitle[1]}</p></div>
            {section === "overview" && <button className="admin-secondary-button" onClick={() => setSection("orders")}>Xem báo cáo <Icon name="arrow" size={15} /></button>}
          </div>

          {section === "overview" && (
            <>
              <div className="admin-stat-grid">
                <article className="admin-stat-card"><div className="admin-stat-top"><span>Doanh thu</span><i className="mint"><Icon name="trend" size={17} /></i></div><strong>{formatPrice(totalRevenue)}</strong><small className="admin-stat-trend">↗ Doanh thu tích lũy</small><div className="admin-sparkline teal"><i /><i /><i /><i /><i /><i /><i /><i /></div></article>
                <article className="admin-stat-card"><div className="admin-stat-top"><span>Đơn hàng</span><i className="blue"><Icon name="receipt" size={17} /></i></div><strong>{String(orderRows.length).padStart(2, "0")}</strong><small className="admin-stat-trend">Đơn hàng trong CSDL</small><div className="admin-sparkline blue-line"><i /><i /><i /><i /><i /><i /><i /><i /></div></article>
                <article className="admin-stat-card"><div className="admin-stat-top"><span>Sản phẩm</span><i className="peach"><Icon name="box" size={17} /></i></div><strong>{productRows.length}</strong><small className="admin-stat-neutral">Sản phẩm đang bán</small><div className="admin-sparkline orange-line"><i /><i /><i /><i /><i /><i /><i /><i /></div></article>
                <article className="admin-stat-card"><div className="admin-stat-top"><span>Khách hàng</span><i className="lavender"><Icon name="users" size={17} /></i></div><strong>{customers}</strong><small className="admin-stat-trend">Khách hàng đã đặt</small><div className="admin-sparkline purple-line"><i /><i /><i /><i /><i /><i /><i /><i /></div></article>
              </div>

              <div className="admin-overview-grid">
                <section className="admin-panel admin-revenue-panel">
                  <div className="admin-panel-heading"><div><h2>Doanh thu bán hàng</h2><p>Thống kê doanh thu trong tuần này</p></div><select aria-label="Chọn khoảng thời gian"><option>7 ngày qua</option><option>30 ngày qua</option></select></div>
                  <div className="admin-chart-summary"><strong>{formatPrice(totalRevenue)}</strong><span>↗ 12,8%</span></div>
                  <div className="admin-chart">
                    {[["T2", 38], ["T3", 62], ["T4", 48], ["T5", 78], ["T6", 55], ["T7", 92], ["CN", 69]].map(([day, height]) => <div className="admin-chart-column" key={day}><div className="admin-chart-track"><i style={{ height: `${height}%` }} /></div><small>{day}</small></div>)}
                  </div>
                </section>
                <section className="admin-panel admin-stock-panel">
                  <div className="admin-panel-heading"><div><h2>Tình trạng kho</h2><p>Số lượng sản phẩm hiện có</p></div><button className="admin-text-button" onClick={() => setSection("inventory")}>Chi tiết <Icon name="arrow" size={14} /></button></div>
                  <div className="admin-stock-total"><strong>{productRows.reduce((sum, product) => sum + product.stock, 0)}</strong><span>sản phẩm trong kho</span></div>
                  {productRows.filter((product) => product.stock < 15).slice(0, 4).map((product) => <div className="admin-stock-row" key={product.id}><ProductThumbnail product={product} /><span>{product.name}</span><strong className={product.stock < 10 ? "warning" : ""}>{product.stock} còn</strong></div>)}
                </section>
              </div>

              <section className="admin-panel admin-recent-panel">
                <div className="admin-panel-heading"><div><h2>Đơn hàng gần đây</h2><p>Cập nhật các đơn hàng mới nhất của cửa hàng</p></div><button className="admin-text-button" onClick={() => setSection("orders")}>Tất cả đơn hàng <Icon name="arrow" size={14} /></button></div>
                <OrdersTable orders={matchingOrders.slice(0, 5)} onSelect={setSelectedOrder} />
              </section>
            </>
          )}

          {section === "orders" && (
            <section className="admin-panel admin-list-panel">
              <div className="admin-panel-toolbar">
                <div className="admin-filter-pills">{["Tất cả", "Chờ xác nhận", "Đang giao", "Hoàn thành", "Đã hủy"].map((filter) => <button key={filter} className={orderFilter === filter ? "active" : ""} onClick={() => setOrderFilter(filter)}>{filter}</button>)}</div>
                <button className="admin-secondary-button" onClick={loadOrders}><Icon name="refresh" size={15} />Làm mới đơn</button>
              </div>
              <OrdersTable orders={matchingOrders} onSelect={setSelectedOrder} />
              <div className="admin-table-footer">Hiển thị {matchingOrders.length} trên {orderRows.length} đơn hàng <span>Dữ liệu thời gian thực từ CSDL</span></div>
            </section>
          )}

          {section === "products" && <section className="admin-panel admin-list-panel">{renderProducts()}</section>}
          {section === "inventory" && <section className="admin-panel admin-list-panel">{renderProducts(true)}</section>}

          {section === "customers" && (
            <section className="admin-panel admin-list-panel">
              <div className="admin-panel-heading"><div><h2>Danh sách khách hàng</h2><p>Khách hàng được tổng hợp từ dữ liệu đơn hàng trong CSDL.</p></div></div>
              <div className="admin-table-scroll"><table className="admin-table"><thead><tr><th>Khách hàng</th><th>Số điện thoại</th><th>Số đơn</th><th>Tổng chi tiêu</th><th>Địa chỉ gần nhất</th></tr></thead><tbody>
                {Array.from(orderRows.reduce((acc, order) => {
                  const key = order.phone;
                  if (!acc.has(key)) {
                    acc.set(key, {
                      customer: order.customer,
                      phone: order.phone,
                      email: order.email || `${order.customer.toLowerCase().replace(/\s+/g, ".")}@gmail.com`,
                      count: 0,
                      total: 0,
                      address: order.address,
                      date: order.date,
                    });
                  }
                  const entry = acc.get(key);
                  entry.count += 1;
                  if (order.status !== "Đã hủy") {
                    entry.total += order.amount;
                  }
                  return acc;
                }, new Map()).values()).filter((item) => `${item.customer} ${item.phone} ${item.address}`.toLowerCase().includes(query.toLowerCase())).map((item) => (
                  <tr key={item.phone}>
                    <td><div className="admin-customer-cell"><span className="admin-avatar">{item.customer.split(" ").slice(-1)[0].charAt(0)}</span><div><strong>{item.customer}</strong><small>{item.email}</small></div></div></td>
                    <td>{item.phone}</td>
                    <td>{item.count} đơn hàng</td>
                    <td className="admin-money">{formatPrice(item.total)}</td>
                    <td>{item.address}</td>
                  </tr>
                ))}
              </tbody></table></div>
              <div className="admin-table-footer">Tổng số {customers} khách hàng <span>Dữ liệu thời gian thực từ CSDL</span></div>
            </section>
          )}

          {section === "settings" && (
            <div className="admin-settings-container">
              <section className="admin-panel admin-settings-panel">
                <span className="admin-settings-icon"><Icon name="settings" size={24} /></span>
                <h2>Cài đặt cửa hàng</h2>
                <p>Thông tin cửa hàng trong hệ thống MMTT.</p>
                <label>Tên cửa hàng<input value="MMTT Store" readOnly /></label>
                <label>Email hỗ trợ<input value="hello@mmtt.vn" readOnly /></label>
                <div className="admin-demo-note">Bản demo chỉ hiển thị giao diện, cài đặt cửa hàng không được lưu.</div>
              </section>

              <ChangePasswordCard adminUser={adminUser} />
            </div>
          )}

          {section === "change_password" && (
            <div className="admin-settings-container single-card">
              <ChangePasswordCard adminUser={adminUser} />
            </div>
          )}
        </div>
      </main>

      {editingProduct && <ProductModal product={editingProduct.isNew ? null : editingProduct} onClose={() => setEditingProduct(null)} onSave={saveProduct} onDelete={deleteProduct} />}
      {selectedOrder && <OrderModal order={selectedOrder} onClose={() => setSelectedOrder(null)} onStatusChange={updateOrderStatus} />}
      {showChangePasswordModal && <ChangePasswordModal adminUser={adminUser} onClose={() => setShowChangePasswordModal(false)} />}

      {liveToast && (
        <div className="admin-live-toast" role="status">
          <span className="admin-notif-icon order"><Icon name="receipt" size={16} /></span>
          <div className="admin-live-toast-body">
            <strong>{liveToast.title}</strong>
            <small>{liveToast.message}</small>
          </div>
          <button
            type="button"
            className="admin-live-toast-action"
            onClick={() => {
              markNotifRead(`order:${liveToast.id}`);
              setSection("orders");
              setSelectedOrder(liveToast.order);
              setLiveToast(null);
            }}
          >
            Xem đơn
          </button>
          <button
            type="button"
            className="admin-icon-button"
            aria-label="Đóng thông báo"
            onClick={() => setLiveToast(null)}
          >
            <Icon name="close" size={14} />
          </button>
        </div>
      )}
    </div>
  );
}

function AdminPage() {
  const [adminUser, setAdminUser] = useState(getStoredAdminAuth);

  useEffect(() => {
    function handleAuthChange(e) {
      setAdminUser(e.detail);
    }
    window.addEventListener("mmtt:auth_change", handleAuthChange);
    return () => window.removeEventListener("mmtt:auth_change", handleAuthChange);
  }, []);

  function handleLogout() {
    clearStoredAdminAuth();
    setAdminUser(null);
  }

  if (!adminUser) {
    return <AdminLoginPage onLoginSuccess={(user) => setAdminUser(user)} />;
  }

  return <AdminDashboard adminUser={adminUser} onLogout={handleLogout} />;
}

export default AdminPage;
