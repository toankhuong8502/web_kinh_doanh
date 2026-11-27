import { Icon } from "@/components/common/Icon";
import { ROUTES } from "@/lib/constants/routes";

export function OffersPage({ onNavigate }) {
  const deals = [
    {
      title: "Ưu đãi thành viên mới",
      discount: "Giảm 10%",
      code: "WELCOME10",
      desc: "Áp dụng cho đơn hàng đầu tiên từ 199.000đ tại Mộc Mây Store.",
    },
    {
      title: "Combo Chăm Sóc Da Toàn Diện",
      discount: "Giảm 25%",
      code: "SKINCARE25",
      desc: "Khi mua từ 2 sản phẩm mỹ phẩm (Serum + Kem dưỡng ẩm hoặc Chống nắng).",
    },
    {
      title: "Freeship Toàn Quốc",
      discount: "0 VNĐ",
      code: "FREESHIP",
      desc: "Tự động áp dụng cho mọi đơn hàng có giá trị từ 299.000đ trở lên.",
    },
  ];

  return (
    <section className="catalog-page offers-page">
      <div className="page-breadcrumb">
        <button onClick={() => onNavigate(ROUTES.STORE.HOME)}>Trang chủ</button>
        <span>/</span>
        <strong>Ưu đãi đặc biệt</strong>
      </div>

      <div className="catalog-title">
        <div>
          <p className="catalog-eyebrow">KHUYẾN MÃI MMTT</p>
          <h1>Chương trình Ưu đãi & Giảm giá</h1>
          <p>Tận hưởng các ưu đãi làm đẹp và thời trang hấp dẫn nhất trong tháng.</p>
        </div>
      </div>

      <div className="offers-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 20, marginTop: 24 }}>
        {deals.map((deal) => (
          <article key={deal.code} className="offer-card" style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 10, padding: 22 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
              <span style={{ fontSize: 11, fontWeight: 700, color: "var(--primary)", background: "var(--primary-soft)", padding: "4px 8px", borderRadius: 4 }}>
                {deal.code}
              </span>
              <strong style={{ fontSize: 20, color: "var(--primary-dark)" }}>{deal.discount}</strong>
            </div>
            <h3 style={{ margin: "0 0 8px", fontSize: 16, color: "#1f2937" }}>{deal.title}</h3>
            <p style={{ margin: "0 0 16px", fontSize: 13, color: "#6b7280", lineHeight: 1.5 }}>{deal.desc}</p>
            <button
              className="admin-secondary-button"
              style={{ width: "100%", padding: 9, fontSize: 12, borderRadius: 6 }}
              onClick={() => onNavigate(ROUTES.STORE.PRODUCTS)}
            >
              Áp dụng mua sắm <Icon name="arrow" size={13} />
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}
