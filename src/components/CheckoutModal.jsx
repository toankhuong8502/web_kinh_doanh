import { useState } from "react";
import { formatPrice, priceValue } from "../data/store";
import { Icon, Photo } from "./StoreUi";

export default function CheckoutModal({
  isOpen,
  onClose,
  items = [],
  onSuccess,
  apiBaseUrl,
}) {
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successResult, setSuccessResult] = useState(null);

  if (!isOpen) return null;

  const totalAmount = items.reduce((sum, item) => {
    const rawPrice = item.product?.rawPrice || priceValue(item.product?.price || "0");
    return sum + rawPrice * item.quantity;
  }, 0);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);

    const name = customerName.trim();
    const tel = phone.trim();
    const addr = address.trim();

    if (!name) {
      setError("Vui lòng nhập họ và tên người nhận.");
      return;
    }

    if (!tel || !/^[0-9+().\-\s]{9,20}$/.test(tel)) {
      setError("Số điện thoại không hợp lệ (từ 9 đến 15 chữ số).");
      return;
    }

    if (!addr) {
      setError("Vui lòng nhập địa chỉ nhận hàng chi tiết.");
      return;
    }

    if (!items || items.length === 0) {
      setError("Không có sản phẩm nào trong đơn hàng.");
      return;
    }

    // Check each item has valid product ID
    const orderItemsPayload = items.map((item) => {
      const pid = item.product?.id;
      if (!pid) {
        throw new Error(`Sản phẩm "${item.product?.name}" chưa có mã hợp lệ.`);
      }
      return {
        productId: Number(pid),
        quantity: Number(item.quantity),
        size: item.size || null,
      };
    });

    setLoading(true);

    try {
      const payload = {
        customerName: name,
        phone: tel,
        address: addr,
        note: note.trim() || null,
        items: orderItemsPayload,
      };

      const res = await fetch(`${apiBaseUrl}/api/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const json = await res.json().catch(() => null);

      if (!res.ok) {
        const errorMsg = json?.message || json?.error || "Đặt hàng không thành công. Vui lòng kiểm tra lại.";
        throw new Error(errorMsg);
      }

      const orderData = json?.data || json;
      setSuccessResult({
        orderNumber: orderData?.orderNumber || "MMTT-ORDER",
        customerName: name,
        phone: tel,
        address: addr,
        total: totalAmount,
        itemsCount: items.reduce((s, i) => s + i.quantity, 0),
      });

      if (typeof window !== "undefined") {
        try {
          window.localStorage.setItem("mmtt:order_ping", String(Date.now()));
          window.dispatchEvent(new CustomEvent("mmtt:new_order", { detail: orderData }));
        } catch {}
      }

      if (onSuccess) {
        onSuccess(orderData);
      }
    } catch (err) {
      setError(err?.message || "Có lỗi xảy ra khi tạo đơn hàng. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  }

  function handleClose() {
    if (loading) return;
    setSuccessResult(null);
    setError(null);
    onClose();
  }

  return (
    <div
      className="checkout-modal-backdrop"
      onMouseDown={(e) => e.target === e.currentTarget && handleClose()}
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-modal-title"
    >
      <div className="checkout-modal">
        {successResult ? (
          <div className="checkout-success-view">
            <div className="checkout-success-icon">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 6L9 17l-5-5" />
              </svg>
            </div>
            <h2>Đặt hàng thành công!</h2>
            <p className="checkout-success-kicker">
              Cảm ơn quý khách <strong>{successResult.customerName}</strong> đã tin tưởng MMTT. Đơn hàng của bạn đã được chuyển tới bộ phận xử lý.
            </p>

            <div className="checkout-success-details">
              <div>
                <span>Mã đơn hàng:</span>
                <strong className="checkout-order-code">{successResult.orderNumber}</strong>
              </div>
              <div>
                <span>Số điện thoại:</span>
                <strong>{successResult.phone}</strong>
              </div>
              <div>
                <span>Địa chỉ nhận:</span>
                <strong>{successResult.address}</strong>
              </div>
              <div>
                <span>Tổng thanh toán:</span>
                <strong className="checkout-success-price">{formatPrice(successResult.total)}</strong>
              </div>
              <div>
                <span>Hình thức:</span>
                <span>Thanh toán khi nhận hàng (COD)</span>
              </div>
            </div>

            <button type="button" className="checkout-complete-btn" onClick={handleClose}>
              Tiếp tục mua sắm
            </button>
          </div>
        ) : (
          <>
            <div className="checkout-modal-header">
              <div>
                <span className="checkout-modal-eyebrow">XÁC NHẬN MUA HÀNG</span>
                <h2 id="checkout-modal-title">Thông tin đặt hàng</h2>
              </div>
              <button
                type="button"
                className="checkout-close-btn"
                onClick={handleClose}
                aria-label="Đóng"
                disabled={loading}
              >
                ✕
              </button>
            </div>

            {error && (
              <div className="checkout-error-alert" role="alert">
                <span>⚠️ {error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="checkout-form">
              <div className="checkout-grid">
                {/* Cột trái: Form thông tin khách hàng */}
                <div className="checkout-customer-section">
                  <h3 className="checkout-section-title">Thông tin giao hàng</h3>

                  <label className="checkout-field">
                    <span>Họ và tên người nhận *</span>
                    <input
                      type="text"
                      required
                      placeholder="Ví dụ: Nguyễn Thị Mai"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      maxLength={120}
                    />
                  </label>

                  <label className="checkout-field">
                    <span>Số điện thoại *</span>
                    <input
                      type="tel"
                      required
                      placeholder="Ví dụ: 0912 345 678"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      maxLength={20}
                    />
                  </label>

                  <label className="checkout-field">
                    <span>Địa chỉ nhận hàng *</span>
                    <textarea
                      required
                      rows={2}
                      placeholder="Số nhà, tên đường, phường/xã, quận/huyện, tỉnh/thành phố"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      maxLength={300}
                    />
                  </label>

                  <label className="checkout-field">
                    <span>Ghi chú đơn hàng (nếu có)</span>
                    <textarea
                      rows={2}
                      placeholder="Ví dụ: Giao giờ hành chính, gọi trước khi đến..."
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      maxLength={500}
                    />
                  </label>
                </div>

                {/* Cột phải: Danh sách sản phẩm tóm tắt */}
                <div className="checkout-items-section">
                  <h3 className="checkout-section-title">
                    Đơn hàng cần mua ({items.reduce((s, i) => s + i.quantity, 0)})
                  </h3>

                  <div className="checkout-items-scroll">
                    {items.map((item, idx) => {
                      const p = item.product;
                      const raw = p.rawPrice || priceValue(p.price || "0");
                      const lineTotal = raw * item.quantity;

                      return (
                        <div className="checkout-item-row" key={`${p.id || p.name}-${item.size}-${idx}`}>
                          <div className="checkout-item-thumb">
                            <Photo id={p.image} alt={p.name} />
                          </div>
                          <div className="checkout-item-info">
                            <h4>{p.name}</h4>
                            <div className="checkout-item-meta">
                              {item.size && <span className="checkout-item-size">Size: {item.size}</span>}
                              <span className="checkout-item-qty">SL: {item.quantity}</span>
                            </div>
                            <div className="checkout-item-prices">
                              <span className="checkout-item-unit">{formatPrice(raw)}</span>
                              <strong className="checkout-item-line">{formatPrice(lineTotal)}</strong>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="checkout-pricing-summary">
                    <div className="checkout-pricing-row">
                      <span>Tạm tính</span>
                      <strong>{formatPrice(totalAmount)}</strong>
                    </div>
                    <div className="checkout-pricing-row">
                      <span>Phí giao hàng</span>
                      <strong className="checkout-free-shipping">Miễn phí toàn quốc</strong>
                    </div>
                    <div className="checkout-pricing-row checkout-total-row">
                      <span>Tổng thanh toán</span>
                      <strong className="checkout-final-price">{formatPrice(totalAmount)}</strong>
                    </div>
                  </div>
                </div>
              </div>

              <div className="checkout-actions">
                <button
                  type="button"
                  className="checkout-cancel-btn"
                  onClick={handleClose}
                  disabled={loading}
                >
                  Quay lại
                </button>
                <button
                  type="submit"
                  className="checkout-submit-btn"
                  disabled={loading}
                >
                  {loading ? (
                    <span className="checkout-loading-wrap">
                      <svg className="checkout-spinner" viewBox="0 0 24 24">
                        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" strokeDasharray="30 60" />
                      </svg>
                      Đang xử lý đơn hàng...
                    </span>
                  ) : (
                    `Xác nhận đặt hàng (${formatPrice(totalAmount)})`
                  )}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
