export function StatusBadge({ status }) {
  const statusClass = status === "Hoàn thành"
    ? "done"
    : status === "Đang giao"
      ? "shipping"
      : status === "Đã hủy"
        ? "cancelled"
        : "pending";
  return <span className={`admin-status ${statusClass}`}><i />{status}</span>;
}
