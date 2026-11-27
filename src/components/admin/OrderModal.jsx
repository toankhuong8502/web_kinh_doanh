import { Icon } from "@/components/common/Icon";
import { formatPrice } from "@/lib/utils/format";

export function OrderModal({ order, onClose, onStatusChange }) {
  if (!order) return null;

  return (
    <div className="admin-modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="admin-modal admin-order-modal" role="dialog" aria-modal="true" aria-labelledby="order-modal-title">
        <div className="admin-modal-heading">
          <div>
            <span className="admin-eyebrow">CHI TIẾT ĐƠN HÀNG</span>
            <h2 id="order-modal-title">{order.id}</h2>
          </div>
          <button className="admin-icon-button" aria-label="Đóng" onClick={onClose}><Icon name="close" /></button>
        </div>
        <div className="admin-order-detail">
          <div><span>Khách hàng</span><strong>{order.customer}</strong></div>
          <div><span>Số điện thoại</span><strong>{order.phone}</strong></div>
          <div><span>Ngày đặt</span><strong>{order.date}</strong></div>
          <div><span>Số sản phẩm</span><strong>{order.items} sản phẩm</strong></div>
          <div><span>Tổng thanh toán</span><strong className="admin-money">{formatPrice(order.amount)}</strong></div>
          <label>
            Trạng thái xử lý
            <select value={order.status} onChange={(event) => onStatusChange(order.id, event.target.value)}>
              <option>Chờ xác nhận</option>
              <option>Đang giao</option>
              <option>Hoàn thành</option>
              <option>Đã hủy</option>
            </select>
          </label>
        </div>
        <div className="admin-modal-actions">
          <button className="admin-primary-button" onClick={onClose}>Xong</button>
        </div>
      </section>
    </div>
  );
}
