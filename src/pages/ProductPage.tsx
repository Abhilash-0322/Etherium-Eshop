import { useMemo, useState } from 'react'
import { BadgeCheck, ChevronRight, Heart, Minus, Plus, RotateCcw, Share2, ShieldCheck, ShoppingBag, Star, Truck, Zap, Check } from 'lucide-react'
import ProductCard from '../components/ProductCard'
import { byId, fmt, related, type Product } from '../data/products'
import { navigate } from '../lib/router'

const VIEWS = [
  { label: 'Hero', cls: '' }, { label: 'Detail', cls: 'scale-150 object-[70%_30%]' },
  { label: 'Macro', cls: 'scale-[2.2] object-[30%_60%]' }, { label: 'Lifestyle', cls: 'hue-rotate-30 saturate-150' },
]
const SIZES: Record<string, string[]> = {
  Sneakers: ['US 7', 'US 8', 'US 9', 'US 10', 'US 11', 'US 12', 'US 13'],
  Wearables: ['XS', 'S', 'M', 'L', 'XL'], Tech: ['One Size'], Accessories: ['One Size', 'Large'],
}
const SPECS: Record<string, [string, string][]> = {
  Sneakers: [['Upper', 'Carbon-knit / graphene mesh'], ['NFC Chip', 'Embedded in sole — tap to verify'], ['Weight', '312g (US 10)'], ['Chain', 'Ethereum · ERC-721']],
  Wearables: [['Case', 'Sapphire crystal / recycled alloy'], ['Battery', 'Solar-assisted · 14 days'], ['Connectivity', 'BLE 5.3 + NFC'], ['Chain', 'Solana · Metadata standard']],
  Tech: [['Audio', 'Adaptive ANC · Spatial'], ['Battery', '36 hrs + wireless charge'], ['Chip', 'Aura A1 audio processor'], ['Chain', 'Ethereum · ERC-1155']],
  Accessories: [['Material', 'Ballistic / premium finish'], ['Authenticity', 'Serialised on-chain token'], ['Water', 'IPX4 splash resistant'], ['Chain', 'Ethereum · ERC-721']],
}
function hash(s: string) { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 997; return h }

