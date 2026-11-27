import { Icon } from "@/components/common/Icon";
import { ROUTES } from "@/lib/constants/routes";

const NAV_ITEMS = [
  { id: ROUTES.ADMIN.OVERVIEW, label: "Tổng quan", icon: "grid" },
  { id: ROUTES.ADMIN.ORDERS, label: "Đơn hàng", icon: "receipt" },
  { id: ROUTES.ADMIN.PRODUCTS, label: "Sản phẩm", icon: "box" },
  { id: ROUTES.ADMIN.INVENTORY, label: "Kho hàng", icon: "layers" },
  { id: ROUTES.ADMIN.CUSTOMERS, label: "Khách hàng", icon: "users" },
];

export function AdminSidebar({ currentSection, onSelectSection }) {
  return (
    <aside className="admin-sidebar">
      <div className="admin-brand">
        <span className="admin-brand-icon"><Icon name="box" size={20} /></span>
        <div>
          <strong>MMTT Admin</strong>
          <small>Hệ thống Quản trị Cửa hàng</small>
        </div>
      </div>

      <nav className="admin-nav" aria-label="Menu quản trị">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            className={`admin-nav-item ${currentSection === item.id ? "active" : ""}`}
            onClick={() => onSelectSection(item.id)}
          >
            <Icon name={item.icon} size={18} />
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="admin-sidebar-footer">
        <a href="/" className="admin-store-link" target="_blank" rel="noopener noreferrer">
          <Icon name="arrow" size={15} />
          <span>Xem Storefront</span>
        </a>
      </div>
    </aside>
  );
}
