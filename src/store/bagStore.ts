import { create } from 'zustand';
import { COLD_DRINKS } from '../content/home';

type BagState = {
  items: Record<string, number>;
  popsCount: number;
  lastOrderCode: string | null;
  addItem: (id: string) => void;
  removeItem: (id: string) => void;
  clearBag: () => void;
  popBurst: () => void;
  placeOrder: () => void;
};

export const useBagStore = create<BagState>((set) => ({
  items: {},
  popsCount: 0,
  lastOrderCode: null,
  addItem: (id) =>
    set((s) => ({
      items: { ...s.items, [id]: (s.items[id] ?? 0) + 1 },
      popsCount: s.popsCount + 1,
      lastOrderCode: null,
    })),
  removeItem: (id) =>
    set((s) => {
      const current = s.items[id] ?? 0;
      if (current <= 1) {
        const next = { ...s.items };
        delete next[id];
        return { items: next };
      }
      return { items: { ...s.items, [id]: current - 1 } };
    }),
  clearBag: () => set({ items: {} }),
  popBurst: () => set((s) => ({ popsCount: s.popsCount + 1 })),
  placeOrder: () =>
    set(() => {
      const code = `PEP-${Math.floor(1000 + Math.random() * 9000)}`;
      return { items: {}, lastOrderCode: code };
    }),
}));

export function getBagCount(items: Record<string, number>): number {
  return Object.values(items).reduce((sum, n) => sum + n, 0);
}

export function getBagSubtotal(items: Record<string, number>): number {
  return COLD_DRINKS.reduce((sum, drink) => sum + (items[drink.id] ?? 0) * drink.price, 0);
}
