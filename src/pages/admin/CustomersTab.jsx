import { formatPrice } from "@/lib/utils/format";

export function CustomersTab({ orders = [] }) {
  const customerMap = new Map();

  orders.forEach((order) => {
    const key = order.phone || order.customer;
    if (!customerMap.has(key)) {
      customerMap.set(key, {
        name: order.customer,
        phone: order.phone,
        totalOrders: 0,
        totalSpent: 0,
        lastOrderDate: order.date,
      });
    }
    const record = customerMap.get(key);
    record.totalOrders += 1;
    if (order.status !== "Đã hủy") {
      record.totalSpent += order.amount;
    }
  });

  const customers = Array.from(customerMap.values());

  return (
    <div className="admin-panel">
      <div className="admin-table-scroll">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Khách hàng</th>
              <th>Số điện thoại</th>
              <th>Số đơn đã đặt</th>
              <th>Tổng chi tiêu</th>
              <th>Lần đặt gần nhất</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((c) => (
              <tr key={c.phone || c.name}>
                <td>
                  <div className="admin-customer-cell">
                    <span className="admin-avatar">{c.name.slice(-1)}</span>
                    <strong>{c.name}</strong>
                  </div>
                </td>
                <td>{c.phone}</td>
                <td>{c.totalOrders} đơn hàng</td>
                <td className="admin-money">{formatPrice(c.totalSpent)}</td>
                <td>{c.lastOrderDate}</td>
              </tr>
            ))}
            {customers.length === 0 && (
              <tr>
                <td className="admin-empty" colSpan="5">Chưa có dữ liệu khách hàng.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
