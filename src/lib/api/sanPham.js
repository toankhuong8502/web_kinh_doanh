import { axiosClient } from "@/lib/axiosClient";
import { formatPrice, priceValue } from "@/lib/utils/format";

export function normalizeProduct(raw) {
  const numericPrice = typeof raw.price === "number" ? raw.price : priceValue(String(raw.price || 0));
  const numericOldPrice = raw.oldPrice
    ? typeof raw.oldPrice === "number"
      ? raw.oldPrice
      : priceValue(String(raw.oldPrice))
    : 0;

  return {
    id: raw.id,
    sku: raw.sku || `MM-${String(raw.id || 1).padStart(3, "0")}`,
    name: raw.name,
    slug: raw.slug || "",
    categoryId: raw.categoryId,
    category: raw.category,
    rawPrice: numericPrice,
    price: formatPrice(numericPrice),
    oldPrice: numericOldPrice > 0 ? formatPrice(numericOldPrice) : "",
    rating: String(raw.rating ?? 0),
    image: raw.image,
    badge: raw.badge || "",
    description: raw.description || "",
    detail: raw.detail || "",
    stock: Number(raw.stock ?? 0),
  };
}

export function normalizeCategory(raw) {
  return {
    id: raw.id,
    name: raw.name,
    image: raw.image,
    count: `${String(raw.productCount ?? 0).padStart(2, "0")} sản phẩm`,
    productCount: raw.productCount ?? 0,
  };
}

export async function fetchProducts({ search = "", category = "", featured = null, page = 1, pageSize = 50 } = {}) {
  const params = {};
  if (search?.trim()) params.search = search.trim();
  if (category && category !== "Tất cả") params.category = category.trim();
  if (featured !== null && featured !== undefined) params.featured = featured;
  if (page) params.page = page;
  if (pageSize) params.pageSize = pageSize;

  const res = await axiosClient.get("/api/products", { params });
  const items = Array.isArray(res?.items) ? res.items.map(normalizeProduct) : [];
  return {
    items,
    totalCount: res?.totalCount ?? items.length,
    page: res?.page ?? page,
    pageSize: res?.pageSize ?? pageSize,
  };
}

export async function fetchProductDetail(id) {
  const res = await axiosClient.get(`/api/products/${id}`);
  return res ? normalizeProduct(res) : null;
}

export async function fetchCategories() {
  const res = await axiosClient.get("/api/categories");
  if (!Array.isArray(res)) return [];
  return res.map(normalizeCategory);
}
