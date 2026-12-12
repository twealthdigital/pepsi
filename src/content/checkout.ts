import { formatNaira } from './home';

export type Place = { id: string; title: string; area: string };

/** Searchable delivery places. Swap for a real places API when the backend lands. */
export const PLACES: readonly Place[] = [
  { id: 'lekki-1', title: 'Admiralty Way, Lekki Phase 1', area: 'Lekki, Lagos' },
  { id: 'admiralty-rb', title: 'Admiralty Way Roundabout', area: 'Lekki Phase 1, Lagos' },
  { id: 'admiralty-hall', title: 'Admiralty Hall, Victoria Island', area: 'Victoria Island, Lagos' },
  { id: 'vi-adeola', title: 'Adeola Odeku Street', area: 'Victoria Island, Lagos' },
  { id: 'ikoyi-bourdillon', title: 'Bourdillon Road, Ikoyi', area: 'Ikoyi, Lagos' },
  { id: 'ajah-lekki-epe', title: 'Lekki-Epe Expressway, Ajah', area: 'Ajah, Lagos' },
  { id: 'yaba-herbert', title: 'Herbert Macaulay Way, Yaba', area: 'Yaba, Lagos' },
  { id: 'ikeja-gra', title: 'Isaac John Street, GRA', area: 'Ikeja, Lagos' },
  { id: 'surulere-adeniran', title: 'Adeniran Ogunsanya Street', area: 'Surulere, Lagos' },
  { id: 'wuse2-aminu', title: 'Aminu Kano Crescent, Wuse 2', area: 'Wuse 2, Abuja' },
  { id: 'maitama-aguiyi', title: 'Aguiyi Ironsi Street, Maitama', area: 'Maitama, Abuja' },
  { id: 'garki-ahmadu', title: 'Ahmadu Bello Way, Garki', area: 'Garki, Abuja' },
  { id: 'jabi-lake', title: 'Jabi Lake Mall Road', area: 'Jabi, Abuja' },
  { id: 'gwarinpa-3rd', title: '3rd Avenue, Gwarinpa', area: 'Gwarinpa, Abuja' },
  { id: 'phc-gra', title: 'Tombia Street, GRA Phase 2', area: 'Port Harcourt, Rivers' },
];

export const DEFAULT_PLACE: Place = PLACES[0]!;

export function searchPlaces(query: string): Place[] {
  const q = query.trim().toLowerCase();
  if (!q) return PLACES.slice(0, 4) as Place[];
  return PLACES.filter((p) => p.title.toLowerCase().includes(q) || p.area.toLowerCase().includes(q)).slice(0, 6);
}

export const DELIVERY_FEE = 500;
/** Bags at or above this skip the delivery fee. */
export const FREE_DELIVERY_FROM = 3000;
export const ETA_LABEL = '20–30 min';

export function deliveryFee(subtotal: number): number {
  return subtotal === 0 || subtotal >= FREE_DELIVERY_FROM ? 0 : DELIVERY_FEE;
}

export type PayMethod = 'card' | 'transfer' | 'ussd' | 'cash';

export const PAY_METHODS: readonly { key: PayMethod; title: string; sub: string; icon: 'card' | 'bank' | 'hash' | 'cash' }[] = [
  { key: 'card', title: 'Debit / credit card', sub: 'Pay securely with your card', icon: 'card' },
  { key: 'transfer', title: 'Bank transfer', sub: 'Send from your bank app', icon: 'bank' },
  { key: 'ussd', title: 'USSD', sub: 'Dial a short code to pay', icon: 'hash' },
  { key: 'cash', title: 'Pay on delivery', sub: 'Cash or POS to the rider', icon: 'cash' },
];

export const PAY_LABEL: Record<PayMethod, string> = {
  card: 'Card',
  transfer: 'Bank transfer',
  ussd: 'USSD',
  cash: 'Pay on delivery',
};

export const BANKS: readonly { name: string; code: string }[] = [
  { name: 'GTBank', code: '737' },
  { name: 'Access', code: '901' },
  { name: 'First Bank', code: '894' },
  { name: 'UBA', code: '919' },
  { name: 'Zenith', code: '966' },
];

/** Placeholder account for transfers. Replace with a per-order virtual account from the payment provider. */
export const TRANSFER_ACCOUNT = { bank: 'Wema Bank', number: '9201 4417 38', name: 'Pepsi Bottling Co. Delivery' } as const;

export const ORDER_STAGES = [
  { key: 'placed', title: 'Order placed', note: 'We have your order.' },
  { key: 'packing', title: 'Packing', note: 'Getting everything cold and ready.' },
  { key: 'onway', title: 'On the way', note: 'Your rider is heading to you.' },
  { key: 'delivered', title: 'Delivered', note: 'Enjoy. Stay cold.' },
] as const;

export type StageKey = (typeof ORDER_STAGES)[number]['key'];

export function formatDate(ts: number): string {
  const d = new Date(ts);
  const day = d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  const time = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  return `${day}, ${time}`;
}

export { formatNaira };
