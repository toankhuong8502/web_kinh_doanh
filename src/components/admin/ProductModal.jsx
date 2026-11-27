import { Icon } from "@/components/common/Icon";

export function ProductModal({ product, categories = [], onClose, onSave }) {
  function submit(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    onSave({
      name: String(formData.get("name")).trim(),
      category: String(formData.get("category")),
      amount: Number(formData.get("price")),
      oldAmount: Number(formData.get("oldPrice")) || 0,
      stock: Number(formData.get("stock")),
    });
  }

  const defaultCategory = categories.length > 0 ? categories[0].name : "Mỹ phẩm";

  return (
    <div className="admin-modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="admin-modal" role="dialog" aria-modal="true" aria-labelledby="product-modal-title">
        <div className="admin-modal-heading">
          <div>
            <span className="admin-eyebrow">QUẢN LÝ SẢN PHẨM</span>
            <h2 id="product-modal-title">{product && !product.isNew ? "Chỉnh sửa sản phẩm" : "Thêm sản phẩm mới"}</h2>
          </div>
          <button className="admin-icon-button" aria-label="Đóng" onClick={onClose}><Icon name="close" /></button>
        </div>
        <form onSubmit={submit}>
          <label>
            Tên sản phẩm
            <input name="name" required maxLength="120" defaultValue={product?.name ?? ""} placeholder="Ví dụ: Serum dưỡng ẩm Hyaluronic" />
          </label>
          <label>
            Danh mục
            <select name="category" defaultValue={product?.category ?? defaultCategory}>
              {categories.map((cat) => (
                <option key={cat.name || cat}>{cat.name || cat}</option>
              ))}
            </select>
          </label>
          <div className="admin-form-row">
            <label>
              Giá bán (đ)
              <input name="price" type="number" min="1000" step="1000" required defaultValue={product?.amount ?? product?.rawPrice ?? ""} placeholder="299000" />
            </label>
            <label>
              Giá gốc (đ)
              <input name="oldPrice" type="number" min="0" step="1000" defaultValue={product?.oldAmount ?? ""} placeholder="390000" />
            </label>
          </div>
          <label>
            Số lượng tồn kho
            <input name="stock" type="number" min="0" max="99999" required defaultValue={product?.stock ?? 0} />
          </label>
          <p className="admin-demo-note">Dữ liệu được cập nhật trực tiếp vào danh sách sản phẩm quản trị.</p>
          <div className="admin-modal-actions">
            <button type="button" className="admin-secondary-button" onClick={onClose}>Hủy</button>
            <button type="submit" className="admin-primary-button">{product && !product.isNew ? "Lưu thay đổi" : "Thêm sản phẩm"}</button>
          </div>
        </form>
      </section>
    </div>
  );
}
