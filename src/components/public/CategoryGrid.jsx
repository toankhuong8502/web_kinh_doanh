import { Photo } from "@/components/common/Photo";

export function CategoryGrid({ categories = [], onSelect }) {
  if (!categories || categories.length === 0) return null;

  return (
    <div className="category-grid">
      {categories.map((item) => (
        <button className="category-card" key={item.id || item.name} onClick={() => onSelect(item.name)}>
          <Photo id={item.image} alt={item.name} />
          <span>
            <strong>{item.name}</strong>
            <small>{item.count}</small>
          </span>
        </button>
      ))}
    </div>
  );
}
