import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CartItem {
  id: string;
  title: string;
  price: number;
  image: string;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  addItem: (item: Omit<CartItem, 'quantity'> & { id: string | number }, quantity?: number) => void;
  removeItem: (id: string | number) => void;
  updateQuantity: (id: string | number, quantity: number) => void;
  clearCart: () => void;
  getCartTotal: () => number;
  getCartCount: () => number;
}

export const useDosiCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      
      addItem: (item, quantity = 1) => {
        set((state) => {
          const stringId = String(item.id);
          const existingItem = state.items.find((i) => i.id === stringId);
          if (existingItem) {
            return {
              items: state.items.map((i) =>
                i.id === stringId ? { ...i, quantity: i.quantity + quantity } : i
              ),
            };
          }
          return { items: [...state.items, { ...item, id: stringId, quantity }] };
        });
      },
      
      removeItem: (id) => {
        set((state) => ({
          items: state.items.filter((i) => i.id !== String(id)),
        }));
      },
      
      updateQuantity: (id, quantity) => {
        set((state) => ({
          items: state.items.map((i) =>
            i.id === String(id) ? { ...i, quantity: Math.max(1, quantity) } : i
          ),
        }));
      },
      
      clearCart: () => set({ items: [] }),
      
      getCartTotal: () => {
        const items = Array.isArray(get().items) ? get().items : [];
        return items.reduce((total, item) => total + (Number(item?.price || 0) * (item?.quantity || 1)), 0);
      },
      
      getCartCount: () => {
        const items = Array.isArray(get().items) ? get().items : [];
        return items.reduce((count, item) => count + (item?.quantity || 1), 0);
      },
    }),
    {
      name: 'dosi-cart-storage',
    }
  )
);
