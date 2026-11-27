import { StatusBadge } from "@/components/admin/StatusBadge";
import { formatPrice } from "@/lib/utils/format";

export function DashboardTab({ orders = [], products = [], onSelectOrder }) {
  const totalRevenue = orders
    .filter((order) => order.status !== "Đã hủy")
    .reduce((sum, order) => sum + order.amount, 0);

  const customerCount = new Set(orders.map((order) => order.phone)).size;
  const lowStockCount = products.filter((p) => p.stock > 0 && p.stock < 10).length;
  const outOfStockCount = products.filter((p) => p.stock === 0).length;

  return (
    <div className="admin-overview-grid">
      <div className="admin-metrics-row">
        <div className="admin-card metric-card">
          <span className="metric-label">TỔNG DOANH THU</span>
          <strong className="metric-value">{formatPrice(totalRevenue)}</strong>
          <small className="metric-hint positive">↑ Doanh thu thực tế</small>
        </div>
        <div className="admin-card metric-card">
          <span className="metric-label">TỔNG ĐƠN HÀNG</span>
          <strong className="metric-value">{orders.length}</strong>
          <small className="metric-hint">Đơn trong hệ thống</small>
        </div>
        <div className="admin-card metric-card">
          <span className="metric-label">KHÁCH HÀNG</span>
          <strong className="metric-value">{customerCount}</strong>
          <small className="metric-hint">Khách hàng đã đặt</small>
        </div>
        <div className="admin-card metric-card">
          <span className="metric-label">CẢNH BÁO KHO</span>
          <strong className="metric-value" style={{ color: outOfStockCount > 0 ? "#ef4444" : "#f59e0b" }}>
            {outOfStockCount > 0 ? `${outOfStockCount} hết hàng` : `${lowStockCount} sắp hết`}
          </strong>
          <small className="metric-hint">Cần nhập thêm hàng</small>
        </div>
      </div>

      <div className="admin-card" style={{ marginTop: 20 }}>
        <div className="admin-card-head" style={{ padding: "16px 20px", borderBottom: "1px solid #f0f2f0" }}>
          <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>Đơn hàng gần đây</h3>
        </div>
        <div className="admin-table-scroll">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Mã đơn hàng</th>
                <th>Khách hàng</th>
                <th>Ngày đặt</th>
                <th>Số lượng</th>
                <th>Tổng thanh toán</th>
                <th>Trạng thái</th>
              </tr>
            </thead>
            <tbody>
              {orders.slice(0, 5).map((order) => (
                <tr key={order.id}>
                  <td>
                    <button className="admin-order-link" onClick={() => onSelectOrder(order)}>
                      {order.id}
                    </button>
                  </td>
                  <td>
                    <strong>{order.customer}</strong>
                    <div style={{ fontSize: 11, color: "#6b7280" }}>{order.phone}</div>
                  </td>
                  <td>{order.date}</td>
                  <td>{order.items} sản phẩm</td>
                  <td className="admin-money">{formatPrice(order.amount)}</td>
                  <td><StatusBadge status={order.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
