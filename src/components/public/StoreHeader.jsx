import { Icon } from "@/components/common/Icon";
import { ROUTES } from "@/lib/constants/routes";

export function StoreHeader({
  currentPage,
  cartCount = 0,
  query = "",
  onNavigate,
  onSearch,
  onNotice,
}) {
  const activePage = currentPage === ROUTES.STORE.DETAIL ? ROUTES.STORE.PRODUCTS : currentPage;

  return (
    <>
      <div className="announcement">
        <div className="announcement-inner">
          <span><Icon name="truck" size={14} /> Miễn phí vận chuyển cho đơn từ 299K</span>
          <div>
            <a href="#don-hang" onClick={(e) => { e.preventDefault(); onNotice("Tính năng tra cứu đơn hàng theo SĐT sẽ được hỗ trợ sớm!"); }}>Theo dõi đơn hàng</a>
            <i />
            <a href="#lien-he" onClick={(e) => { e.preventDefault(); onNavigate(ROUTES.STORE.CONTACT); }}>Hỗ trợ</a>
            <i />
            <a href="tel:0399999999">Hotline: 039 999 9999</a>
          </div>
        </div>
      </div>

      <header className="shop-header">
        <button
          className="shop-logo"
          style={{ background: "transparent", border: 0, padding: 0 }}
          aria-label="MMTT - Trang chủ"
          onClick={() => onNavigate(ROUTES.STORE.HOME)}
        >
          <span className="logo-symbol"><Icon name="bag" size={23} /></span>
          <span><strong>MMTT</strong><small>ĐẸP HƠN MỖI NGÀY</small></span>
        </button>

        <nav className="shop-nav" aria-label="Điều hướng cửa hàng">
          <button className={`nav-link-btn ${activePage === ROUTES.STORE.HOME ? "current" : ""}`} onClick={() => onNavigate(ROUTES.STORE.HOME)}>Trang chủ</button>
          <button className={`nav-link-btn ${activePage === ROUTES.STORE.PRODUCTS ? "current" : ""}`} onClick={() => onNavigate(ROUTES.STORE.PRODUCTS)}>Sản phẩm</button>
          <button className={`nav-link-btn ${activePage === ROUTES.STORE.CATEGORIES ? "current" : ""}`} onClick={() => onNavigate(ROUTES.STORE.CATEGORIES)}>Danh mục</button>
          <button className={`nav-link-btn ${activePage === ROUTES.STORE.OFFERS ? "current" : ""}`} onClick={() => onNavigate(ROUTES.STORE.OFFERS)}>Ưu đãi</button>
          <button className={`nav-link-btn ${activePage === ROUTES.STORE.CONTACT ? "current" : ""}`} onClick={() => onNavigate(ROUTES.STORE.CONTACT)}>Liên hệ</button>
        </nav>

        <div className="shop-actions">
          <form
            className="shop-search"
            onSubmit={(event) => {
              event.preventDefault();
              onSearch(query);
              event.currentTarget.querySelector("input")?.blur();
            }}
          >
            <input
              value={query}
              onChange={(event) => onSearch(event.target.value)}
              placeholder="Tìm kiếm sản phẩm..."
              aria-label="Tìm kiếm sản phẩm"
            />
            <button type="submit" className="shop-search-toggle" aria-label="Tìm kiếm">
              <Icon name="search" size={16} />
            </button>
          </form>

          <button className="header-icon" aria-label="Tài khoản" onClick={() => onNotice("Chào mừng bạn đến với Mộc Mây Store!")}>
            <Icon name="user" />
          </button>

          <button
            className="header-icon cart-button"
            aria-label={`Giỏ hàng, ${cartCount} sản phẩm`}
            onClick={() => onNavigate(ROUTES.STORE.CART)}
          >
            <Icon name="cart" />
            {cartCount > 0 && <span>{cartCount}</span>}
          </button>
        </div>
      </header>
    </>
  );
}
