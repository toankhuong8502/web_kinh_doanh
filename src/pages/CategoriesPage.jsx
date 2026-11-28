import { CategoryGrid } from "../components/StoreUi";
import { categories as defaultCategories } from "../data/store";

export default function CategoriesPage({ onHome, onSelectCategory, categories = defaultCategories }) {
  const countLabel = categories.length < 10 ? `0${categories.length} danh mục` : `${categories.length} danh mục`;
  return (
    <section className="catalog-page categories-page">
      <div className="page-breadcrumb"><button onClick={onHome}>Trang chủ</button><span>/</span><strong>Danh mục</strong></div>
      <div className="catalog-title"><div><p className="catalog-eyebrow">KHÁM PHÁ MMTT</p><h1>Danh mục sản phẩm</h1><p>Chọn danh mục yêu thích để khám phá bộ sưu tập dành riêng cho bạn.</p></div><span className="catalog-count">{countLabel}</span></div>
      <CategoryGrid onSelect={onSelectCategory} items={categories} />
      <div className="category-note">MMTT tuyển chọn các sản phẩm làm đẹp và thời trang nữ cho phong cách mỗi ngày.</div>
    </section>
  );
}
