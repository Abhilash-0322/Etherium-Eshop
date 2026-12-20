import { useEffect, useState } from 'react'
import { Check, Copy, Loader2, LogOut, Minus, PenLine, Plus, ShieldCheck, ShoppingBag, Trash2, Wallet, X } from 'lucide-react'
import { fmt, type Product } from '../data/products'
import { navigate } from '../lib/router'
import { merchantConfigured, NETWORKS, type WalletNetwork } from '../lib/wallet'
import type { WalletState } from '../hooks/useWallet'

export function CartDrawer({ open, items, onClose, onQty, onRemove, onCheckout }: {
  open: boolean; items: { product: Product; qty: number }[]
  onClose: () => void; onQty: (id: string, delta: number) => void; onRemove: (id: string) => void; onCheckout: () => void
}) {
  useEffect(() => { document.body.style.overflow = open ? 'hidden' : '' }, [open])
  const sub = items.reduce((s, i) => s + i.product.price * i.qty, 0)
  const eth = items.reduce((s, i) => s + i.product.eth * i.qty, 0)
  if (!open) return null
  return (
    <div className="fixed inset-0 z-[80]">
      <button aria-label="Close cart" onClick={onClose} className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
      <aside className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col border-l border-white/10 bg-[#0b0512] p-6 shadow-2xl">
        <div className="flex items-center justify-between"><h3 className="flex items-center gap-2 font-display text-xl font-bold"><ShoppingBag className="size-5" /> Your Cart <span className="font-mono text-sm text-white/50">({items.reduce((s,i)=>s+i.qty,0)})</span></h3><button onClick={onClose} className="grid size-9 place-items-center rounded-full glass" aria-label="Close"><X className="size-4" /></button></div>
        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center text-white/50"><ShoppingBag className="size-12" /><p>Your cart is empty.<br />The drop won't wait.</p><button onClick={onClose} className="mt-2 rounded-full bg-[#c8f542] px-6 py-3 font-bold text-black">Browse drops</button></div>
        ) : (<>
          <ul className="mt-6 flex-1 space-y-4 overflow-y-auto pr-1">
            {items.map(({ product, qty }) => (
              <li key={product.id} className="flex gap-4 rounded-2xl glass p-3">
                <img src={product.image} alt={product.name} onClick={() => { onClose(); navigate(`#/product/${product.id}`) }} className="size-20 shrink-0 cursor-pointer rounded-xl object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display font-bold">{product.name}</p>
                  <p className="font-mono text-xs text-[#c8f542]">{product.eth} ETH · {fmt(product.price)}</p>
                  <div className="mt-2 flex items-center gap-3">
                    <button onClick={() => onQty(product.id, -1)} aria-label="Decrease" className="grid size-7 place-items-center rounded-full bg-white/10"><Minus className="size-3.5" /></button>
                    <span className="font-mono">{qty}</span>
                    <button onClick={() => onQty(product.id, 1)} aria-label="Increase" className="grid size-7 place-items-center rounded-full bg-white/10"><Plus className="size-3.5" /></button>
                  </div>
                </div>
                <button onClick={() => onRemove(product.id)} aria-label="Remove" className="self-start text-white/40 transition hover:text-red-400"><Trash2 className="size-4" /></button>
              </li>
            ))}
          </ul>
          <div className="mt-6 space-y-2 border-t border-white/10 pt-5 text-sm">
            <div className="flex justify-between text-white/60"><span>Subtotal</span><span className="font-mono text-white">{fmt(sub)}</span></div>
            <div className="flex justify-between text-white/60"><span>Shipping</span><span className="text-[#c8f542]">Free (crypto checkout)</span></div>
            <div className="flex justify-between font-display text-xl font-bold"><span>Total</span><span>{eth.toFixed(2)} ETH · {fmt(sub)}</span></div>
            <button onClick={() => { onClose(); navigate('#/cart') }} className="w-full rounded-full border border-white/20 py-3 font-semibold transition hover:border-[#c8f542]">View full cart</button>
            <button onClick={onCheckout} className="w-full rounded-full bg-[#c8f542] py-4 font-display font-bold text-black transition hover:scale-[1.02]">Checkout →</button>
            <p className="flex items-center justify-center gap-2 pt-1 text-xs text-white/45"><ShieldCheck className="size-4" /> Secure checkout · Instant on-chain mint</p>
          </div>
        </>)}
      </aside>
    </div>
  )
}

