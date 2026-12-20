import { useState } from 'react'
import { ArrowLeft, ArrowRight, Check, CreditCard, Loader2, Lock, PartyPopper, Wallet } from 'lucide-react'
import { fmt } from '../data/products'
import { totals, type CartLine, type Order } from '../lib/store'
import { navigate } from '../lib/router'
import type { WalletState } from '../hooks/useWallet'
import { friendlyError, merchantConfigured, NETWORKS, type WalletNetwork } from '../lib/wallet'

const inputCls = 'w-full rounded-2xl border border-white/12 bg-white/5 px-4 py-3.5 outline-none transition placeholder:text-white/35 focus:border-[#c8f542] focus:bg-white/[0.07]'
const labelCls = 'mb-2 block text-sm font-medium text-white/65'

export default function CheckoutPage({ lines, promo, wallet, onOpenWallet, onPlaceOrder }: {
  lines: CartLine[]; promo: string | null; wallet: WalletState; onOpenWallet: () => void
  onPlaceOrder: (order: Omit<Order, 'id' | 'tx' | 'date' | 'status'> & { txHash?: string }) => Order
}) {
  const [step, setStep] = useState(1)
  const [method, setMethod] = useState<'crypto' | 'card'>('crypto')
  const [processing, setProcessing] = useState(false)
  const [placed, setPlaced] = useState<Order | null>(null)
  const [payStatus, setPayStatus] = useState<string | null>(null)
  const [payError, setPayError] = useState<string | null>(null)
  const [form, setForm] = useState({ name: '', email: '', address: '', city: '', zip: '', country: 'United States', card: '', expiry: '', cvc: '' })
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm(f => ({ ...f, [k]: e.target.value }))
  const t = totals(lines, promo, false)
  if (lines.length === 0 && !placed) return (
    <div className="mx-auto max-w-2xl px-5 pb-24 pt-36 text-center">
      <h1 className="font-display text-4xl font-bold">Your cart is empty</h1>
      <p className="mt-3 text-white/55">Add something first — checkout needs a drop.</p>
      <button onClick={() => navigate('#/shop')} className="mt-8 rounded-full bg-[#c8f542] px-8 py-4 font-display font-bold text-black">Shop drops</button>
    </div>
  )
  if (placed) return (
    <div className="mx-auto max-w-2xl px-5 pb-24 pt-32 text-center">
      <div className="mx-auto grid size-20 place-items-center rounded-full bg-[#c8f542] text-black shadow-[0_0_60px_rgba(200,245,66,.5)]"><PartyPopper className="size-9" /></div>
      <h1 className="mt-8 font-display text-5xl font-bold">Order <span className="text-gradient">minted!</span></h1>
      <p className="mt-4 text-white/60">Your items are now tokens in your wallet and a parcel on its way. Keep your order ID for provenance lookups.</p>
      <div className="mx-auto mt-8 max-w-md space-y-3 rounded-3xl glass p-6 text-left text-sm">
        <div className="flex justify-between"><span className="text-white/50">Order</span><b className="font-mono">{placed.id}</b></div>
        <div className="flex justify-between"><span className="text-white/50">Transaction</span><b className="font-mono text-cyan-300">{placed.tx.slice(0, 10)}…{placed.tx.slice(-6)}</b></div>
        <div className="flex justify-between"><span className="text-white/50">Paid</span><b>{fmt(placed.total)} · {placed.ethTotal.toFixed(4)} ETH</b></div>
        <div className="flex justify-between"><span className="text-white/50">Status</span><b className="text-[#c8f542]">{placed.status}</b></div>
      </div>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button onClick={() => navigate('#/orders')} className="rounded-full bg-[#c8f542] px-7 py-3.5 font-bold text-black">View my orders</button>
        <button onClick={() => navigate('#/shop')} className="rounded-full border border-white/20 px-7 py-3.5 font-semibold">Keep shopping</button>
      </div>
    </div>
  )
  const place = async () => {
    if (step < 3) { setStep(step + 1); window.scrollTo({ top: 0 }); return }
    setPayError(null); setProcessing(true)
    const draft = {
      lines: lines.map(l => ({ id: l.product.id, name: l.product.name, image: l.product.image, price: l.product.price, eth: l.product.eth, qty: l.qty, variant: l.variant })),
      subtotal: t.subtotal, discount: t.discount, shipping: t.shipping, total: t.total, ethTotal: t.ethTotal,
      email: form.email || wallet.account || 'guest@orbit.xyz',
    }
    try {
      if (method === 'crypto') {
        if (!wallet.account) { setPayError('Connect your Ethereum wallet to pay with ETH.'); setProcessing(false); onOpenWallet(); return }
        if (!merchantConfigured) { setPayError('On-chain payments are not configured: set VITE_MERCHANT_ADDRESS in .env (see .env.example), then restart the dev server. Card checkout still works.'); setProcessing(false); return }
        setPayStatus('Confirm the payment in your wallet…')
        const hash = await wallet.pay(String(t.ethTotal))
        setPayStatus('Payment confirmed on-chain ✓ Creating your order…')
        const order = onPlaceOrder({ ...draft, txHash: hash, method: `ETH on ${wallet.network?.name ?? 'Ethereum'} · ${hash.slice(0, 10)}…${hash.slice(-6)}` })
        setPlaced(order)
      } else {
        setPayStatus('Processing card payment…')
        await new Promise(r => setTimeout(r, 1200))
        setPlaced(onPlaceOrder({ ...draft, method: 'Card •••• ' + (form.card.slice(-4) || '4242') }))
      }
    } catch (err) {
      setPayError(friendlyError(err))
    } finally { setProcessing(false); setPayStatus(null) }
  }
  return (
    <div className="mx-auto max-w-7xl px-5 pb-24 pt-28 lg:px-8 lg:pt-32">
      <button onClick={() => navigate('#/cart')} className="flex items-center gap-2 text-sm text-white/55 hover:text-white"><ArrowLeft className="size-4" /> Back to cart</button>
      <h1 className="mt-4 font-display text-5xl font-bold">Checkout</h1>
      <div className="mt-8 flex items-center gap-3">
        {['Details', 'Payment', 'Review'].map((label, i) => (
          <div key={label} className="flex items-center gap-3">
            <span className={`grid size-10 place-items-center rounded-full font-display font-bold ${step > i ? 'bg-[#c8f542] text-black' : 'glass text-white/60'}`}>{step > i + 1 ? <Check className="size-5" /> : i + 1}</span>
            <span className={`hidden font-semibold sm:block ${step === i + 1 ? '' : 'text-white/45'}`}>{label}</span>
            {i < 2 && <span className={`mx-2 h-px w-10 sm:w-16 ${step > i + 1 ? 'bg-[#c8f542]' : 'bg-white/15'}`} />}
          </div>
        ))}
      </div>
      <div className="mt-10 grid gap-8 lg:grid-cols-[1.4fr_.6fr]">
        <div className="space-y-5">
          {step === 1 && (<div className="space-y-5">
            <div><label className={labelCls}>Full name</label><input required value={form.name} onChange={set('name')} placeholder="Ada Lovelace" className={inputCls} /></div>
            <div><label className={labelCls}>Email</label><input type="email" required value={form.email} onChange={set('email')} placeholder="ada@web3.xyz" className={inputCls} /></div>
            <div><label className={labelCls}>Street address</label><input required value={form.address} onChange={set('address')} placeholder="221B Orbit Avenue" className={inputCls} /></div>
            <div className="grid gap-5 sm:grid-cols-3">
              <div><label className={labelCls}>City</label><input required value={form.city} onChange={set('city')} placeholder="Berlin" className={inputCls} /></div>
              <div><label className={labelCls}>ZIP</label><input required value={form.zip} onChange={set('zip')} placeholder="10115" className={inputCls} /></div>
              <div><label className={labelCls}>Country</label><select value={form.country} onChange={set('country')} className={`${inputCls} [&>option]:bg-[#0d0714]`}><option>United States</option><option>United Kingdom</option><option>Germany</option><option>India</option><option>Japan</option><option>United Arab Emirates</option></select></div>
            </div>
          </div>)}
          {step === 2 && (<div className="space-y-5">
            <div className="grid gap-3 sm:grid-cols-2">
              <button onClick={() => setMethod('crypto')} className={`flex items-center gap-3 rounded-2xl border-2 p-5 text-left transition ${method === 'crypto' ? 'border-[#c8f542] bg-[#c8f542]/5' : 'border-white/10 glass'}`}><Wallet className="size-6 text-[#c8f542]" /><span><b className="block">Crypto</b><span className="text-sm text-white/55">{wallet.account ? `${wallet.account.slice(0, 6)}…${wallet.account.slice(-4)}${wallet.balanceEth ? ` · ${Number(wallet.balanceEth).toFixed(4)} ETH` : ''}` : 'Not connected — click to connect'}</span></span></button>
              <button onClick={() => setMethod('card')} className={`flex items-center gap-3 rounded-2xl border-2 p-5 text-left transition ${method === 'card' ? 'border-[#c8f542] bg-[#c8f542]/5' : 'border-white/10 glass'}`}><CreditCard className="size-6 text-[#c8f542]" /><span><b className="block">Card</b><span className="text-sm text-white/55">Visa · Mastercard · Amex</span></span></button>
            </div>
            {method === 'crypto' ? (
              <div className="space-y-5">
                <div className="rounded-2xl glass p-5">
                  <p className="font-display font-bold">Pay {t.ethTotal.toFixed(4)} ETH on Ethereum</p>
                  <p className="mt-1 text-sm text-white/55">A real on-chain transfer from your wallet to the ORBIT merchant address. Your order is only created after 1 block confirmation.</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {NETWORKS.map((n: WalletNetwork) => (
                      <button key={n.id} onClick={() => wallet.switchTo(n)} disabled={wallet.chainId === n.id} className={`rounded-full px-5 py-2.5 text-sm font-semibold transition disabled:opacity-50 ${wallet.chainId === n.id ? 'bg-[#c8f542] text-black' : 'glass'}`}>{n.short} {wallet.chainId === n.id ? '✓' : ''}</button>
                    ))}
                  </div>
                  {!merchantConfigured && <p className="mt-4 rounded-xl border border-amber-400/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">⚠ VITE_MERCHANT_ADDRESS is not set, so real ETH payment is disabled. Add it to .env and restart.</p>}
                  {wallet.account && wallet.balanceEth && Number(wallet.balanceEth) < t.ethTotal && <p className="mt-4 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">Insufficient balance: {Number(wallet.balanceEth).toFixed(4)} ETH available, {t.ethTotal.toFixed(4)} ETH required (+ gas). On Sepolia, grab free ETH from a faucet.</p>}
                  {!wallet.account && <button onClick={onOpenWallet} className="mt-4 w-full rounded-full bg-[#c8f542] py-3 font-bold text-black">Connect wallet to pay</button>}
                </div>
                {payError && <p className="rounded-2xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">{payError}</p>}
              </div>
            ) : (
              <div className="space-y-5">
                <div><label className={labelCls}>Card number</label><input inputMode="numeric" value={form.card} onChange={set('card')} placeholder="4242 4242 4242 4242" className={inputCls} /></div>
                <div className="grid gap-5 sm:grid-cols-2"><div><label className={labelCls}>Expiry</label><input value={form.expiry} onChange={set('expiry')} placeholder="12 / 28" className={inputCls} /></div><div><label className={labelCls}>CVC</label><input value={form.cvc} onChange={set('cvc')} placeholder="123" className={inputCls} /></div></div>
              </div>
            )}
          </div>)}
          {step === 3 && (<div className="rounded-3xl glass p-6">
            <h2 className="font-display text-xl font-bold">Review your order</h2>
            <dl className="mt-5 space-y-3 text-sm">
              <div className="flex justify-between"><dt className="text-white/50">Ship to</dt><dd className="text-right">{form.name || '—'} · {form.address || '—'}, {form.city || '—'} {form.zip || ''}</dd></div>
              <div className="flex justify-between"><dt className="text-white/50">Payment</dt><dd>{method === 'crypto' ? `ETH on ${wallet.network?.name ?? 'Ethereum'}${wallet.account ? ` · ${wallet.account.slice(0, 6)}…${wallet.account.slice(-4)}` : ''}` : 'Card •••• ' + (form.card.slice(-4) || '4242')}</dd></div>
              <div className="flex justify-between"><dt className="text-white/50">Email</dt><dd>{form.email || '—'}</dd></div>
            </dl>
            <p className="mt-5 rounded-2xl bg-[#c8f542]/10 p-4 text-sm text-[#c8f542]">Minting your tokens the moment payment confirms. Royalties locked on-chain for life.</p>
          </div>)}
          <button onClick={place} disabled={processing} className="flex w-full items-center justify-center gap-2 rounded-full bg-[#c8f542] py-4 font-display font-bold text-black transition hover:scale-[1.01] disabled:opacity-70">
            {processing ? <><Loader2 className="size-5 animate-spin" /> {payStatus ?? 'Minting your order…'}</> : step === 3 ? <><Lock className="size-5" /> Place order · {fmt(t.total)}</> : <>Continue <ArrowRight className="size-5" /></>}
          </button>
          {step > 1 && <button onClick={() => setStep(step - 1)} className="w-full text-center text-sm text-white/55 hover:text-white">← Back</button>}
        </div>
        <aside className="h-fit rounded-[1.75rem] glass p-6 lg:sticky lg:top-28">
          <h2 className="font-display text-lg font-bold">Items ({lines.reduce((s, l) => s + l.qty, 0)})</h2>
          <ul className="mt-5 space-y-4">
            {lines.map(l => (
              <li key={l.product.id} className="flex items-center gap-3">
                <span className="relative shrink-0"><img src={l.product.image} alt={l.product.name} className="size-14 rounded-xl object-cover" /><span className="absolute -right-2 -top-2 grid size-5 place-items-center rounded-full bg-[#c8f542] text-[11px] font-bold text-black">{l.qty}</span></span>
                <span className="flex-1 text-sm font-medium">{l.product.name} <span className="block font-normal text-white/45">{l.variant}</span></span>
                <span className="font-mono text-sm">{fmt(l.product.price * l.qty)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-6 space-y-2 border-t border-white/10 pt-5 text-sm">
            <div className="flex justify-between text-white/60"><span>Subtotal</span><span className="font-mono">{fmt(t.subtotal)}</span></div>
            {t.discount > 0 && <div className="flex justify-between text-[#c8f542]"><span>Discount</span><span className="font-mono">−{fmt(t.discount)}</span></div>}
            <div className="flex justify-between text-white/60"><span>Shipping</span><span className="font-mono">{t.shipping === 0 ? 'FREE' : fmt(t.shipping)}</span></div>
            <div className="flex justify-between font-display text-xl font-bold"><span>Total</span><span>{fmt(t.total)}</span></div>
            <p className="text-center font-mono text-xs text-white/45">≈ {t.ethTotal.toFixed(4)} ETH</p>
          </div>
        </aside>
      </div>
    </div>
  )
}
