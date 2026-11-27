import { ProductCard } from "./ProductCard";

export function ProductGrid({ items, onAddToCart, onFavorite, onOpenProduct }) {
  if (!items || items.length === 0) {
    return <div className="no-products">Không tìm thấy sản phẩm phù hợp. Hãy thử từ khóa khác.</div>;
  }

  return (
    <div className="product-grid">
      {items.map((product) => (
        <ProductCard
          key={product.id || product.name}
          product={product}
          onOpenProduct={onOpenProduct}
          onAddToCart={onAddToCart}
          onFavorite={onFavorite}
        />
      ))}
    </div>
  );
}
