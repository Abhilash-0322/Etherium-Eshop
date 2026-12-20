import { useRef } from 'react'
import { Eye, Heart, Plus, ShoppingBag } from 'lucide-react'
import { fmt, type Product } from '../data/products'
import { navigate } from '../lib/router'

export default function ProductCard({ p, onAdd, onQuick, wished, onWish }: {
  p: Product; onAdd: (p: Product) => void; onQuick: (p: Product) => void; wished: boolean; onWish: (id: string) => void
}) {
  const ref = useRef<HTMLElement>(null)
  const onMove = (e: React.MouseEvent) => {
    const el = ref.current; if (!el) return
    const r = el.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5
    const y = (e.clientY - r.top) / r.height - 0.5
    el.style.transform = `perspective(900px) rotateY(${x * 14}deg) rotateX(${-y * 12}deg) translateY(-6px)`
  }
  const reset = () => { if (ref.current) ref.current.style.transform = 'perspective(900px) rotateY(0deg) rotateX(0deg)' }
  const pct = Math.round((p.sold / (p.sold + p.stock)) * 100)
  return (
    <article ref={ref} onMouseMove={onMove} onMouseLeave={reset} className="card-3d group relative overflow-hidden rounded-[1.75rem] glass transition-transform duration-200 ease-out">
      <div className="relative aspect-[4/3] cursor-pointer overflow-hidden" onClick={() => navigate(`#/product/${p.id}`)}>
        <img src={p.image} alt={p.name} loading="lazy" className="size-full object-cover transition duration-700 group-hover:scale-110 group-hover:rotate-1" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#050208] via-transparent to-transparent" />
        <div className={`absolute left-4 top-4 rounded-full bg-gradient-to-r ${p.gradient} px-3 py-1 font-mono text-[10px] font-bold tracking-widest text-black`}>{p.badge ?? 'VERIFIED'}</div>
        <button onClick={(e) => { e.stopPropagation(); onWish(p.id) }} aria-label="Toggle wishlist" className={`pop absolute right-4 top-4 grid size-10 place-items-center rounded-full backdrop-blur transition hover:scale-110 ${wished ? 'bg-[#c8f542] text-black' : 'bg-black/40 text-white'}`}>
          <Heart className={`size-4 ${wished ? 'fill-current' : ''}`} />
        </button>
        <div className="pop-2 absolute inset-x-4 bottom-4 flex gap-2 opacity-0 transition duration-300 group-hover:opacity-100">
          <button onClick={(e) => { e.stopPropagation(); onQuick(p) }} className="glass-strong flex flex-1 items-center justify-center gap-2 rounded-full py-3 text-sm font-semibold transition hover:scale-[1.03]"><Eye className="size-4" /> Quick view</button>
          <button onClick={(e) => { e.stopPropagation(); onAdd(p) }} className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#c8f542] py-3 text-sm font-bold text-black transition hover:scale-[1.03]"><ShoppingBag className="size-4" /> Add to cart</button>
        </div>
      </div>
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-mono text-[10px] tracking-[0.22em] text-cyan-300">{p.brand}</p>
            <h3 className="mt-1 cursor-pointer font-display text-xl font-bold leading-tight hover:text-[#c8f542]" onClick={() => navigate(`#/product/${p.id}`)}>{p.name}</h3>
          </div>
          <div className="text-right"><p className="font-display text-lg font-bold text-[#c8f542]">{p.eth} ETH</p><p className="text-xs text-white/45">{fmt(p.price)}</p></div>
        </div>
        <div className="mt-4 flex items-center justify-between text-xs text-white/55">
          <span className="rounded-full bg-white/10 px-2 py-1 font-mono">Rarity {p.rarity}/100</span>
          <span>{p.stock} left · {p.sold} sold</span>
        </div>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10"><div className={`h-full rounded-full bg-gradient-to-r ${p.gradient}`} style={{ width: `${pct}%` }} /></div>
        <div className="mt-5 flex gap-2">
          <button onClick={() => navigate(`#/product/${p.id}`)} className="flex-1 rounded-full border border-white/15 py-3 font-semibold transition hover:border-[#c8f542]">View product</button>
          <button onClick={() => onAdd(p)} className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#c8f542] py-3 font-bold text-black transition hover:scale-[1.03]"><Plus className="size-4" /> {p.eth} ETH</button>
        </div>
      </div>
    </article>
  )
}