export function QuickView({ product, onClose, onAdd }: { product: Product | null; onClose: () => void; onAdd: (p: Product) => void }) {
  if (!product) return null
  return (
    <div className="fixed inset-0 z-[80] grid place-items-center p-4">
      <button aria-label="Close" onClick={onClose} className="absolute inset-0 bg-black/75 backdrop-blur-sm" />
      <div className="relative grid w-full max-w-3xl overflow-hidden rounded-[2rem] glass-strong shadow-2xl md:grid-cols-2">
        <div className="relative min-h-64"><img src={product.image} alt={product.name} className="absolute inset-0 size-full object-cover" /><span className="absolute left-4 top-4 rounded-full bg-[#c8f542] px-3 py-1 font-mono text-xs font-bold text-black">Rarity {product.rarity}/100</span></div>
        <div className="p-7">
          <button onClick={onClose} aria-label="Close" className="absolute right-4 top-4 grid size-9 place-items-center rounded-full glass"><X className="size-4" /></button>
          <p className="font-mono text-xs tracking-[0.25em] text-cyan-300">{product.brand}</p>
          <h3 className="mt-2 font-display text-3xl font-bold leading-tight">{product.name}</h3>
          <p className="mt-4 leading-relaxed text-white/65">{product.desc}</p>
          <div className="mt-6 flex items-end gap-3"><p className="font-display text-3xl font-bold text-[#c8f542]">{product.eth} ETH</p><p className="text-white/50">{fmt(product.price)}</p></div>
          <p className="mt-2 text-sm text-white/50">Only {product.stock} left · {product.sold} already sold</p>
          <button onClick={() => { onAdd(product); onClose() }} className="mt-6 w-full rounded-full bg-[#c8f542] py-4 font-display font-bold text-black transition hover:scale-[1.02]">Add to Cart — {product.eth} ETH</button>
          <p className="mt-4 text-center text-xs text-white/45">Minted instantly on checkout · Resale royalty protected</p>
        </div>
      </div>
    </div>
  )
}

