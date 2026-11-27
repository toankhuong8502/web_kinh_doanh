import { Icon } from "@/components/common/Icon";

export function AdminHeader({
  title,
  subtitle,
  query,
  onSearch,
  onNewProduct,
}) {
  return (
    <header className="admin-header">
      <div className="admin-header-title">
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>

      <div className="admin-header-actions">
        <div className="admin-search-wrap">
          <Icon name="search" size={16} />
          <input
            type="search"
            value={query}
            onChange={(e) => onSearch(e.target.value)}
            placeholder="Tìm kiếm nhanh..."
            aria-label="Tìm kiếm nhanh"
          />
        </div>

        {onNewProduct && (
          <button className="admin-primary-button" onClick={onNewProduct}>
            <Icon name="plus" size={16} />
            <span>Thêm sản phẩm</span>
          </button>
        )}
      </div>
    </header>
  );
}
