export function formatPrice(value) {
  const numeric = typeof value === "number" ? value : Number(String(value || "").replace(/\D/g, "") || 0);
  return `${numeric.toLocaleString("vi-VN")}đ`;
}

export function priceValue(price) {
  if (typeof price === "number") return price;
  return Number(String(price || "").replace(/\D/g, "") || 0);
}

export function formatPhoneNumber(phone) {
  if (!phone) return "";
  const cleaned = phone.replace(/\D/g, "");
  if (cleaned.length === 10) {
    return `${cleaned.slice(0, 4)} ${cleaned.slice(4, 7)} ${cleaned.slice(7)}`;
  }
  return phone;
}
