export function LoadingSpinner({ text = "Đang tải dữ liệu...", size = "medium" }) {
  return (
    <div className={`loading-spinner-wrap ${size}`}>
      <div className="spinner-circle" />
      {text && <span className="spinner-text">{text}</span>}
    </div>
  );
}
