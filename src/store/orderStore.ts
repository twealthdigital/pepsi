import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { PayMethod, StageKey } from '../content/checkout';

export type OrderLine = { id: string; name: string; size: string; price: number; qty: number };

export type Order = {
  id: string;
  code: string;
  createdAt: number;
  lines: OrderLine[];
  subtotal: number;
  fee: number;
  total: number;
  address: { title: string; area: string; landmark: string };
  method: PayMethod;
  /** Cash on delivery is paid at the door. Everything else is paid before the order is recorded. */
  paid: boolean;
};

type OrderState = {
  orders: Order[];
  addOrder: (order: Omit<Order, 'id' | 'code' | 'createdAt'>) => Order;
  /** Removes one order from the list and from the device. */
  removeOrder: (id: string) => void;
};

/** Every order that went through checkout, newest first. Saved on the device. */
export const useOrderStore = create<OrderState>()(
  persist(
    (set) => ({
      orders: [],
      addOrder: (input) => {
        const createdAt = Date.now();
        const order: Order = { ...input, id: `o${createdAt}`, code: `PEP-${Math.floor(10000 + Math.random() * 90000)}`, createdAt };
        set((s) => ({ orders: [order, ...s.orders] }));
        return order;
      },
      removeOrder: (id) => set((s) => ({ orders: s.orders.filter((o) => o.id !== id) })),
    }),
    { name: 'pepsi-orders', storage: createJSONStorage(() => AsyncStorage) },
  ),
);

// Until a real backend sends status, the stage follows the clock: packing at 2 min, on the way at 8, delivered at 25.
const STAGE_AT_MIN: readonly [StageKey, number][] = [
  ['placed', 0],
  ['packing', 2],
  ['onway', 8],
  ['delivered', 25],
];

export function stageIndexFor(order: Order, now: number): number {
  const mins = (now - order.createdAt) / 60000;
  let idx = 0;
  STAGE_AT_MIN.forEach(([, at], i) => {
    if (mins >= at) idx = i;
  });
  return idx;
}
