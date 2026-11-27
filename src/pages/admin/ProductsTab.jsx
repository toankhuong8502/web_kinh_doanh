import { Icon } from "@/components/common/Icon";
import { ProductThumbnail } from "@/components/admin/ProductThumbnail";
import { formatPrice } from "@/lib/utils/format";

export function ProductsTab({
  products = [],
  filter = "Tất cả",
  onFilterChange,
  onEditProduct,
  onNewProduct,
}) {
  const filters = ["Tất cả", "Còn hàng", "Sắp hết", "Hết hàng"];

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
        <button className="admin-primary-button" onClick={onNewProduct}>
          <Icon name="plus" size={16} />
          <span>Thêm sản phẩm</span>
        </button>
      </div>

      <div className="admin-table-scroll">
        <table className="admin-table admin-product-table">
          <thead>
            <tr>
              <th>Sản phẩm</th>
              <th>Mã SKU</th>
              <th>Danh mục</th>
              <th>Giá bán</th>
              <th>Tồn kho</th>
              <th>Trạng thái</th>
              <th>Hành động</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => {
              const stockStatus = product.stock === 0 ? "Hết hàng" : product.stock < 10 ? "Sắp hết" : "Còn hàng";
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
                  <td className="admin-money">{product.price || formatPrice(product.rawPrice)}</td>
                  <td><strong>{product.stock}</strong></td>
                  <td><span className={`admin-stock-badge ${statusClass}`}>{stockStatus}</span></td>
                  <td>
                    <button className="admin-secondary-button" style={{ padding: "4px 10px", fontSize: 11 }} onClick={() => onEditProduct(product)}>
                      Sửa
                    </button>
                  </td>
                </tr>
              );
            })}
            {products.length === 0 && (
              <tr>
                <td className="admin-empty" colSpan="7">Không tìm thấy sản phẩm phù hợp.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
