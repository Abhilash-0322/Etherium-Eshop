import type { Product } from '../data/products'

export interface CartLine { product: Product; qty: number; variant: string }
export interface Order {
  id: string; tx: string; date: string; status: 'Minted · Shipped' | 'Minted · Processing' | 'Paid on-chain · Minted'
  lines: { id: string; name: string; image: string; price: number; eth: number; qty: number; variant: string }[]
  subtotal: number; discount: number; shipping: number; total: number; ethTotal: number
  email: string; method: string
}

export const PROMOS: Record<string, { pct: number; min: number; label: string }> = {
  ORBIT10: { pct: 10, min: 0, label: '10% off' },
  GENESIS20: { pct: 20, min: 2000, label: '20% off orders $2,000+' },
  FIRSTDROP: { pct: 15, min: 999, label: '15% off orders $999+' },
}

export function load<T>(key: string, fallback: T): T {
  try { const raw = localStorage.getItem(key); return raw ? (JSON.parse(raw) as T) : fallback } catch { return fallback }
}
export function save(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* private mode */ }
}
export function cartLines(cart: Record<string, number>, byId: Map<string, Product>): CartLine[] {
  return Object.entries(cart).map(([id, qty]) => ({ product: byId.get(id)!, qty, variant: 'Standard' })).filter(l => l.product)
}
export function totals(lines: CartLine[], promoCode: string | null, freeShipPromo: boolean) {
  const subtotal = lines.reduce((s, l) => s + l.product.price * l.qty, 0)
  const ethTotal = lines.reduce((s, l) => s + l.product.eth * l.qty, 0)
  const promo = promoCode ? PROMOS[promoCode] : undefined
  const discount = promo && subtotal >= promo.min ? Math.round(subtotal * promo.pct / 100) : 0
  const shipping = lines.length === 0 || subtotal - discount >= 2000 || freeShipPromo ? 0 : 49
  return { subtotal, discount, shipping, total: subtotal - discount + shipping, ethTotal: +(ethTotal * (1 - discount / Math.max(subtotal, 1))).toFixed(4) }
}
export const FREE_SHIP_AT = 2000
