import { create } from "zustand";
import { STORAGE_KEYS } from "@/lib/constants/storage";
import { priceValue } from "@/lib/utils/format";

function loadCartFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CART);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveCartToStorage(items) {
  try {
    localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(items));
  } catch (err) {
    console.error("Không thể lưu giỏ hàng:", err);
  }
}

export const useCartStore = create((set, get) => ({
  items: loadCartFromStorage(),

  addItem: (product, amount = 1, size = "") => {
    const currentItems = get().items;
    const itemSize = product.category === "Quần áo nữ" ? (size || "M") : "";
    const maxStock = Number(product.stock ?? 99);

    const existingIndex = currentItems.findIndex(
      (item) => (item.productId === product.id || item.name === product.name) && item.size === itemSize
    );

    let nextItems;
    if (existingIndex > -1) {
      nextItems = currentItems.map((item, idx) =>
        idx === existingIndex
          ? { ...item, quantity: Math.min(maxStock, item.quantity + amount) }
          : item
      );
    } else {
      nextItems = [
        ...currentItems,
        {
          productId: product.id,
          name: product.name,
          category: product.category,
          price: product.price,
          rawPrice: product.rawPrice || priceValue(product.price),
          image: product.image,
          stock: maxStock,
          quantity: Math.min(maxStock, amount),
          size: itemSize,
        },
      ];
    }

    set({ items: nextItems });
    saveCartToStorage(nextItems);
  },

  updateQuantity: (name, size, amount) => {
    const currentItems = get().items;
    const nextItems = currentItems.map((item) => {
      if (item.name === name && item.size === size) {
        const maxStock = item.stock || 99;
        return {
          ...item,
          quantity: Math.max(1, Math.min(maxStock, amount)),
        };
      }
      return item;
    });

    set({ items: nextItems });
    saveCartToStorage(nextItems);
  },

  removeItem: (name, size) => {
    const nextItems = get().items.filter(
      (item) => item.name !== name || item.size !== size
    );
    set({ items: nextItems });
    saveCartToStorage(nextItems);
  },

  clearCart: () => {
    set({ items: [] });
    saveCartToStorage([]);
  },

  getCount: () => {
    return get().items.reduce((count, item) => count + item.quantity, 0);
  },

  getSubtotal: () => {
    return get().items.reduce((total, item) => {
      const price = item.rawPrice || priceValue(item.price);
      return total + price * item.quantity;
    }, 0);
  },
}));
