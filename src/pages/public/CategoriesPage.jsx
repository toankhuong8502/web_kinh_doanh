import { CategoryGrid } from "@/components/public/CategoryGrid";
import { ROUTES } from "@/lib/constants/routes";

export function CategoriesPage({ categories = [], onNavigate, onSelectCategory }) {
  const countText = `${String(categories.length).padStart(2, "0")} danh mục`;

  return (
    <section className="catalog-page categories-page">
      <div className="page-breadcrumb">
        <button onClick={() => onNavigate(ROUTES.STORE.HOME)}>Trang chủ</button>
        <span>/</span>
        <strong>Danh mục</strong>
      </div>
      <div className="catalog-title">
        <div>
          <p className="catalog-eyebrow">KHÁM PHÁ MMTT</p>
          <h1>Danh mục sản phẩm</h1>
          <p>Chọn danh mục yêu thích để khám phá bộ sưu tập mỹ phẩm & thời trang nữ dành riêng cho bạn.</p>
        </div>
        <span className="catalog-count">{countText}</span>
      </div>
      <CategoryGrid categories={categories} onSelect={onSelectCategory} />
      <div className="category-note">MMTT tuyển chọn các sản phẩm làm đẹp và thời trang nữ chất lượng cao cho phong cách mỗi ngày.</div>
    </section>
  );
}
