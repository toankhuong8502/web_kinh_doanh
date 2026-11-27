import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import AdminPage from "./pages/AdminPage.jsx";
import App from "./App.jsx";
import "./styles.css";

function checkIsAdminRoute() {
  const pathname = window.location.pathname.replace(/\/+$/, "");
  return (
    pathname.endsWith("/admin") ||
    new URLSearchParams(window.location.search).get("admin") === "1" ||
    window.location.hash === "#admin"
  );
}

function Root() {
  const [isAdminRoute, setIsAdminRoute] = useState(checkIsAdminRoute);

  useEffect(() => {
    function handleLocationChange() {
      const isAdmin = checkIsAdminRoute();
      setIsAdminRoute(isAdmin);
      document.title = isAdmin
        ? "Quản trị cửa hàng — Mộc Mây"
        : "MMTT — Mỹ phẩm & Quần áo nữ";
    }

    window.addEventListener("popstate", handleLocationChange);
    window.addEventListener("hashchange", handleLocationChange);
    window.addEventListener("mmtt:navigate", handleLocationChange);

    return () => {
      window.removeEventListener("popstate", handleLocationChange);
      window.removeEventListener("hashchange", handleLocationChange);
      window.removeEventListener("mmtt:navigate", handleLocationChange);
    };
  }, []);

  return isAdminRoute ? <AdminPage /> : <App />;
}

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Root />
  </React.StrictMode>,
);
