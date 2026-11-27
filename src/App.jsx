import { useEffect, useMemo, useState } from "react";
import { StoreFooter } from "@/components/public/StoreFooter";
import { StoreHeader } from "@/components/public/StoreHeader";
import { HomePage } from "@/pages/public/HomePage";
import { ProductsPage } from "@/pages/public/ProductsPage";
import { ProductDetailPage } from "@/pages/public/ProductDetailPage";
import { CategoriesPage } from "@/pages/public/CategoriesPage";
import { CartPage } from "@/pages/public/CartPage";
import { OffersPage } from "@/pages/public/OffersPage";
import { ContactPage } from "@/pages/public/ContactPage";
import { ROUTES } from "@/lib/constants/routes";
import { fetchCategories, fetchProducts } from "@/lib/api/sanPham";
import { useCartStore } from "@/stores/useCartStore";
import { useAppStore } from "@/stores/useAppStore";

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: "smooth" });
}

export default function App() {
  const [currentPage, setCurrentPage] = useState(ROUTES.STORE.HOME);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Tất cả");
  const [selectedProduct, setSelectedProduct] = useState(null);

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  const cartCount = useCartStore((state) => state.getCount());
  const addItem = useCartStore((state) => state.addItem);
  const notice = useAppStore((state) => state.notice);
  const showNotice = useAppStore((state) => state.showNotice);

  useEffect(() => {
    let active = true;

    Promise.all([
      fetchCategories().catch(() => []),
      fetchProducts({ pageSize: 50 }).catch(() => ({ items: [] })),
    ]).then(([cats, prods]) => {
      if (!active) return;
      if (cats && cats.length > 0) setCategories(cats);
      if (prods?.items && prods.items.length > 0) setProducts(prods.items);
    });

    return () => {
      active = false;
    };
  }, []);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesCat = category === "Tất cả" || p.category === category;
      const matchesSearch = `${p.name} ${p.category}`.toLowerCase().includes(query.toLowerCase());
      return matchesCat && matchesSearch;
    });
  }, [products, category, query]);

  function navigate(page) {
    setCurrentPage(page);
    scrollToTop();
  }

  function handleSelectCategory(catName) {
    setQuery("");
    setCategory(catName);
    navigate(ROUTES.STORE.PRODUCTS);
  }

  function handleSearch(searchQuery) {
    setQuery(searchQuery);
    setCategory("Tất cả");
    navigate(ROUTES.STORE.PRODUCTS);
  }

  function handleOpenProduct(product) {
    setSelectedProduct(product);
    navigate(ROUTES.STORE.DETAIL);
  }

  function handleAddToCart(product, amount = 1, size = "M", checkout = false) {
    addItem(product, amount, size);
    if (checkout) {
      navigate(ROUTES.STORE.CART);
    }
    showNotice(
      checkout
        ? `${product.name} đã được thêm vào giỏ hàng.`
        : `Đã thêm ${product.name} × ${amount} vào giỏ hàng.`
    );
  }

  return (
    <div className="storefront">
      <StoreHeader
        currentPage={currentPage}
        cartCount={cartCount}
        query={query}
        onNavigate={navigate}
        onSearch={handleSearch}
        onNotice={showNotice}
      />

      <main className="store-main">
        {currentPage === ROUTES.STORE.HOME && (
          <HomePage
            categories={categories}
            products={products}
            onSelectCategory={handleSelectCategory}
            onOpenProduct={handleOpenProduct}
            onAddToCart={(prod) => handleAddToCart(prod, 1, "M", false)}
            onFavorite={() => showNotice("Đã thêm vào danh sách yêu thích.")}
            onNavigate={navigate}
          />
        )}

        {currentPage === ROUTES.STORE.CATEGORIES && (
          <CategoriesPage
            categories={categories}
            onNavigate={navigate}
            onSelectCategory={handleSelectCategory}
          />
        )}

        {currentPage === ROUTES.STORE.PRODUCTS && (
          <ProductsPage
            category={category}
            categories={categories}
            query={query}
            filteredProducts={filteredProducts}
            onNavigate={navigate}
            onSelectCategory={handleSelectCategory}
            onOpenProduct={handleOpenProduct}
            onAddToCart={(prod) => handleAddToCart(prod, 1, "M", false)}
            onFavorite={() => showNotice("Đã thêm vào danh sách yêu thích.")}
          />
        )}

        {currentPage === ROUTES.STORE.DETAIL && (
          <ProductDetailPage
            product={selectedProduct}
            onNavigate={navigate}
            onSelectCategory={handleSelectCategory}
            onAddToCart={handleAddToCart}
          />
        )}

        {currentPage === ROUTES.STORE.CART && (
          <CartPage onNavigate={navigate} />
        )}

        {currentPage === ROUTES.STORE.OFFERS && (
          <OffersPage onNavigate={navigate} />
        )}

        {currentPage === ROUTES.STORE.CONTACT && (
          <ContactPage onNavigate={navigate} />
        )}
      </main>

      <StoreFooter onNavigate={navigate} />
      {notice && <div role="status" className="store-toast">{notice}</div>}
    </div>
  );
}
