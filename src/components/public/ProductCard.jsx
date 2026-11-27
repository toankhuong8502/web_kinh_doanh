import { Icon } from "@/components/common/Icon";
import { Photo } from "@/components/common/Photo";

export function ProductCard({ product, onOpenProduct, onAddToCart, onFavorite }) {
  return (
    <article className="shop-product">
      <div className="product-photo-wrap">
        <button
          className="product-open-image"
          aria-label={`Xem chi tiết ${product.name}`}
          onClick={() => onOpenProduct(product)}
        >
          <Photo id={product.image} alt={product.name} />
        </button>
        {product.badge && (
          <span
            className={`product-badge ${
              product.badge === "Giảm giá" ? "sale" : product.badge === "Mới về" ? "new" : ""
            }`}
          >
            {product.badge}
          </span>
        )}
        <button
          className="favorite-button"
          aria-label={`Yêu thích ${product.name}`}
          onClick={onFavorite}
        >
          <Icon name="heart" size={16} />
        </button>
      </div>

      <div className="product-details">
        <p className="product-category">{product.category}</p>
        <h3>
          <button className="product-title-button" onClick={() => onOpenProduct(product)}>
            {product.name}
          </button>
        </h3>
        <div className="rating">
          <span>★★★★★</span>
          <small>({product.rating})</small>
        </div>
        <div className="product-buy-row">
          <div>
            <strong>{product.price}</strong>
            {product.oldPrice && <del>{product.oldPrice}</del>}
          </div>
          <button
            className="add-cart"
            aria-label={`Thêm ${product.name} vào giỏ hàng`}
            onClick={() => onAddToCart(product)}
          >
            <Icon name="cart" size={16} />
          </button>
        </div>
      </div>
    </article>
  );
}