export default function ProductPage({ id, onAdd, onQuick, wishes, onWish, onBuyNow }: {
  id: string; onAdd: (p: Product, qty: number, variant: string) => void; onQuick: (p: Product) => void
  wishes: Set<string>; onWish: (id: string) => void; onBuyNow: (p: Product) => void
}) {
  const p = byId(id)
  const [view, setView] = useState(0)
  const [size, setSize] = useState(SIZES[p?.category ?? 'Tech'][2] ?? 'One Size')
  const [qty, setQty] = useState(1)
  const [tab, setTab] = useState<'details' | 'provenance' | 'reviews'>('details')
  const [copied, setCopied] = useState(false)
  const [zoom, setZoom] = useState(false)
  const rating = useMemo(() => p ? 4.5 + (hash(p.id) % 6) / 10 : 5, [p])
  const reviews = useMemo(() => p ? [
    { user: 'nova.eth', stars: 5, text: 'Scanned the NFC chip the second it arrived — provenance checked out instantly. Quality is insane.', when: '2 days ago' },
    { user: '0x7f…a21c', stars: 5, text: 'Resold my first pair at a markup and got the royalty in my wallet within minutes. This is how commerce should work.', when: '1 week ago' },
    { user: 'ghostmint', stars: 4, text: 'Ships fast, packaging feels like unboxing a grail. Only wish the drop had lasted longer.', when: '2 weeks ago' },
  ] : [], [p])
  if (!p) return (
    <div className="mx-auto max-w-3xl px-5 py-32 text-center">
      <p className="font-display text-4xl font-bold">Drop not found</p>
      <p className="mt-3 text-white/55">This product may have sold out or the link is stale.</p>
      <button onClick={() => navigate('#/shop')} className="mt-8 rounded-full bg-[#c8f542] px-7 py-3.5 font-bold text-black">Browse all drops</button>
    </div>
  )
  const pct = Math.round((p.sold / (p.sold + p.stock)) * 100)
  const circumference = 2 * Math.PI * 52
  const share = async () => {
    try { await navigator.clipboard.writeText(location.href); setCopied(true); setTimeout(() => setCopied(false), 2000) } catch { setCopied(true) }
  }
  return (
    <div className="mx-auto max-w-7xl px-5 pt-28 lg:px-8 lg:pt-32">
      <nav className="flex flex-wrap items-center gap-1.5 text-sm text-white/50">
        <a href="#/" className="hover:text-[#c8f542]">Home</a><ChevronRight className="size-4" />
        <a href={`#/shop?cat=${p.category}`} className="hover:text-[#c8f542]">{p.category}</a><ChevronRight className="size-4" />
        <span className="text-white">{p.name}</span>
      </nav>

      <div className="mt-8 grid gap-10 lg:grid-cols-2">
        <div>
          <div className={`relative aspect-square cursor-zoom-in overflow-hidden rounded-[2rem] glass ${zoom ? 'cursor-zoom-out' : ''}`} onClick={() => setZoom(!zoom)}>
            <img src={p.image} alt={p.name} className={`size-full object-cover transition duration-700 ${VIEWS[view].cls} ${zoom ? 'scale-[1.9]' : ''}`} />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
            <span className={`absolute left-5 top-5 rounded-full bg-gradient-to-r ${p.gradient} px-3 py-1 font-mono text-xs font-bold text-black`}>{p.badge ?? 'VERIFIED'}</span>
            <span className="glass absolute bottom-5 left-5 rounded-full px-3 py-1 font-mono text-xs">{p.stock} of {p.sold + p.stock} remaining</span>
          </div>
          <div className="mt-4 grid grid-cols-4 gap-3">
            {VIEWS.map((v, i) => (
              <button key={v.label} onClick={() => setView(i)} className={`overflow-hidden rounded-2xl border-2 transition ${i === view ? 'border-[#c8f542]' : 'border-transparent opacity-60 hover:opacity-100'}`}>
                <img src={p.image} alt={v.label} className={`aspect-square size-full object-cover ${v.cls}`} />
                <span className="block bg-black/60 py-1 text-center font-mono text-[10px] tracking-widest">{v.label.toUpperCase()}</span>
              </button>
            ))}
          </div>
          <div className="mt-4 grid grid-cols-3 gap-3 text-center">
            {[['Truck', 'Free shipping'], ['RotateCcw', '30-day returns'], ['ShieldCheck', 'Guaranteed authentic']].map(([icon, label]) => {
              const Icon = icon === 'Truck' ? Truck : icon === 'RotateCcw' ? RotateCcw : ShieldCheck
              return <div key={label as string} className="glass rounded-2xl px-3 py-4"><Icon className="mx-auto size-5 text-[#c8f542]" /><p className="mt-2 text-xs font-medium">{label as string}</p></div>
            })}
          </div>
        </div>

        <div>
          <p className="font-mono text-xs tracking-[0.3em] text-cyan-300">{p.brand} · {p.category.toUpperCase()}</p>
          <h1 className="mt-3 font-display text-5xl font-bold leading-[0.95] sm:text-6xl">{p.name}</h1>
          <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
            <span className="flex items-center gap-1 font-semibold">{rating.toFixed(1)} <Star className="size-4 fill-[#c8f542] text-[#c8f542]" /></span>
            <span className="text-white/40">({p.sold + 84} reviews)</span>
            <span className="flex items-center gap-1 text-[#c8f542]"><BadgeCheck className="size-4" /> NFT-backed</span>
          </div>
          <div className="mt-6 flex items-end gap-3">
            <p className="font-display text-5xl font-bold text-[#c8f542]">{p.eth} ETH</p>
            <p className="pb-1 text-lg text-white/50">{fmt(p.price)}</p>
            <span className="mb-1 rounded-full bg-white/10 px-2 py-1 font-mono text-xs">≈ ${(p.eth * 2840).toLocaleString()} USD</span>
          </div>
          <p className="mt-5 leading-relaxed text-white/65">{p.desc} Minted as a unique token at purchase — trade, gift or hold it forever.</p>

          <div className="mt-6 flex items-center gap-5">
            <div className="relative size-[120px] shrink-0">
              <svg viewBox="0 0 120 120" className="-rotate-90">
                <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(255,255,255,.1)" strokeWidth="9" />
                <circle cx="60" cy="60" r="52" fill="none" stroke="#c8f542" strokeWidth="9" strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={circumference * (1 - p.rarity / 100)} />
              </svg>
              <div className="absolute inset-0 grid place-items-center text-center"><div><p className="font-display text-2xl font-bold">{p.rarity}</p><p className="font-mono text-[9px] tracking-widest text-white/45">RARITY</p></div></div>
            </div>
            <div className="flex-1">
              <p className="font-semibold">{p.stock} left in this drop</p>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10"><div className={`h-full rounded-full bg-gradient-to-r ${p.gradient}`} style={{ width: `${pct}%` }} /></div>
              <p className="mt-2 text-sm text-white/50">{p.sold} collectors already own one</p>
            </div>
          </div>

          <p className="mt-8 font-display font-bold">Select {p.category === 'Sneakers' ? 'size' : 'variant'}: <span className="text-[#c8f542]">{size}</span></p>
          <div className="mt-3 flex flex-wrap gap-2">
            {SIZES[p.category].map(s => <button key={s} onClick={() => setSize(s)} className={`rounded-full px-4 py-2.5 text-sm font-semibold transition hover:scale-105 ${size === s ? 'bg-[#c8f542] text-black' : 'glass text-white/70'}`}>{s}</button>)}
          </div>

          <div className="mt-8 flex gap-3">
            <div className="flex items-center rounded-full glass">
              <button onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Decrease quantity" className="grid size-12 place-items-center"><Minus className="size-4" /></button>
              <span className="w-8 text-center font-mono font-bold">{qty}</span>
              <button onClick={() => setQty(Math.min(p.stock, qty + 1))} aria-label="Increase quantity" className="grid size-12 place-items-center"><Plus className="size-4" /></button>
            </div>
            <button onClick={() => onAdd(p, qty, size)} className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#c8f542] font-display font-bold text-black shadow-[0_0_32px_rgba(200,245,66,.3)] transition hover:scale-[1.02]"><ShoppingBag className="size-5" /> Add to cart — {(p.eth * qty).toFixed(2)} ETH</button>
          </div>
          <div className="mt-3 flex gap-3">
            <button onClick={() => onBuyNow(p)} className="flex flex-1 items-center justify-center gap-2 rounded-full bg-white py-4 font-display font-bold text-black transition hover:scale-[1.02]"><Zap className="size-5" /> Buy now</button>
            <button onClick={() => onWish(p.id)} aria-label="Wishlist" className={`grid size-14 place-items-center rounded-full transition hover:scale-110 ${wishes.has(p.id) ? 'bg-[#c8f542] text-black' : 'glass'}`}><Heart className={`size-5 ${wishes.has(p.id) ? 'fill-current' : ''}`} /></button>
            <button onClick={share} aria-label="Share" className="glass grid size-14 place-items-center rounded-full transition hover:scale-110">{copied ? <Check className="size-5 text-[#c8f542]" /> : <Share2 className="size-5" />}</button>
          </div>
          <p className="mt-4 flex items-center gap-2 text-sm text-white/50"><ShieldCheck className="size-4 text-[#c8f542]" /> Instant on-chain mint · 10% resale royalty protected · Escrow-secured</p>
        </div>
      </div>

      <div className="mt-16">
        <div className="flex gap-2 border-b border-white/10">
          {(['details', 'provenance', 'reviews'] as const).map(t => <button key={t} onClick={() => setTab(t)} className={`border-b-2 px-5 py-3 font-display font-bold capitalize transition ${tab === t ? 'border-[#c8f542] text-white' : 'border-transparent text-white/45 hover:text-white'}`}>{t}</button>)}
        </div>
        <div className="py-8">
          {tab === 'details' && (
            <div className="grid gap-4 sm:grid-cols-2">
              {SPECS[p.category].map(([k, v]) => <div key={k} className="flex justify-between gap-4 rounded-2xl glass px-5 py-4"><span className="text-white/50">{k}</span><span className="text-right font-medium">{v}</span></div>)}
            </div>
          )}
          {tab === 'provenance' && (
            <ol className="space-y-4">
              {[['Minted', `Token #${1000 + hash(p.id) * 37} · Ethereum mainnet · Block #21,4${hash(p.id) % 10}8,93${hash(p.id) % 10}`], ['Verified', 'NFC chip + serial number matched at the factory'], ['Shipped', 'Carbon-neutral courier · tracked door-to-door'], ['Owned by you', 'Transferable anytime. Every resale pays you 10% royalty.']].map(([t, d], i) => (
                <li key={t} className="flex gap-4 rounded-2xl glass p-5"><span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#c8f542] font-display font-bold text-black">{i + 1}</span><div><p className="font-display font-bold">{t}</p><p className="mt-1 text-sm text-white/60">{d}</p></div></li>
              ))}
            </ol>
          )}
          {tab === 'reviews' && (
            <div className="grid gap-4 md:grid-cols-3">
              {reviews.map(r => (
                <div key={r.user} className="rounded-2xl glass p-5">
                  <div className="flex items-center justify-between"><span className="font-mono text-sm">{r.user}</span><span className="text-xs text-white/40">{r.when}</span></div>
                  <div className="mt-3 flex gap-0.5">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className={`size-4 ${i < r.stars ? 'fill-[#c8f542] text-[#c8f542]' : 'text-white/25'}`} />)}</div>
                  <p className="mt-3 text-sm leading-relaxed text-white/65">{r.text}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <section className="pb-24">
        <h2 className="font-display text-3xl font-bold">You may also <span className="text-gradient">flex</span></h2>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {related(p).map(r => <ProductCard key={r.id} p={r} onAdd={(x) => onAdd(x, 1, 'Standard')} onQuick={onQuick} wished={wishes.has(r.id)} onWish={onWish} />)}
        </div>
      </section>
    </div>
  )
}
