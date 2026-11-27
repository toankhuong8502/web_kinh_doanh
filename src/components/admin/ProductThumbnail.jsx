export function ProductThumbnail({ product }) {
  const isFullUrl = product?.image?.startsWith("http://") || product?.image?.startsWith("https://");
  const src = isFullUrl
    ? product.image
    : `https://images.unsplash.com/${product.image || "photo-1596462502278-27bfdc403348"}?auto=format&fit=crop&w=120&q=75`;

  return <img className="admin-product-thumb" src={src} alt="" />;
}
