import { ProductThumbnail } from "@/components/admin/ProductThumbnail";

export function InventoryTab({
  products = [],
  filter = "Tất cả",
  onFilterChange,
  onAdjustStock,
}) {
  const filters = ["Tất cả", "Sắp hết", "Hết hàng"];

  return (
    <div className="admin-panel">
      <div className="admin-panel-toolbar">
        <div className="admin-filter-pills">
          {filters.map((f) => (
            <button
              key={f}
              className={filter === f ? "active" : ""}
              onClick={() => onFilterChange(f)}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="admin-table-scroll">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Sản phẩm</th>
              <th>Mã SKU</th>
              <th>Danh mục</th>
              <th>Tồn kho hiện tại</th>
              <th>Trạng thái</th>
              <th>Điều chỉnh số lượng</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => {
              const stockStatus = product.stock === 0 ? "Hết hàng" : product.stock < 10 ? "Sắp hết" : "Đủ hàng";
              const statusClass = product.stock === 0 ? "out-of-stock" : product.stock < 10 ? "low-stock" : "in-stock";

              return (
                <tr key={product.id}>
                  <td>
                    <div className="admin-product-cell">
                      <ProductThumbnail product={product} />
                      <strong>{product.name}</strong>
                    </div>
                  </td>
                  <td className="admin-sku">{product.sku}</td>
                  <td>{product.category}</td>
                  <td><strong style={{ fontSize: 14 }}>{product.stock}</strong></td>
                  <td><span className={`admin-stock-badge ${statusClass}`}>{stockStatus}</span></td>
                  <td>
                    <div className="admin-stepper" style={{ display: "inline-flex", gap: 6, alignItems: "center" }}>
                      <button
                        className="admin-secondary-button"
                        style={{ width: 28, height: 28, padding: 0 }}
                        disabled={product.stock <= 0}
                        onClick={() => onAdjustStock(product.id, -1)}
                      >
                        −
                      </button>
                      <button
                        className="admin-secondary-button"
                        style={{ width: 28, height: 28, padding: 0 }}
                        onClick={() => onAdjustStock(product.id, 1)}
                      >
                        +
                      </button>
                      <button
                        className="admin-secondary-button"
                        style={{ padding: "4px 8px", fontSize: 11 }}
                        onClick={() => onAdjustStock(product.id, 10)}
                      >
                        +10
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
