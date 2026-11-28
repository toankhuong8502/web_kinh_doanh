import { useCallback, useEffect, useMemo, useState } from "react";
import StoreFooter from "./components/StoreFooter";
import StoreHeader from "./components/StoreHeader";
import CheckoutModal from "./components/CheckoutModal";
import ContactPage from "./pages/ContactPage";
import CartPage from "./pages/CartPage";
import CategoriesPage from "./pages/CategoriesPage";
import HomePage from "./pages/HomePage";
import OffersPage from "./pages/OffersPage";
import ProductDetailPage from "./pages/ProductDetailPage";
import ProductsPage from "./pages/ProductsPage";
import { cartStorageKey, categories, formatPrice, priceValue, products, readSavedCart } from "./data/store";

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function App() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Tất cả");
  const [currentPage, setCurrentPage] = useState("home");
  const [cartItems, setCartItems] = useState(readSavedCart);
  const [notice, setNotice] = useState("");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState("M");
  const [productsList, setProductsList] = useState(products);
  const [categoriesList, setCategoriesList] = useState(categories);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [checkoutItems, setCheckoutItems] = useState([]);
  const [checkoutSource, setCheckoutSource] = useState("cart");

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "https://web-kinh-doanh-api.onrender.com";

  const loadStorefrontData = useCallback(async () => {
    try {
      const [prodRes, catRes] = await Promise.allSettled([
        fetch(`${API_BASE_URL}/api/products?pageSize=200`),
        fetch(`${API_BASE_URL}/api/categories`),
      ]);

      if (prodRes.status === "fulfilled" && prodRes.value.ok) {
        const json = await prodRes.value.json();
        const items = json?.data?.items || json?.items;
        if (Array.isArray(items) && items.length > 0) {
          const mapped = items.map((p) => ({
            id: p.id,
            name: p.name,
            category: p.category,
            price: formatPrice(p.price),
            oldPrice: p.oldPrice ? formatPrice(p.oldPrice) : "",
            rawPrice: p.price,
            badge: p.badge || "",
            rating: p.rating || "4.9",
            image: p.image,
            stock: p.stock,
            isFeatured: p.isFeatured || false,
            description: p.description || "",
            detail: p.detail || "",
          }));
          setProductsList(mapped);
        }
      }

      if (catRes.status === "fulfilled" && catRes.value.ok) {
        const catJson = await catRes.value.json();
        const catData = catJson?.data || catJson;
        if (Array.isArray(catData) && catData.length > 0) {
          setCategoriesList((prevCats) => {
            return catData.map((c) => {
              const existing = prevCats.find((x) => x.name === c.name || x.slug === c.slug);
              return {
                id: c.id,
                name: c.name,
                slug: c.slug,
                image: c.image || existing?.image || "photo-1522337360788-8b13dee7a37e",
                count: c.productCount ? `${c.productCount} sản phẩm` : existing?.count || "Sản phẩm",
              };
            });
          });
        }
      }
    } catch (err) {
      console.error("Không thể tải dữ liệu cửa hàng từ API:", err);
    }
  }, [API_BASE_URL]);

  useEffect(() => {
    loadStorefrontData();
  }, [loadStorefrontData]);

  const filteredProducts = useMemo(
    () => productsList.filter((product) => {
      const matchesCategory = category === "Tất cả" || product.category === category;
      const matchesQuery = `${product.name} ${product.category}`.toLowerCase().includes(query.toLowerCase());
      return matchesCategory && matchesQuery;
    }),
    [category, productsList, query],
  );
  const cartCount = cartItems.reduce((count, item) => count + item.quantity, 0);
  const cartSubtotal = cartItems.reduce((total, item) => {
    const product = productsList.find((entry) => entry.name === item.name);
    return total + (product ? (product.rawPrice || priceValue(product.price)) * item.quantity : 0);
  }, 0);

  useEffect(() => {
    try {
      window.localStorage.setItem(cartStorageKey, JSON.stringify(cartItems));
    } catch (error) {
      console.error("Không thể lưu giỏ hàng:", error);
      showNotice("Không thể lưu giỏ hàng trên thiết bị này.");
    }
  }, [cartItems]);

  function showNotice(message) {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 2600);
  }

  function showPage(page) {
    setCurrentPage(page);
    scrollToTop();
  }

  function showAllProducts() {
    setQuery("");
    setCategory("Tất cả");
    showPage("products");
  }

  function chooseCategory(name) {
    setQuery("");
    setCategory(name);
    showPage("products");
  }

  function showSearchResults(value) {
    setQuery(value);
    setCategory("Tất cả");
    setCurrentPage("products");
  }

  function openProduct(product) {
    setSelectedProduct(product);
    setQuantity(1);
    setSelectedSize("M");
    showPage("detail");
  }

  function addProductToCart(product, amount = 1, checkout = false) {
    const size = product.category === "Quần áo nữ" ? selectedSize : "";
    setCartItems((items) => {
      const existing = items.find((item) => item.name === product.name && item.size === size);
      if (existing) {
        return items.map((item) => item === existing
          ? { ...item, quantity: Math.min(product.stock, item.quantity + amount) }
          : item);
      }
      return [...items, { name: product.name, quantity: Math.min(product.stock, amount), size }];
    });
    if (checkout) setCurrentPage("cart");
    showNotice(checkout
      ? `${product.name} đã được thêm vào giỏ hàng.`
      : `Đã thêm ${product.name} × ${amount} vào giỏ hàng.`);
  }

  function updateCartQuantity(name, size, amount) {
    const product = productsList.find((item) => item.name === name);
    if (!product) return;
    setCartItems((items) => items.map((item) =>
      item.name === name && item.size === size
        ? { ...item, quantity: Math.max(1, Math.min(product.stock, amount)) }
        : item,
    ));
  }

  function removeCartItem(name, size) {
    setCartItems((items) => items.filter((item) => item.name !== name || item.size !== size));
  }

  function returnToProducts() {
    setCurrentPage("products");
    scrollToTop();
  }

  function openCheckoutForCart() {
    if (cartItems.length === 0) {
      showNotice("Giỏ hàng của bạn đang trống.");
      return;
    }

    const detailedItems = cartItems
      .map((item) => {
        const prod = productsList.find((p) => p.name === item.name);
        if (!prod) return null;
        return {
          product: prod,
          quantity: item.quantity,
          size: item.size || null,
        };
      })
      .filter(Boolean);

    if (detailedItems.length === 0) {
      showNotice("Không tìm thấy thông tin sản phẩm trong giỏ hàng.");
      return;
    }

    setCheckoutItems(detailedItems);
    setCheckoutSource("cart");
    setCheckoutOpen(true);
  }

  function openCheckoutDirect(product, amount = 1, size = "") {
    if (!product) return;
    setCheckoutItems([
      {
        product,
        quantity: amount,
        size: product.category === "Quần áo nữ" ? size : null,
      },
    ]);
    setCheckoutSource("direct");
    setCheckoutOpen(true);
  }

  function handleOrderSuccess(orderData) {
    if (checkoutSource === "cart") {
      setCartItems([]);
    }
    loadStorefrontData();
    showNotice(`Đơn hàng #${orderData?.orderNumber || ""} đã đặt thành công!`);
  }

  return (
    <div className="storefront">
      <StoreHeader
        currentPage={currentPage}
        cartCount={cartCount}
        query={query}
        onHome={() => showPage("home")}
        onProducts={showAllProducts}
        onCategories={() => showPage("categories")}
        onOffers={() => showPage("offers")}
        onContact={() => showPage("contact")}
        onCart={() => showPage("cart")}
        onSearch={showSearchResults}
        onNotice={showNotice}
      />

      <main
        id={currentPage === "categories" ? "danh-muc" : currentPage === "products" ? "san-pham" : currentPage === "offers" ? "uu-dai" : currentPage === "contact" ? "lien-he" : currentPage === "cart" ? "gio-hang" : "trang-chu"}
        className="store-main"
      >
        {currentPage === "home" && <HomePage
          products={productsList}
          categories={categoriesList}
          onSelectCategory={chooseCategory}
          onOpenProduct={openProduct}
          onAddToCart={(product) => addProductToCart(product)}
          onFavorite={() => showNotice("Đã thêm vào danh sách yêu thích.")}
          onShowCategories={() => showPage("categories")}
          onShowProducts={showAllProducts}
        />}
        {currentPage === "categories" && <CategoriesPage
          categories={categoriesList}
          onHome={() => showPage("home")}
          onSelectCategory={chooseCategory}
        />}
        {currentPage === "products" && <ProductsPage
          category={category}
          query={query}
          filteredProducts={filteredProducts}
          products={productsList}
          categories={categoriesList}
          onHome={() => showPage("home")}
          onSelectCategory={(name) => {
            setCategory(name);
            setQuery("");
          }}
          onOpenProduct={openProduct}
          onAddToCart={(product) => addProductToCart(product)}
          onFavorite={() => showNotice("Đã thêm vào danh sách yêu thích.")}
        />}
        {currentPage === "detail" && <ProductDetailPage
          product={selectedProduct}
          selectedSize={selectedSize}
          quantity={quantity}
          onHome={() => showPage("home")}
          onProducts={returnToProducts}
          onSelectCategory={chooseCategory}
          onSelectSize={setSelectedSize}
          onChangeQuantity={setQuantity}
          onAddToCart={() => selectedProduct && addProductToCart(selectedProduct, quantity)}
          onBuyNow={() => selectedProduct && openCheckoutDirect(selectedProduct, quantity, selectedSize)}
        />}
        {currentPage === "cart" && <CartPage
          cartItems={cartItems}
          cartCount={cartCount}
          cartSubtotal={cartSubtotal}
          products={productsList}
          onHome={() => showPage("home")}
          onProducts={showAllProducts}
          onUpdateQuantity={updateCartQuantity}
          onRemoveItem={removeCartItem}
          onCheckout={openCheckoutForCart}
        />}
        {currentPage === "offers" && <OffersPage />}
        {currentPage === "contact" && <ContactPage />}
      </main>

      <StoreFooter onHome={() => showPage("home")} />
      {notice && <div role="status" className="store-toast">{notice}</div>}

      <CheckoutModal
        isOpen={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        items={checkoutItems}
        onSuccess={handleOrderSuccess}
        apiBaseUrl={API_BASE_URL}
      />
    </div>
  );
}

export default App;
