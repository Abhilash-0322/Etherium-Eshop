import { Heart, ShoppingBag } from 'lucide-react'
import ProductCard from '../components/ProductCard'
import { byId, type Product } from '../data/products'
import { navigate } from '../lib/router'

export default function WishlistPage({ wishes, onWish, onAdd }: { wishes: Set<string>; onWish: (id: string) => void; onAdd: (p: Product) => void }) {
  const items = [...wishes].map(byId).filter((p): p is Product => Boolean(p))
  if (items.length === 0) return (
    <div className="mx-auto max-w-2xl px-5 pb-24 pt-36 text-center">
      <Heart className="mx-auto size-16 text-white/25" />
      <h1 className="mt-6 font-display text-4xl font-bold">Nothing saved <span className="text-gradient">yet</span></h1>
      <p className="mt-3 text-white/55">Tap the heart on any drop and it'll wait here — even across sessions.</p>
      <button onClick={() => navigate('#/shop')} className="mt-8 rounded-full bg-[#c8f542] px-8 py-4 font-display font-bold text-black">Find something rare</button>
    </div>
  )
  return (
    <div className="mx-auto max-w-7xl px-5 pb-24 pt-28 lg:px-8 lg:pt-32">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="font-mono text-xs tracking-[0.3em] text-[#c8f542]">// SAVED DROPS</p><h1 className="mt-3 font-display text-5xl font-bold">Your wishlist <span className="text-gradient">({items.length})</span></h1></div>
        <button onClick={() => items.forEach(onAdd)} className="flex items-center gap-2 rounded-full bg-[#c8f542] px-6 py-3.5 font-bold text-black transition hover:scale-105"><ShoppingBag className="size-4" /> Add all to cart</button>
      </div>
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map(p => <ProductCard key={p.id} p={p} onAdd={onAdd} onQuick={() => navigate(`#/product/${p.id}`)} wished onWish={onWish} />)}
      </div>
    </div>
  )
}
