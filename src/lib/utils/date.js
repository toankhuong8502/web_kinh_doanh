export function formatDate(isoOrDateString) {
  if (!isoOrDateString) return "";
  const date = new Date(isoOrDateString);
  if (isNaN(date.getTime())) return String(isoOrDateString);
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
}

export function formatDateTime(isoOrDateString) {
  if (!isoOrDateString) return "";
  const date = new Date(isoOrDateString);
  if (isNaN(date.getTime())) return String(isoOrDateString);
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}
