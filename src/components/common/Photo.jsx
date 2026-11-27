export function Photo({ id, alt = "", className = "" }) {
  const isFullUrl = id?.startsWith("http://") || id?.startsWith("https://");
  const src = isFullUrl
    ? id
    : `https://images.unsplash.com/${id || "photo-1596462502278-27bfdc403348"}?auto=format&fit=crop&w=900&q=85`;

  return (
    <img
      className={className}
      src={src}
      alt={alt}
      loading="lazy"
    />
  );
}
