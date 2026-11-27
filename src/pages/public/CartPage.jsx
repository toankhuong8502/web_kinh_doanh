import { useState } from "react";
import { Icon } from "@/components/common/Icon";
import { Photo } from "@/components/common/Photo";
import { CheckoutModal } from "@/components/public/CheckoutModal";
import { ROUTES } from "@/lib/constants/routes";
import { formatPrice } from "@/lib/utils/format";
import { useCartStore } from "@/stores/useCartStore";

export function CartPage({ onNavigate }) {
  const [showCheckout, setShowCheckout] = useState(false);

  const cartItems = useCartStore((state) => state.items);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeItem = useCartStore((state) => state.removeItem);
  const clearCart = useCartStore((state) => state.clearCart);
  const cartCount = useCartStore((state) => state.getCount());
  const cartSubtotal = useCartStore((state) => state.getSubtotal());

  const shippingFee = cartSubtotal >= 299000 ? 0 : 30000;
  const finalTotal = cartSubtotal + shippingFee;

  return (
    <section className="catalog-page cart-page">
      <div className="page-breadcrumb">
        <button onClick={() => onNavigate(ROUTES.STORE.HOME)}>Trang chủ</button>
        <span>/</span>
        <strong>Giỏ hàng</strong>
      </div>
      <div className="catalog-title">
        <div>
          <p className="catalog-eyebrow">MMTT SHOPPING BAG</p>
          <h1>Giỏ hàng của bạn</h1>
          <p>{cartCount} sản phẩm trong giỏ hàng</p>
        </div>
      </div>

      {cartItems.length === 0 ? (
        <div className="cart-empty">
          <span className="cart-empty-icon"><Icon name="cart" size={30} /></span>
          <h2>Giỏ hàng đang trống</h2>
          <p>Hãy khám phá các sản phẩm yêu thích của bạn tại MMTT.</p>
          <button className="cart-continue-button" onClick={() => onNavigate(ROUTES.STORE.PRODUCTS)}>
            Tiếp tục mua sắm
          </button>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="cart-items">
            {cartItems.map((item) => (
              <article className="cart-item" key={`${item.name}-${item.size}`}>
                <Photo id={item.image} alt={item.name} className="cart-item-image" />
                <div className="cart-item-info">
                  <span className="product-category">{item.category}</span>
                  <h2>{item.name}</h2>
                  {item.size && <small>Kích cỡ: {item.size}</small>}
                  <strong>{item.price}</strong>
                  <div className="cart-item-controls">
                    <div className="cart-quantity">
                      <button
                        aria-label={`Giảm số lượng ${item.name}`}
                        disabled={item.quantity <= 1}
                        onClick={() => updateQuantity(item.name, item.size, item.quantity - 1)}
                      >
                        −
                      </button>
                      <span>{item.quantity}</span>
                      <button
                        aria-label={`Tăng số lượng ${item.name}`}
                        disabled={item.quantity >= (item.stock || 99)}
                        onClick={() => updateQuantity(item.name, item.size, item.quantity + 1)}
                      >
                        +
                      </button>
                    </div>
                    <button className="cart-remove" onClick={() => removeItem(item.name, item.size)}>
                      Xóa
                    </button>
                  </div>
                </div>
                <strong className="cart-item-total">
                  {formatPrice((item.rawPrice || 0) * item.quantity)}
                </strong>
              </article>
            ))}
          </div>

          <aside className="cart-summary">
            <h2>Tóm tắt đơn hàng</h2>
            <div>
              <span>Tạm tính</span>
              <strong>{formatPrice(cartSubtotal)}</strong>
            </div>
            <div>
              <span>Vận chuyển</span>
              <strong>{cartSubtotal >= 299000 ? "Miễn phí" : "30.000đ"}</strong>
            </div>
            <div className="cart-total">
              <span>Tổng cộng</span>
              <strong>{formatPrice(finalTotal)}</strong>
            </div>
            <button className="cart-checkout-button" onClick={() => setShowCheckout(true)}>
              Tiến hành đặt hàng
            </button>
            <button className="cart-continue-link" onClick={() => onNavigate(ROUTES.STORE.PRODUCTS)}>
              Tiếp tục mua sắm
            </button>
          </aside>
        </div>
      )}

      {showCheckout && (
        <CheckoutModal
          cartItems={cartItems}
          cartSubtotal={cartSubtotal}
          onClose={() => setShowCheckout(false)}
          onOrderSuccess={() => {
            clearCart();
          }}
        />
      )}
    </section>
  );
}
