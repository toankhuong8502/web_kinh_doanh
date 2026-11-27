import { useEffect, useRef, useState } from "react";
import { Icon } from "./StoreUi";
import { navigateTo } from "../utils/navigation";
import { getStoredAdminAuth, clearStoredAdminAuth } from "../utils/auth";

export default function StoreHeader({
  currentPage,
  cartCount,
  query,
  onHome,
  onProducts,
  onCategories,
  onOffers,
  onContact,
  onCart,
  onSearch,
  onNotice,
}) {
  const [currentUser, setCurrentUser] = useState(getStoredAdminAuth);
  const [showAccountMenu, setShowAccountMenu] = useState(false);
  const accountRef = useRef(null);

  useEffect(() => {
    function handleAuthChange(e) {
      setCurrentUser(e.detail);
    }
    window.addEventListener("mmtt:auth_change", handleAuthChange);
    return () => window.removeEventListener("mmtt:auth_change", handleAuthChange);
  }, []);

  useEffect(() => {
    function handleClickOutside(event) {
      if (accountRef.current && !accountRef.current.contains(event.target)) {
        setShowAccountMenu(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const activePage = currentPage === "detail" ? "products" : currentPage;

  return (
    <>
      <div className="announcement">
        <div className="announcement-inner">
          <span><Icon name="truck" size={14} /> Miễn phí vận chuyển cho đơn từ 299K</span>
          <div><a href="#don-hang">Theo dõi đơn hàng</a><i /> <a href="#ho-tro">Hỗ trợ</a><i /> <a href="tel:0399999999">Hotline: 039 999 9999</a></div>
        </div>
      </div>
      <header className="shop-header">
        <a className="shop-logo" href="#trang-chu" aria-label="MMTT - Trang chủ" onClick={onHome}>
          <span className="logo-symbol"><Icon name="bag" size={23} /></span>
          <span><strong>MMTT</strong><small>ĐẸP HƠN MỖI NGÀY</small></span>
        </a>
        <nav className="shop-nav" aria-label="Điều hướng cửa hàng">
          <a className={activePage === "home" ? "current" : ""} href="#trang-chu" onClick={onHome}>Trang chủ</a>
          <a className={activePage === "products" ? "current" : ""} href="#san-pham" onClick={onProducts}>Sản phẩm</a>
          <a className={activePage === "categories" ? "current" : ""} href="#danh-muc" onClick={onCategories}>Danh mục</a>
          <a className={activePage === "offers" ? "current" : ""} href="#uu-dai" onClick={onOffers}>Ưu đãi</a>
          <a className={activePage === "contact" ? "current" : ""} href="#lien-he" onClick={onContact}>Liên hệ</a>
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
            <input value={query} onChange={(event) => onSearch(event.target.value)} placeholder="Tìm kiếm sản phẩm..." aria-label="Tìm kiếm sản phẩm" />
            <button type="submit" className="shop-search-toggle" aria-label="Tìm kiếm"><Icon name="search" size={16} /></button>
          </form>

          <div className="header-account-wrap" ref={accountRef}>
            <button
              className={`header-icon ${currentUser ? "header-icon-active" : ""}`}
              aria-label="Tài khoản"
              title={currentUser ? `Tài khoản: ${currentUser.name || currentUser.username}` : "Tài khoản quản trị"}
              onClick={() => setShowAccountMenu((prev) => !prev)}
            >
              <Icon name="user" />
              {currentUser && <span className="header-user-dot" />}
            </button>

            {showAccountMenu && (
              <div className="header-account-dropdown">
                {currentUser ? (
                  <>
                    <div className="account-dropdown-user">
                      <span className="account-dropdown-avatar">
                        {(currentUser.name || currentUser.username || "A").charAt(0).toUpperCase()}
                      </span>
                      <div>
                        <strong>{currentUser.name || currentUser.username}</strong>
                        <small>{currentUser.role || "Quản trị viên"}</small>
                      </div>
                    </div>
                    <div className="account-dropdown-divider" />
                    <button
                      type="button"
                      className="account-dropdown-item"
                      onClick={() => {
                        setShowAccountMenu(false);
                        navigateTo("?admin=1");
                      }}
                    >
                      <span>Trang quản trị</span>
                    </button>
                    <button
                      type="button"
                      className="account-dropdown-item logout-item"
                      onClick={() => {
                        setShowAccountMenu(false);
                        clearStoredAdminAuth();
                        if (onNotice) onNotice("Đã đăng xuất thành công.");
                      }}
                    >
                      <span>Đăng xuất</span>
                    </button>
                  </>
                ) : (
                  <>
                    <div className="account-dropdown-guest">
                      <strong>Tài khoản Quản trị</strong>
                      <p>Đăng nhập để vào hệ thống quản lý cửa hàng</p>
                    </div>
                    <button
                      type="button"
                      className="account-dropdown-login-btn"
                      onClick={() => {
                        setShowAccountMenu(false);
                        navigateTo("?admin=1");
                      }}
                    >
                      Đăng nhập Quản trị
                    </button>
                  </>
                )}
              </div>
            )}
          </div>

          <button className="header-icon cart-button" aria-label={`Mở giỏ hàng, ${cartCount} sản phẩm`} onClick={onCart}><Icon name="cart" /><span>{cartCount}</span></button>
        </div>
      </header>
    </>
  );
}
