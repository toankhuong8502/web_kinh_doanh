import { useState } from "react";
import { Icon } from "@/components/common/Icon";
import { submitContact } from "@/lib/api/lienHe";
import { ROUTES } from "@/lib/constants/routes";

export function ContactPage({ onNavigate }) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successNotice, setSuccessNotice] = useState("");
  const [errorNotice, setErrorNotice] = useState("");

  function handleChange(field, value) {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errorNotice) setErrorNotice("");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const name = formData.name.trim();
    const email = formData.email.trim();
    const subject = formData.subject.trim();
    const message = formData.message.trim();

    if (!name || !email || !subject || !message) {
      setErrorNotice("Vui lòng điền đầy đủ các thông tin bắt buộc (*).");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setErrorNotice("Địa chỉ email không đúng định dạng.");
      return;
    }

    if (formData.phone.trim() && !/^[0-9+().\-\s]{9,20}$/.test(formData.phone.trim())) {
      setErrorNotice("Số điện thoại không hợp lệ.");
      return;
    }

    setIsSubmitting(true);
    setErrorNotice("");
    setSuccessNotice("");

    try {
      await submitContact({
        name,
        email,
        phone: formData.phone.trim() || undefined,
        subject,
        message,
      });

      setSuccessNotice("Cảm ơn bạn! Thông tin liên hệ đã được gửi thành công. Đội ngũ Mộc Mây sẽ phản hồi bạn trong thời gian sớm nhất.");
      setFormData({
        name: "",
        email: "",
        phone: "",
        subject: "",
        message: "",
      });
    } catch (err) {
      console.error("Lỗi gửi liên hệ:", err);
      setErrorNotice(err.message || "Không thể gửi tin nhắn liên hệ lúc này. Vui lòng thử lại sau.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="catalog-page contact-page">
      <div className="page-breadcrumb">
        <button onClick={() => onNavigate(ROUTES.STORE.HOME)}>Trang chủ</button>
        <span>/</span>
        <strong>Liên hệ</strong>
      </div>

      <div className="catalog-title">
        <div>
          <p className="catalog-eyebrow">KẾT NỐI VỚI MMTT</p>
          <h1>Liên hệ & Hỗ trợ khách hàng</h1>
          <p>Mộc Mây luôn sẵn sàng lắng nghe mọi ý kiến đóng góp và giải đáp thắc mắc của bạn.</p>
        </div>
      </div>

      <div className="contact-layout">
        <aside className="contact-info-cards">
          <article className="contact-card">
            <span className="contact-card-icon"><Icon name="headset" size={24} /></span>
            <div>
              <h3>Tư vấn & Chăm sóc</h3>
              <p>Hotline: <strong>1900 6868</strong> (08:00 - 21:00 hàng ngày)</p>
              <p>Email: <strong>cskh@mocmaystore.vn</strong></p>
            </div>
          </article>

          <article className="contact-card">
            <span className="contact-card-icon"><Icon name="truck" size={24} /></span>
            <div>
              <h3>Cửa hàng trực tiếp</h3>
              <p>Số 123 Đường Nguyễn Huệ, Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh</p>
              <p>Giờ mở cửa: 09:00 - 22:00 tất cả các ngày trong tuần</p>
            </div>
          </article>

          <article className="contact-card">
            <span className="contact-card-icon"><Icon name="shield" size={24} /></span>
            <div>
              <h3>Chính sách hỗ trợ</h3>
              <p>Đổi trả miễn phí trong vòng 7 ngày đối với sản phẩm lỗi từ nhà sản xuất.</p>
              <p>Cam kết 100% sản phẩm mỹ phẩm chính hãng có nguồn gốc rõ ràng.</p>
            </div>
          </article>
        </aside>

        <div className="contact-form-container">
          <h2>Gửi tin nhắn cho chúng tôi</h2>
          <p className="contact-form-desc">Để lại thông tin bên dưới, nhân viên hỗ trợ sẽ liên hệ lại với bạn trong 24 giờ làm việc.</p>

          {successNotice && <div className="contact-success-banner" role="status">{successNotice}</div>}
          {errorNotice && <div className="contact-error-banner" role="alert">{errorNotice}</div>}

          <form className="contact-form" onSubmit={handleSubmit}>
            <div className="contact-form-row">
              <label>
                <span>Họ và tên <em className="required">*</em></span>
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: Trần Thị Mai"
                  value={formData.name}
                  onChange={(e) => handleChange("name", e.target.value)}
                  disabled={isSubmitting}
                />
              </label>

              <label>
                <span>Email <em className="required">*</em></span>
                <input
                  type="email"
                  required
                  placeholder="email@example.com"
                  value={formData.email}
                  onChange={(e) => handleChange("email", e.target.value)}
                  disabled={isSubmitting}
                />
              </label>
            </div>

            <div className="contact-form-row">
              <label>
                <span>Số điện thoại</span>
                <input
                  type="tel"
                  placeholder="0901234567"
                  value={formData.phone}
                  onChange={(e) => handleChange("phone", e.target.value)}
                  disabled={isSubmitting}
                />
              </label>

              <label>
                <span>Chủ đề cần hỗ trợ <em className="required">*</em></span>
                <input
                  type="text"
                  required
                  placeholder="Tư vấn sản phẩm / Đơn hàng / Đổi trả..."
                  value={formData.subject}
                  onChange={(e) => handleChange("subject", e.target.value)}
                  disabled={isSubmitting}
                />
              </label>
            </div>

            <label>
              <span>Nội dung chi tiết <em className="required">*</em></span>
              <textarea
                rows="4"
                required
                placeholder="Vui lòng mô tả chi tiết thắc mắc hoặc yêu cầu của bạn..."
                value={formData.message}
                onChange={(e) => handleChange("message", e.target.value)}
                disabled={isSubmitting}
              />
            </label>

            <button type="submit" className="contact-submit-button" disabled={isSubmitting}>
              {isSubmitting ? "Đang gửi thông tin..." : "Gửi tin nhắn liên hệ"}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
