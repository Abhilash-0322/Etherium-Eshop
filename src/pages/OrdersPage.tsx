import { Package, RotateCcw } from 'lucide-react'
import { byId, fmt, type Product } from '../data/products'
import type { Order } from '../lib/store'
import { navigate } from '../lib/router'

export default function OrdersPage({ orders, onAdd }: { orders: Order[]; onAdd: (p: Product) => void }) {
  if (orders.length === 0) return (
    <div className="mx-auto max-w-2xl px-5 pb-24 pt-36 text-center">
      <Package className="mx-auto size-16 text-white/25" />
      <h1 className="mt-6 font-display text-4xl font-bold">No orders <span className="text-gradient">yet</span></h1>
      <p className="mt-3 text-white/55">Your minted drops and receipts will live here, forever on-chain.</p>
      <button onClick={() => navigate('#/shop')} className="mt-8 rounded-full bg-[#c8f542] px-8 py-4 font-display font-bold text-black">Shop the drop</button>
    </div>
  )
  return (
    <div className="mx-auto max-w-7xl px-5 pb-24 pt-28 lg:px-8 lg:pt-32">
      <h1 className="font-display text-5xl font-bold">My orders <span className="text-gradient">({orders.length})</span></h1>
      <div className="mt-10 space-y-6">
        {orders.map(o => (
          <article key={o.id} className="rounded-[1.75rem] glass p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-5">
              <div><p className="font-mono text-sm text-[#c8f542]">{o.id}</p><p className="mt-1 text-sm text-white/50">{o.date} · {o.email} · {o.method}</p></div>
              <span className="rounded-full bg-[#c8f542]/15 px-3 py-1.5 text-sm font-semibold text-[#c8f542]">{o.status}</span>
            </div>
            <ul className="mt-5 flex flex-wrap gap-4">
              {o.lines.map(l => (
                <li key={l.id} className="flex items-center gap-3 rounded-2xl bg-white/5 p-3 pr-5">
                  <img src={l.image} alt={l.name} className="size-14 rounded-xl object-cover" />
                  <div><p className="font-semibold">{l.name} <span className="text-white/45">×{l.qty}</span></p><p className="text-sm text-white/50">{l.variant} · {fmt(l.price * l.qty)}</p></div>
                </li>
              ))}
            </ul>
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <p className="font-mono text-xs text-white/45">TX {o.tx}</p>
              <p className="flex items-center gap-4">
                <button onClick={() => o.lines.forEach(l => { const p = byId(l.id); if (p) for (let i = 0; i < l.qty; i++) onAdd(p) })} className="flex items-center gap-2 rounded-full border border-white/20 px-5 py-2.5 text-sm font-semibold transition hover:border-[#c8f542]"><RotateCcw className="size-4" /> Reorder</button>
                <span className="font-display text-xl font-bold">Total {fmt(o.total)}</span>
              </p>
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}
