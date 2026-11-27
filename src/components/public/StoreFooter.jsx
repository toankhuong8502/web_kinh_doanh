import { Icon } from "@/components/common/Icon";
import { ROUTES } from "@/lib/constants/routes";

export function StoreFooter({ onNavigate }) {
  return (
    <footer className="shop-footer">
      <div className="footer-main">
        <button
          className="shop-logo footer-logo"
          style={{ background: "transparent", border: 0, padding: 0, textAlign: "left" }}
          onClick={() => onNavigate(ROUTES.STORE.HOME)}
        >
          <span className="logo-symbol"><Icon name="bag" size={23} /></span>
          <span><strong>MMTT</strong><small>ĐẸP HƠN MỖI NGÀY</small></span>
        </button>

        <div className="footer-column">
          <strong>Chính sách</strong>
          <a href="#chinh-sach" onClick={(e) => e.preventDefault()}>Chính sách đổi trả 7 ngày</a>
          <a href="#chinh-sach" onClick={(e) => e.preventDefault()}>Chính sách bảo mật</a>
          <a href="#chinh-sach" onClick={(e) => e.preventDefault()}>Điều khoản dịch vụ</a>
        </div>

        <div className="footer-column">
          <strong>Hỗ trợ khách hàng</strong>
          <button className="footer-link-btn" onClick={() => onNavigate(ROUTES.STORE.CONTACT)}>Liên hệ hỗ trợ</button>
          <a href="#huong-dan" onClick={(e) => e.preventDefault()}>Hướng dẫn chọn size</a>
          <a href="#thanh-toan" onClick={(e) => e.preventDefault()}>Phương thức thanh toán COD</a>
        </div>

        <div className="footer-column social-column">
          <strong>Kết nối với chúng tôi</strong>
          <div>
            <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" aria-label="Facebook"><Icon name="facebook" size={16} /></a>
            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" aria-label="Instagram"><Icon name="instagram" size={16} /></a>
            <a href="https://tiktok.com" target="_blank" rel="noopener noreferrer" aria-label="TikTok"><Icon name="play" size={15} /></a>
          </div>
        </div>
      </div>

      <div className="copyright">
        <span>© {new Date().getFullYear()} MMTT — Mộc Mây Store. Đẹp hơn mỗi ngày!</span>
        <button className="to-top-btn" aria-label="Lên đầu trang" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>↑</button>
      </div>
    </footer>
  );
}
