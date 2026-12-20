import { useEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import Shop from './components/Shop'
import { Marquee, Drop, Why, Showcase, Board, CTA, Footer } from './components/Sections'
import { CartDrawer, QuickView, Toast, WalletModal } from './components/Overlays'
import ProductPage from './pages/ProductPage'
import CartPage from './pages/CartPage'
import CheckoutPage from './pages/CheckoutPage'
import WishlistPage from './pages/WishlistPage'
import OrdersPage from './pages/OrdersPage'
import { PRODUCTS, type Category, type Product } from './data/products'
import { useHashRoute, navigate } from './lib/router'
import { cartLines, load, save, type Order } from './lib/store'
import { useWallet } from './hooks/useWallet'

gsap.registerPlugin(ScrollTrigger)
const byIdMap = new Map(PRODUCTS.map(p => [p.id, p]))

export default function App() {
  const route = useHashRoute()
  const [cart, setCart] = useState<Record<string, number>>(() => load('orbit-cart', {}))
  const [wishes, setWishes] = useState<Set<string>>(() => new Set(load<string[]>('orbit-wishlist', [])))
  const [orders, setOrders] = useState<Order[]>(() => load<Order[]>('orbit-orders', []))
  const [promo, setPromo] = useState<string | null>(null)
  const [cartOpen, setCartOpen] = useState(false)
  const [quick, setQuick] = useState<Product | null>(null)
  const wallet = useWallet()
  const [walletOpen, setWalletOpen] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const glowRef = useRef<HTMLDivElement>(null)
  const toastTimer = useRef<number | undefined>(undefined)

  useEffect(() => save('orbit-cart', cart), [cart])
  useEffect(() => save('orbit-wishlist', [...wishes]), [wishes])
  useEffect(() => save('orbit-orders', orders), [orders])

  // Re-run scroll reveals whenever the page/route changes.
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.reveal').forEach(el => {
        gsap.fromTo(el, { opacity: 0, y: 44 }, { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%' } })
      })
    })
    return () => ctx.revert()
  }, [route])

  useEffect(() => {
    let raf = 0
    const move = (e: MouseEvent) => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { if (glowRef.current) glowRef.current.style.transform = `translate(${e.clientX - 250}px, ${e.clientY - 250}px)` }) }
    window.addEventListener('mousemove', move, { passive: true })
    return () => { window.removeEventListener('mousemove', move); cancelAnimationFrame(raf) }
  }, [])

  const showToast = (msg: string) => { window.clearTimeout(toastTimer.current); setToast(msg); toastTimer.current = window.setTimeout(() => setToast(null), 2600) }
  const addToCart = (p: Product, qty = 1) => {
    setCart(prev => ({ ...prev, [p.id]: Math.min((prev[p.id] ?? 0) + qty, p.stock) }))
    showToast(`${p.name} added to cart · ${p.eth} ETH`)
  }
  const setQty = (id: string, delta: number) => setCart(prev => {
    const next = { ...prev, [id]: (prev[id] ?? 0) + delta }
    if (next[id] <= 0) delete next[id]
    return next
  })
  const setLineQty = (id: string, qty: number) => setCart(prev => ({ ...prev, [id]: qty }))
  const remove = (id: string) => setCart(prev => { const n = { ...prev }; delete n[id]; return n })
  const toggleWish = (id: string) => setWishes(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n })
  const lines = useMemo(() => cartLines(cart, byIdMap), [cart])
  const cartCount = Object.values(cart).reduce((s, n) => s + n, 0)

  const placeOrder = (draft: Omit<Order, 'id' | 'tx' | 'date' | 'status'> & { txHash?: string }): Order => {
    const { txHash, ...rest } = draft
    const order: Order = {
      ...rest,
      id: 'ORB-' + Math.random().toString(36).slice(2, 8).toUpperCase(),
      tx: txHash ?? '0x' + Array.from({ length: 64 }, () => '0123456789abcdef'[Math.floor(Math.random() * 16)]).join(''),
      date: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
      status: txHash ? 'Paid on-chain · Minted' : Math.random() > 0.4 ? 'Minted · Shipped' : 'Minted · Processing',
    }
    setOrders(prev => [order, ...prev])
    setCart({})
    setPromo(null)
    return order
  }

  const shopProps = { onAdd: addToCart, onQuick: setQuick, wishes, onWish: toggleWish }

  return (
    <div className="noise relative min-h-screen bg-[#050208] font-body antialiased">
      <div ref={glowRef} className="pointer-events-none fixed left-0 top-0 z-0 size-[500px] rounded-full bg-violet-600/10 blur-[100px]" />
      <Navbar cartCount={cartCount} wishCount={wishes.size} onWallet={() => setWalletOpen(true)} wallet={wallet.account} balance={wallet.balanceEth} />
      <main className="relative z-10">
        {route.name === 'home' && (<>
          <Hero onShop={() => navigate('#/shop')} />
          <Marquee />
          <Drop />
          <Shop {...shopProps} limit={6} anchor="shop" />
          <Why />
          <Showcase />
          <Board />
          <CTA />
        </>)}
        {route.name === 'shop' && (
          <div className="pt-20">
            <div className="mx-auto max-w-7xl px-5 pt-8 lg:px-8">
              <p className="font-mono text-xs tracking-[0.3em] text-[#c8f542]">// ALL DROPS · {PRODUCTS.length} LIVE</p>
              <h1 className="mt-3 font-display text-5xl font-bold sm:text-6xl">The <span className="text-gradient">marketplace</span></h1>
              <p className="mt-3 max-w-xl text-white/55">Every drop is NFC-verified and minted on purchase. Filter, sort, and claim before the supply runs out.</p>
            </div>
            <Shop key={route.category + "|" + (route.q ?? "")} {...shopProps} initialCategory={(route.category as Category) || 'All'} initialQuery={route.q ?? ''} />
          </div>
        )}
        {route.name === 'product' && <ProductPage id={route.id} onAdd={addToCart} onQuick={setQuick} wishes={wishes} onWish={toggleWish} onBuyNow={(p) => { addToCart(p, 1); navigate('#/checkout') }} />}
        {route.name === 'cart' && <CartPage lines={lines} setQty={setQty} remove={remove} setLineQty={setLineQty} promo={promo} setPromo={setPromo} onWish={toggleWish} wishes={wishes} onAdd={addToCart} />}
        {route.name === 'checkout' && <CheckoutPage lines={lines} promo={promo} wallet={wallet} onOpenWallet={() => setWalletOpen(true)} onPlaceOrder={placeOrder} />}
        {route.name === 'wishlist' && <WishlistPage wishes={wishes} onWish={toggleWish} onAdd={addToCart} />}
        {route.name === 'orders' && <OrdersPage orders={orders} onAdd={addToCart} />}
      </main>
      <div className="relative z-10"><Footer /></div>
      <CartDrawer open={cartOpen} items={lines.map(l => ({ product: l.product, qty: l.qty }))} onClose={() => setCartOpen(false)} onQty={setQty} onRemove={remove} onCheckout={() => { setCartOpen(false); navigate('#/checkout') }} />
      <QuickView product={quick} onClose={() => setQuick(null)} onAdd={addToCart} />
      <WalletModal open={walletOpen} onClose={() => setWalletOpen(false)} wallet={wallet} />
      <Toast msg={toast} />
    </div>
  )
}
