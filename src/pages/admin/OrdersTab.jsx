import { StatusBadge } from "@/components/admin/StatusBadge";
import { formatPrice } from "@/lib/utils/format";

export function OrdersTab({
  orders = [],
  filter = "Tất cả",
  onFilterChange,
  onSelectOrder,
}) {
  const filters = ["Tất cả", "Chờ xác nhận", "Đang giao", "Hoàn thành", "Đã hủy"];

  return (
    <div className="admin-panel">
      <div className="admin-panel-toolbar">
        <div className="admin-filter-pills">
          {filters.map((item) => (
            <button
              key={item}
              className={filter === item ? "active" : ""}
              onClick={() => onFilterChange(item)}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <div className="admin-table-scroll">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Mã đơn</th>
              <th>Khách hàng</th>
              <th>Ngày đặt</th>
              <th>Số lượng</th>
              <th>Tổng tiền</th>
              <th>Trạng thái</th>
              <th>Hành động</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id}>
                <td>
                  <button className="admin-order-link" onClick={() => onSelectOrder(order)}>
                    {order.id}
                  </button>
                </td>
                <td>
                  <div className="admin-customer-cell">
                    <span className="admin-avatar">{order.customer.slice(-1)}</span>
                    <div>
                      <strong>{order.customer}</strong>
                      <small>{order.phone}</small>
                    </div>
                  </div>
                </td>
                <td>{order.date}</td>
                <td>{order.items} sản phẩm</td>
                <td className="admin-money">{formatPrice(order.amount)}</td>
                <td><StatusBadge status={order.status} /></td>
                <td>
                  <button className="admin-secondary-button" onClick={() => onSelectOrder(order)} style={{ padding: "4px 10px", fontSize: 11 }}>
                    Chi tiết
                  </button>
                </td>
              </tr>
            ))}
            {orders.length === 0 && (
              <tr>
                <td className="admin-empty" colSpan="7">Không có đơn hàng nào phù hợp.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
