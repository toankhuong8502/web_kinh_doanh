export function getStoredAdminAuth() {
  try {
    const local = localStorage.getItem("mmtt:admin:auth");
    if (local) return JSON.parse(local);
    const session = sessionStorage.getItem("mmtt:admin:auth");
    if (session) return JSON.parse(session);
  } catch {
    return null;
  }
  return null;
}

export function setStoredAdminAuth(data, remember = true) {
  try {
    if (remember) {
      localStorage.setItem("mmtt:admin:auth", JSON.stringify(data));
      sessionStorage.removeItem("mmtt:admin:auth");
    } else {
      sessionStorage.setItem("mmtt:admin:auth", JSON.stringify(data));
      localStorage.removeItem("mmtt:admin:auth");
    }
  } catch {
    // ignore
  }
  window.dispatchEvent(new CustomEvent("mmtt:auth_change", { detail: data }));
}

export function clearStoredAdminAuth() {
  try {
    localStorage.removeItem("mmtt:admin:auth");
    sessionStorage.removeItem("mmtt:admin:auth");
  } catch {
    // ignore
  }
  window.dispatchEvent(new CustomEvent("mmtt:auth_change", { detail: null }));
}
