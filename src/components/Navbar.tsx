import { useEffect, useState } from 'react'
import { Heart, Hexagon, Menu, Package, Search, ShoppingBag, Wallet, X } from 'lucide-react'
import { navigate } from '../lib/router'

export default function Navbar({ cartCount, wishCount, onWallet, wallet, balance }: {
  cartCount: number; wishCount: number; onWallet: () => void; wallet: string | null; balance?: string | null
}) {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const f = () => setScrolled(window.scrollY > 24)
    f(); window.addEventListener('scroll', f, { passive: true }); return () => window.removeEventListener('scroll', f)
  }, [])
  const links: [string, string][] = [['Home', '#/'], ['Shop', '#/shop'], ['Wishlist', '#/wishlist'], ['My Orders', '#/orders']]
  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${scrolled ? 'glass-strong py-3' : 'py-5'}`}>
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 lg:px-8">
        <a href="#/" className="group flex items-center gap-2.5">
          <span className="grid size-10 place-items-center rounded-xl ring-conic p-[2px] transition-transform duration-500 group-hover:rotate-180">
            <span className="grid size-full place-items-center rounded-[10px] bg-[#050208]"><Hexagon className="size-5 text-[#c8f542]" strokeWidth={2.4} /></span>
          </span>
          <span className="font-display text-2xl font-bold tracking-[0.18em]">ORBIT<span className="text-[#c8f542]">.</span></span>
          <span className="mt-1 hidden rounded-full border border-white/15 px-2 py-0.5 font-mono text-[10px] tracking-widest text-white/60 sm:block">V2.0 · MAINNET</span>
        </a>
        <nav className="hidden items-center gap-8 lg:flex">
          {links.map(([label, href]) => <a key={href} href={href} className="text-sm font-medium text-white/70 transition hover:text-white hover:[text-shadow:0_0_18px_#22d3ee]">{label}</a>)}
        </nav>
        <div className="flex items-center gap-2 sm:gap-3">
          <button onClick={() => navigate('#/shop')} className="hidden size-10 place-items-center rounded-full glass transition hover:scale-110 sm:grid" aria-label="Search"><Search className="size-4" /></button>
          <button onClick={() => navigate('#/wishlist')} className="relative hidden size-10 place-items-center rounded-full glass transition hover:scale-110 sm:grid" aria-label="Wishlist">
            <Heart className="size-4" />
            {wishCount > 0 && <span className="absolute -right-1 -top-1 grid size-5 place-items-center rounded-full bg-fuchsia-500 font-mono text-[11px] font-bold">{wishCount}</span>}
          </button>
          <button onClick={() => navigate('#/orders')} className="hidden size-10 place-items-center rounded-full glass transition hover:scale-110 lg:grid" aria-label="Orders"><Package className="size-4" /></button>
          <button onClick={() => navigate('#/cart')} className="relative grid size-10 place-items-center rounded-full glass transition hover:scale-110" aria-label="Open cart">
            <ShoppingBag className="size-4" />
            {cartCount > 0 && <span className="absolute -right-1 -top-1 grid size-5 place-items-center rounded-full bg-[#c8f542] font-mono text-[11px] font-bold text-black animate-pulse-ring">{cartCount}</span>}
          </button>
          <button onClick={onWallet} className={`hidden items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition hover:scale-[1.04] sm:flex ${wallet ? 'bg-white text-black' : 'bg-[#c8f542] text-black'}`}>
            <Wallet className="size-4" /> {wallet ? `${wallet.slice(0, 6)}…${wallet.slice(-4)}${balance ? ` · ${Number(balance).toFixed(3)} ETH` : ''}` : 'Connect Wallet'}
          </button>
          <button onClick={() => setOpen(!open)} className="grid size-10 place-items-center rounded-full glass lg:hidden" aria-label="Menu">{open ? <X className="size-5" /> : <Menu className="size-5" />}</button>
        </div>
      </div>
      {open && (
        <nav className="mx-5 mt-4 flex flex-col gap-1 rounded-2xl glass-strong p-3 lg:hidden">
          {links.map(([label, href]) => <a key={href} href={href} onClick={() => setOpen(false)} className="rounded-xl px-4 py-3 font-display text-lg font-semibold hover:bg-white/10">{label}</a>)}
          <a href="#/cart" onClick={() => setOpen(false)} className="rounded-xl px-4 py-3 font-display text-lg font-semibold hover:bg-white/10">Cart ({cartCount})</a>
          <button onClick={() => { setOpen(false); onWallet() }} className="mt-2 rounded-xl bg-[#c8f542] px-4 py-3 font-semibold text-black">Connect Wallet</button>
        </nav>
      )}
    </header>
  )
}
