import { useState } from 'react'
import { ArrowRight, Heart, Minus, Plus, ShieldCheck, ShoppingBag, Tag, Trash2, Truck } from 'lucide-react'
import ProductCard from '../components/ProductCard'
import { fmt, PRODUCTS, type Product } from '../data/products'
import { FREE_SHIP_AT, PROMOS, totals, type CartLine } from '../lib/store'
import { navigate } from '../lib/router'

export default function CartPage({ lines, setQty, remove, setLineQty, promo, setPromo, onWish, wishes, onAdd }: {
  lines: CartLine[]; setQty: (id: string, delta: number) => void; remove: (id: string) => void
  setLineQty: (id: string, qty: number) => void; promo: string | null; setPromo: (p: string | null) => void
  onWish: (id: string) => void; wishes: Set<string>; onAdd: (p: Product) => void
}) {
  const [code, setCode] = useState('')
  const [msg, setMsg] = useState('')
  const t = totals(lines, promo, false)
  const progress = Math.min(100, (t.subtotal / FREE_SHIP_AT) * 100)
  const upsells = PRODUCTS.filter(p => !lines.some(l => l.product.id === p.id)).slice(0, 3)
  const apply = () => {
    const c = code.trim().toUpperCase()
    if (!c) return
    if (PROMOS[c]) { if (t.subtotal >= PROMOS[c].min) { setPromo(c); setMsg(`✓ ${c} applied — ${PROMOS[c].label}`) } else setMsg(`${c} needs a ${fmt(PROMOS[c].min)}+ order`) }
    else setMsg('Invalid code — try ORBIT10')
  }
  if (lines.length === 0) return (
    <div className="mx-auto max-w-2xl px-5 pb-24 pt-36 text-center">
      <ShoppingBag className="mx-auto size-16 text-white/25" />
      <h1 className="mt-6 font-display text-4xl font-bold">Your cart is <span className="text-gradient">empty</span></h1>
      <p className="mt-3 text-white/55">Drops sell out fast. Grab one before it's minted by someone else.</p>
      <button onClick={() => navigate('#/shop')} className="mt-8 rounded-full bg-[#c8f542] px-8 py-4 font-display font-bold text-black">Shop the drop</button>
    </div>
  )
  return (
    <div className="mx-auto max-w-7xl px-5 pb-24 pt-28 lg:px-8 lg:pt-32">
      <h1 className="font-display text-5xl font-bold">Your cart <span className="text-gradient">({lines.reduce((s, l) => s + l.qty, 0)})</span></h1>
      <div className="mt-6 rounded-2xl glass p-4">
        <p className="flex items-center gap-2 text-sm"><Truck className="size-4 text-[#c8f542]" /> {t.shipping === 0 ? '🎉 Free shipping unlocked!' : `${fmt(FREE_SHIP_AT - t.subtotal)} away from free shipping`}</p>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-gradient-to-r from-lime-400 to-cyan-400 transition-all duration-500" style={{ width: `${progress}%` }} /></div>
      </div>
      <div className="mt-8 grid gap-8 lg:grid-cols-[1.4fr_.6fr]">
        <ul className="space-y-4">
          {lines.map(({ product, qty, variant }) => (
            <li key={product.id} className="flex gap-5 rounded-[1.5rem] glass p-4 transition hover:border-[#c8f542]/40">
              <img src={product.image} alt={product.name} className="size-28 shrink-0 cursor-pointer rounded-2xl object-cover" onClick={() => navigate(`#/product/${product.id}`)} />
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-3">
                  <div><p className="font-mono text-[10px] tracking-[0.22em] text-cyan-300">{product.brand}</p><h3 className="cursor-pointer font-display text-xl font-bold hover:text-[#c8f542]" onClick={() => navigate(`#/product/${product.id}`)}>{product.name}</h3></div>
                  <p className="font-display text-lg font-bold text-[#c8f542]">{fmt(product.price * qty)}</p>
                </div>
                <p className="mt-1 text-sm text-white/50">Variant: {variant} · {product.eth} ETH each</p>
                <div className="mt-4 flex items-center gap-4">
                  <div className="flex items-center rounded-full bg-white/10">
                    <button onClick={() => setQty(product.id, -1)} aria-label="Decrease" className="grid size-10 place-items-center"><Minus className="size-4" /></button>
                    <input value={qty} onChange={e => { const n = parseInt(e.target.value, 10); if (!Number.isNaN(n)) setLineQty(product.id, Math.max(1, Math.min(product.stock, n))) }} className="w-10 bg-transparent text-center font-mono font-bold outline-none" />
                    <button onClick={() => setQty(product.id, 1)} aria-label="Increase" className="grid size-10 place-items-center"><Plus className="size-4" /></button>
                  </div>
                  <button onClick={() => { onWish(product.id); remove(product.id) }} className="flex items-center gap-1.5 text-sm text-white/55 transition hover:text-[#c8f542]"><Heart className="size-4" /> Save for later</button>
                  <button onClick={() => remove(product.id)} className="ml-auto flex items-center gap-1.5 text-sm text-white/55 transition hover:text-red-400"><Trash2 className="size-4" /> Remove</button>
                </div>
              </div>
            </li>
          ))}
        </ul>
        <aside className="h-fit rounded-[1.75rem] glass p-6 lg:sticky lg:top-28">
          <h2 className="font-display text-xl font-bold">Order summary</h2>
          <div className="mt-5 flex gap-2">
            <label className="flex flex-1 items-center gap-2 rounded-full bg-white/5 px-4 py-3"><Tag className="size-4 text-white/40" /><input value={code} onChange={e => setCode(e.target.value)} onKeyDown={e => e.key === 'Enter' && apply()} placeholder="Promo code" className="w-full bg-transparent font-mono text-sm outline-none placeholder:text-white/35" /></label>
            <button onClick={apply} className="rounded-full bg-white px-5 font-semibold text-black transition hover:scale-105">Apply</button>
          </div>
          {msg && <p className="mt-3 text-sm text-[#c8f542]">{msg}</p>}
          <p className="mt-3 text-xs text-white/40">Try <button className="font-mono text-cyan-300" onClick={() => setCode('ORBIT10')}>ORBIT10</button> · <button className="font-mono text-cyan-300" onClick={() => setCode('GENESIS20')}>GENESIS20</button> · <button className="font-mono text-cyan-300" onClick={() => setCode('FIRSTDROP')}>FIRSTDROP</button></p>
          <div className="mt-6 space-y-3 border-t border-white/10 pt-5 text-sm">
            <div className="flex justify-between text-white/60"><span>Subtotal</span><span className="font-mono text-white">{fmt(t.subtotal)}</span></div>
            {t.discount > 0 && <div className="flex justify-between text-[#c8f542]"><span>Discount ({promo})</span><span className="font-mono">−{fmt(t.discount)}</span></div>}
            <div className="flex justify-between text-white/60"><span>Shipping</span><span className="font-mono text-white">{t.shipping === 0 ? 'FREE' : fmt(t.shipping)}</span></div>
            <div className="flex justify-between border-t border-white/10 pt-3 font-display text-2xl font-bold"><span>Total</span><span>{fmt(t.total)}</span></div>
            <p className="text-center font-mono text-xs text-white/45">≈ {t.ethTotal.toFixed(4)} ETH</p>
          </div>
          <button onClick={() => navigate('#/checkout')} className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[#c8f542] py-4 font-display font-bold text-black transition hover:scale-[1.02]">Checkout <ArrowRight className="size-5" /></button>
          <p className="mt-4 flex items-center justify-center gap-2 text-center text-xs text-white/45"><ShieldCheck className="size-4" /> Escrow-secured · Instant mint · Crypto or card</p>
        </aside>
      </div>
      <h2 className="mt-20 font-display text-3xl font-bold">Complete the <span className="text-gradient">look</span></h2>
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {upsells.map(p => <ProductCard key={p.id} p={p} onAdd={onAdd} onQuick={() => navigate(`#/product/${p.id}`)} wished={wishes.has(p.id)} onWish={onWish} />)}
      </div>
    </div>
  )
}