export function WalletModal({ open, onClose, wallet }: { open: boolean; onClose: () => void; wallet: WalletState }) {
  const [busy, setBusy] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [signing, setSigning] = useState(false)
  if (!open) return null
  const w = wallet
  const copy = async () => { if (!w.account) return; try { await navigator.clipboard.writeText(w.account) } catch { /* clipboard unavailable */ } setCopied(true); setTimeout(() => setCopied(false), 2000) }
  const doConnect = async (uuid?: string) => {
    const detail = uuid ? w.providers.find(p => p.uuid === uuid) : undefined
    setBusy(uuid ?? 'default')
    try { await w.connect(detail) } finally { setBusy(null) }
  }
  const doSwitch = async (n: WalletNetwork) => { setBusy(n.hex); try { await w.switchTo(n) } finally { setBusy(null) } }
  const doSign = async () => {
    setSigning(true)
    try { await w.signIn() } catch { /* error is surfaced via toast-free inline state below */ } finally { setSigning(false) }
  }
  return (
    <div className="fixed inset-0 z-[80] grid place-items-center p-4">
      <button aria-label="Close" onClick={onClose} className="absolute inset-0 bg-black/75 backdrop-blur-sm" />
      <div className="relative max-h-[90vh] w-full max-w-md overflow-y-auto rounded-[1.75rem] glass-strong p-7 shadow-2xl">
        <button onClick={onClose} aria-label="Close" className="absolute right-4 top-4 grid size-9 place-items-center rounded-full glass"><X className="size-4" /></button>
        <h3 className="flex items-center gap-2 font-display text-xl font-bold"><Wallet className="size-5 text-[#c8f542]" /> {w.account ? 'Wallet connected' : 'Connect Ethereum wallet'}</h3>
        <p className="mt-2 text-sm text-white/55">Real EIP-1193 connection — no fake addresses. Payments are on-chain ETH transfers.</p>

        {w.error && <p className="mt-4 rounded-2xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">{w.error}</p>}

        {w.account ? (
          <div className="mt-6 space-y-4">
            <div className="rounded-2xl bg-[#c8f542]/10 p-5">
              <p className="font-mono text-xs tracking-widest text-white/50">CONNECTED · {w.selected?.name.toUpperCase() ?? 'INJECTED WALLET'}</p>
              <p className="mt-2 break-all font-mono text-sm">{w.ens ?? w.account}</p>
              {w.ens && <p className="mt-1 break-all font-mono text-xs text-white/50">{w.account}</p>}
              <div className="mt-4 flex flex-wrap gap-2">
                <button onClick={copy} className="flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-semibold text-black">{copied ? <Check className="size-4" /> : <Copy className="size-4" />} {copied ? 'Copied' : 'Copy address'}</button>
                <button onClick={doSign} disabled={signing} className="flex items-center gap-1.5 rounded-full border border-white/20 px-4 py-2 text-sm font-semibold disabled:opacity-60">{signing ? <Loader2 className="size-4 animate-spin" /> : <PenLine className="size-4" />} {w.signature ? 'Re-sign ownership' : 'Sign ownership'}</button>
                <button onClick={() => { void w.disconnect(); onClose() }} className="flex items-center gap-1.5 rounded-full border border-red-400/40 px-4 py-2 text-sm font-semibold text-red-200"><LogOut className="size-4" /> Disconnect</button>
              </div>
              {w.signature && <p className="mt-3 break-all font-mono text-[11px] leading-relaxed text-[#c8f542]">✓ Signed: {w.signature.slice(0, 42)}…{w.signature.slice(-10)}</p>}
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-2xl glass p-4"><p className="text-white/50">Balance</p><p className="mt-1 font-display text-xl font-bold text-[#c8f542]">{w.balanceEth ? `${Number(w.balanceEth).toFixed(4)} ETH` : '—'}</p><p className="mt-1 font-mono text-xs text-white/45">{w.balanceEth ? `≈ $${(Number(w.balanceEth) * 2840).toLocaleString(undefined, { maximumFractionDigits: 0 })}` : 'refreshing…'}</p></div>
              <div className="rounded-2xl glass p-4"><p className="text-white/50">Network</p><p className="mt-1 font-display text-xl font-bold">{w.network?.short ?? `Chain ${w.chainId}`}</p><p className="mt-1 font-mono text-xs text-white/45">{w.network?.testnet ? 'Testnet — faucet ETH only' : 'Mainnet — real funds'}</p></div>
            </div>
            <div>
              <p className="mb-2 text-sm font-medium text-white/65">Switch network</p>
              <div className="grid grid-cols-2 gap-2">
                {NETWORKS.map(n => (
                  <button key={n.id} onClick={() => void doSwitch(n)} disabled={busy === n.hex || w.chainId === n.id} className={`flex items-center justify-center gap-2 rounded-full py-3 text-sm font-semibold transition disabled:opacity-50 ${w.chainId === n.id ? 'bg-[#c8f542] text-black' : 'glass'}`}>
                    {busy === n.hex && <Loader2 className="size-4 animate-spin" />} {n.short} {w.chainId === n.id && '✓'}
                  </button>
                ))}
              </div>
            </div>
            <p className="text-center font-mono text-xs text-white/40">Payments: {merchantConfigured ? '✓ merchant address configured' : '⚠ VITE_MERCHANT_ADDRESS not set — on-chain checkout disabled'}</p>
          </div>
        ) : (
          <div className="mt-6 space-y-3">
            {w.providers.length === 0 ? (
              <div className="rounded-2xl glass p-5 text-center">
                <p className="font-display font-bold">No Ethereum wallet detected</p>
                <p className="mt-2 text-sm leading-relaxed text-white/55">Install a browser wallet, then refresh. ORBIT uses the standard injected provider (EIP-1193 / EIP-6963).</p>
                <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-center">
                  <a href="https://metamask.io/download/" target="_blank" rel="noreferrer" className="rounded-full bg-[#c8f542] px-5 py-3 font-bold text-black">Get MetaMask</a>
                  <a href="https://www.coinbase.com/wallet/downloads" target="_blank" rel="noreferrer" className="rounded-full border border-white/20 px-5 py-3 font-semibold">Coinbase Wallet</a>
                </div>
              </div>
            ) : w.providers.map(d => (
              <button key={d.uuid} onClick={() => void doConnect(d.uuid)} disabled={busy !== null} className="flex w-full items-center gap-4 rounded-2xl glass px-4 py-3.5 font-semibold transition hover:scale-[1.02] hover:border-[#c8f542]/60 disabled:opacity-70">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-violet-500 to-cyan-400 text-xl">{d.icon || '⬡'}</span>
                <span className="text-left"><span className="block">{d.name}</span><span className="block text-xs font-normal text-white/45">Ethereum · EIP-1193</span></span>
                {busy === d.uuid ? <Loader2 className="ml-auto size-5 animate-spin text-[#c8f542]" /> : <Check className="ml-auto size-4 text-white/30" />}
              </button>
            ))}
            <p className="pt-2 text-center text-xs text-white/40">Detected via EIP-6963 · MetaMask, Coinbase, Brave, Rabby &amp; more</p>
          </div>
        )}
      </div>
    </div>
  )
}

export function Toast({ msg }: { msg: string | null }) {
  if (!msg) return null
  return <div className="fixed bottom-6 left-1/2 z-[100] -translate-x-1/2 rounded-full bg-[#c8f542] px-6 py-3 font-semibold text-black shadow-[0_10px_40px_rgba(200,245,66,.45)]">{msg}</div>
}
