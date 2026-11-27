import { useState } from "react";
import { formatPrice } from "@/lib/utils/format";
import { createOrder } from "@/lib/api/donHang";

export function CheckoutModal({ cartItems, cartSubtotal, onClose, onOrderSuccess }) {
  const [formData, setFormData] = useState({
    customerName: "",
    phone: "",
    email: "",
    address: "",
    note: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [completedOrder, setCompletedOrder] = useState(null);

  const shippingFee = cartSubtotal >= 299000 ? 0 : 30000;
  const finalTotal = cartSubtotal + shippingFee;

  function handleChange(field, value) {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (error) setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const name = formData.customerName.trim();
    const phone = formData.phone.trim();
    const address = formData.address.trim();

    if (!name) {
      setError("Vui lòng nhập họ và tên người nhận.");
      return;
    }

    const phoneRegex = /^(0|\+84)[0-9]{9,10}$/;
    if (!phoneRegex.test(phone)) {
      setError("Số điện thoại không hợp lệ (ví dụ: 0901234567 hoặc +84901234567).");
      return;
    }

    if (!address) {
      setError("Vui lòng nhập địa chỉ nhận hàng.");
      return;
    }

    if (formData.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      setError("Địa chỉ email không đúng định dạng.");
      return;
    }

    const itemsPayload = cartItems.map((item) => {
      const payloadItem = {
        productId: item.productId || item.id,
        quantity: item.quantity,
      };
      if (item.size) {
        payloadItem.size = item.size;
      }
      return payloadItem;
    });

    setIsSubmitting(true);
    setError("");

    try {
      const result = await createOrder({
        customerName: name,
        phone: phone,
        email: formData.email.trim() || undefined,
        address: address,
        note: formData.note.trim() || undefined,
        items: itemsPayload,
      });

      setCompletedOrder(result);
      if (onOrderSuccess) onOrderSuccess(result);
    } catch (err) {
      console.error("Lỗi đặt hàng:", err);
      setError(err.message || "Không thể gửi đơn hàng. Vui lòng thử lại sau.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="checkout-modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && !isSubmitting && onClose()}>
      <div className="checkout-modal" role="dialog" aria-modal="true" aria-labelledby="checkout-modal-title">
        <div className="checkout-modal-header">
          <div>
            <span className="checkout-eyebrow">XÁC NHẬN ĐƠN HÀNG</span>
            <h2 id="checkout-modal-title">{completedOrder ? "Đặt hàng thành công!" : "Thông tin giao hàng & thanh toán"}</h2>
          </div>
          {!completedOrder && (
            <button className="checkout-close-button" aria-label="Đóng" onClick={onClose} disabled={isSubmitting}>
              ×
            </button>
          )}
        </div>

        {completedOrder ? (
          <div className="checkout-success-view">
            <div className="checkout-success-badge">✓</div>
            <h3>Cảm ơn bạn đã mua sắm tại Mộc Mây!</h3>
            <p className="checkout-success-desc">
              Đơn hàng của bạn đã được tiếp nhận và lưu thành công trên hệ thống.
            </p>
            <div className="checkout-order-summary-box">
              <div><span>Mã đơn hàng:</span><strong className="order-code">{completedOrder.orderNumber}</strong></div>
              <div><span>Người nhận:</span><strong>{formData.customerName}</strong></div>
              <div><span>Số điện thoại:</span><strong>{formData.phone}</strong></div>
              <div><span>Địa chỉ:</span><strong>{formData.address}</strong></div>
              <div><span>Tổng thanh toán:</span><strong className="order-price">{formatPrice(completedOrder.subtotal || finalTotal)}</strong></div>
              <div><span>Phương thức:</span><strong>Thanh toán khi nhận hàng (COD)</strong></div>
            </div>
            <p className="checkout-notice-text">
              Nhân viên tư vấn sẽ liên hệ với bạn trong thời gian sớm nhất để xác nhận thời gian giao hàng.
            </p>
            <button className="checkout-finish-button" onClick={onClose}>
              Tiếp tục mua sắm
            </button>
          </div>
        ) : (
          <form className="checkout-form" onSubmit={handleSubmit}>
            {error && <div className="checkout-error-banner" role="alert">{error}</div>}

            <div className="checkout-form-grid">
              <label>
                <span>Họ và tên người nhận <em className="required">*</em></span>
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: Nguyễn Văn A"
                  value={formData.customerName}
                  onChange={(e) => handleChange("customerName", e.target.value)}
                  disabled={isSubmitting}
                />
              </label>

              <label>
                <span>Số điện thoại <em className="required">*</em></span>
                <input
                  type="tel"
                  required
                  placeholder="Ví dụ: 0901234567"
                  value={formData.phone}
                  onChange={(e) => handleChange("phone", e.target.value)}
                  disabled={isSubmitting}
                />
              </label>
            </div>

            <label>
              <span>Địa chỉ email (để nhận biên nhận)</span>
              <input
                type="email"
                placeholder="email@example.com"
                value={formData.email}
                onChange={(e) => handleChange("email", e.target.value)}
                disabled={isSubmitting}
              />
            </label>

            <label>
              <span>Địa chỉ nhận hàng <em className="required">*</em></span>
              <input
                type="text"
                required
                placeholder="Số nhà, tên đường, phường/xã, quận/huyện, tỉnh/thành phố"
                value={formData.address}
                onChange={(e) => handleChange("address", e.target.value)}
                disabled={isSubmitting}
              />
            </label>

            <label>
              <span>Ghi chú đơn hàng</span>
              <textarea
                rows="2"
                placeholder="Ghi chú về thời gian giao hàng, chỉ dẫn giao..."
                value={formData.note}
                onChange={(e) => handleChange("note", e.target.value)}
                disabled={isSubmitting}
              />
            </label>

            <div className="checkout-order-mini-summary">
              <div className="mini-summary-row">
                <span>Số lượng sản phẩm:</span>
                <strong>{cartItems.reduce((acc, it) => acc + it.quantity, 0)} món</strong>
              </div>
              <div className="mini-summary-row">
                <span>Tạm tính:</span>
                <strong>{formatPrice(cartSubtotal)}</strong>
              </div>
              <div className="mini-summary-row">
                <span>Phí vận chuyển:</span>
                <strong>{shippingFee === 0 ? "Miễn phí" : formatPrice(shippingFee)}</strong>
              </div>
              <div className="mini-summary-row total-row">
                <span>Tổng cộng cần thanh toán:</span>
                <strong className="total-highlight">{formatPrice(finalTotal)}</strong>
              </div>
            </div>

            <div className="checkout-payment-method">
              <span className="payment-label">Phương thức thanh toán:</span>
              <div className="payment-option selected">
                <input type="radio" checked readOnly id="cod-payment" />
                <label htmlFor="cod-payment">Thanh toán khi nhận hàng (COD)</label>
              </div>
            </div>

            <div className="checkout-modal-actions">
              <button
                type="button"
                className="checkout-cancel-button"
                onClick={onClose}
                disabled={isSubmitting}
              >
                Hủy bỏ
              </button>
              <button
                type="submit"
                className="checkout-submit-button"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Đang xử lý gửi đơn..." : "Xác nhận đặt hàng"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
