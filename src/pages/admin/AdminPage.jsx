import { useState, useMemo, useEffect } from "react";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { OrderModal } from "@/components/admin/OrderModal";
import { ProductModal } from "@/components/admin/ProductModal";
import { DashboardTab } from "./DashboardTab";
import { OrdersTab } from "./OrdersTab";
import { ProductsTab } from "./ProductsTab";
import { InventoryTab } from "./InventoryTab";
import { CustomersTab } from "./CustomersTab";
import { ROUTES } from "@/lib/constants/routes";
import { fetchProducts, fetchCategories } from "@/lib/api/sanPham";
import { formatPrice } from "@/lib/utils/format";
import "./admin.css";

const INITIAL_ORDERS = [
  { id: "MM20261118-024", customer: "Nguyễn Minh Anh", phone: "090 123 4567", date: "18/11/2026", amount: 628000, status: "Chờ xác nhận", items: 2 },
  { id: "MM20261118-023", customer: "Trần Ngọc Hà", phone: "091 234 5678", date: "18/11/2026", amount: 399000, status: "Đang giao", items: 1 },
  { id: "MM20261117-022", customer: "Lê Thu Trang", phone: "098 765 4321", date: "17/11/2026", amount: 588000, status: "Hoàn thành", items: 2 },
  { id: "MM20261117-021", customer: "Phạm Khánh Linh", phone: "093 456 7890", date: "17/11/2026", amount: 299000, status: "Hoàn thành", items: 1 },
  { id: "MM20261116-020", customer: "Vũ Hoàng Yến", phone: "097 111 2233", date: "16/11/2026", amount: 518000, status: "Đã hủy", items: 2 },
  { id: "MM20261116-019", customer: "Đỗ Mai Phương", phone: "096 222 3344", date: "16/11/2026", amount: 369000, status: "Đang giao", items: 1 },
];

const TITLES = {
  [ROUTES.ADMIN.OVERVIEW]: ["Tổng quan", "Chào buổi sáng, Quản trị viên 👋"],
  [ROUTES.ADMIN.ORDERS]: ["Đơn hàng", "Theo dõi và xử lý đơn hàng của cửa hàng."],
  [ROUTES.ADMIN.PRODUCTS]: ["Sản phẩm", "Quản lý danh sách sản phẩm MMTT."],
  [ROUTES.ADMIN.INVENTORY]: ["Kho hàng", "Kiểm kê và theo dõi số lượng tồn kho."],
  [ROUTES.ADMIN.CUSTOMERS]: ["Khách hàng", "Danh sách khách hàng và lịch sử đặt hàng."],
};

export default function AdminPage() {
  const [section, setSection] = useState(ROUTES.ADMIN.OVERVIEW);
  const [query, setQuery] = useState("");
  const [orderFilter, setOrderFilter] = useState("Tất cả");
  const [productFilter, setProductFilter] = useState("Tất cả");
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState(INITIAL_ORDERS);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [editingProduct, setEditingProduct] = useState(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetchProducts({ pageSize: 50 }).catch(() => null),
      fetchCategories().catch(() => null),
    ]).then(([prods, cats]) => {
      if (!active) return;
      if (prods?.items) setProducts(prods.items);
      if (cats) setCategories(cats);
    });
    return () => { active = false; };
  }, []);

  const matchingProducts = useMemo(() => {
    return products.filter((p) => {
      const q = query.toLowerCase();
      const matchSearch = `${p.name} ${p.category} ${p.sku}`.toLowerCase().includes(q);
      const matchFilter =
        productFilter === "Tất cả" ||
        (productFilter === "Hết hàng" ? p.stock === 0 : productFilter === "Sắp hết" ? p.stock > 0 && p.stock < 10 : p.stock >= 10);
      return matchSearch && matchFilter;
    });
  }, [products, query, productFilter]);

  const matchingOrders = useMemo(() => {
    return orders.filter((o) => {
      const q = query.toLowerCase();
      const matchSearch = `${o.id} ${o.customer} ${o.phone}`.toLowerCase().includes(q);
      const matchFilter = orderFilter === "Tất cả" || o.status === orderFilter;
      return matchSearch && matchFilter;
    });
  }, [orders, query, orderFilter]);

  function handleSaveProduct(values) {
    if (editingProduct && !editingProduct.isNew) {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === editingProduct.id
            ? {
                ...p,
                ...values,
                rawPrice: values.amount,
                price: formatPrice(values.amount),
                oldPrice: values.oldAmount ? formatPrice(values.oldAmount) : "",
              }
            : p
        )
      );
    } else {
      const newId = Math.max(0, ...products.map((p) => p.id || 0)) + 1;
      const newProduct = {
        id: newId,
        sku: `MM-${String(newId).padStart(3, "0")}`,
        name: values.name,
        category: values.category,
        stock: values.stock,
        rawPrice: values.amount,
        price: formatPrice(values.amount),
        oldPrice: values.oldAmount ? formatPrice(values.oldAmount) : "",
        image: "photo-1596462502278-27bfdc403348",
        rating: "5.0",
        badge: "Mới về",
      };
      setProducts((prev) => [newProduct, ...prev]);
    }
    setEditingProduct(null);
  }

  function handleStatusChange(orderId, newStatus) {
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o)));
    if (selectedOrder?.id === orderId) {
      setSelectedOrder((prev) => ({ ...prev, status: newStatus }));
    }
  }

  function handleAdjustStock(productId, delta) {
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, stock: Math.max(0, p.stock + delta) } : p))
    );
  }

  const [headTitle, headSubtitle] = TITLES[section] || ["Quản trị", ""];

  return (
    <div className="admin-app">
      <AdminSidebar currentSection={section} onSelectSection={setSection} />

      <main className="admin-main">
        <AdminHeader
          title={headTitle}
          subtitle={headSubtitle}
          query={query}
          onSearch={setQuery}
          onNewProduct={section === ROUTES.ADMIN.PRODUCTS ? () => setEditingProduct({ isNew: true }) : null}
        />

        <div className="admin-body">
          {section === ROUTES.ADMIN.OVERVIEW && (
            <DashboardTab orders={orders} products={products} onSelectOrder={setSelectedOrder} />
          )}
          {section === ROUTES.ADMIN.ORDERS && (
            <OrdersTab orders={matchingOrders} filter={orderFilter} onFilterChange={setOrderFilter} onSelectOrder={setSelectedOrder} />
          )}
          {section === ROUTES.ADMIN.PRODUCTS && (
            <ProductsTab
              products={matchingProducts}
              filter={productFilter}
              onFilterChange={setProductFilter}
              onEditProduct={setEditingProduct}
              onNewProduct={() => setEditingProduct({ isNew: true })}
            />
          )}
          {section === ROUTES.ADMIN.INVENTORY && (
            <InventoryTab products={matchingProducts} filter={productFilter} onFilterChange={setProductFilter} onAdjustStock={handleAdjustStock} />
          )}
          {section === ROUTES.ADMIN.CUSTOMERS && <CustomersTab orders={orders} />}
        </div>
      </main>

      {selectedOrder && (
        <OrderModal order={selectedOrder} onClose={() => setSelectedOrder(null)} onStatusChange={handleStatusChange} />
      )}

      {editingProduct && (
        <ProductModal product={editingProduct} categories={categories} onClose={() => setEditingProduct(null)} onSave={handleSaveProduct} />
      )}
    </div>
  );
}
