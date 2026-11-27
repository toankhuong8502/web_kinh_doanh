import { STORAGE_KEYS } from "@/lib/constants/storage";

export function getStoredAuth() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.AUTH);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setStoredAuth(authData) {
  try {
    localStorage.setItem(STORAGE_KEYS.AUTH, JSON.stringify(authData));
  } catch (err) {
    console.error("Không thể lưu thông tin auth:", err);
  }
}

export function clearStoredAuth() {
  try {
    localStorage.removeItem(STORAGE_KEYS.AUTH);
  } catch (err) {
    console.error("Không thể xóa thông tin auth:", err);
  }
}
