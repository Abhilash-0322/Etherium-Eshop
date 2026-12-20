import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Coins, Fingerprint, Globe, ShieldCheck, Sparkles, Trophy, Zap, Timer, ChevronLeft, ChevronRight, Activity } from 'lucide-react'
import { PRODUCTS, fmt } from '../data/products'

export function Marquee() {
  const items = ['FREE MINTING FOR OG HOLDERS', 'PAY WITH ETH · SOL · USDC', '0% COUNTERFEITS', 'GENESIS DROP LIVE', 'EARN RESALE ROYALTIES', 'NFC-VERIFIED PROVENANCE']
  const row = [...items, ...items]
  return (
    <div className="relative overflow-hidden border-y border-white/10 bg-[#c8f542] py-3 text-black">
      <div className="flex w-max animate-marquee gap-0">
        {[0,1].map(k => <div key={k} className="flex shrink-0 items-center">{row.map((t,i)=>(<span key={k+'-'+i} className="flex items-center gap-6 pr-6 font-display text-sm font-bold tracking-widest"><span className="size-2 rotate-45 bg-black" />{t}</span>))}</div>)}
      </div>
    </div>
  )
}

export function Drop() {
  const [target] = useState(() => Date.now() + 1000*60*60*26 + 1000*60*14)
  const [left, setLeft] = useState(target - Date.now())
  useEffect(() => { const id = setInterval(() => setLeft(Math.max(0, target - Date.now())), 1000); return () => clearInterval(id) }, [target])
  const d = Math.floor(left/86400000), h = Math.floor(left/3600000)%24, m = Math.floor(left/60000)%60, s = Math.floor(left/1000)%60
  const featured = PRODUCTS[0]
  return (
    <section id="drops" className="relative mx-auto max-w-7xl px-5 py-8 lg:px-8">
      <div className="reveal relative overflow-hidden rounded-[2rem] glass">
        <img src={featured.image} alt={featured.name} className="absolute inset-0 size-full object-cover opacity-35" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#050208] via-[#050208]/80 to-transparent" />
        <div className="relative grid gap-8 p-6 sm:p-10 lg:grid-cols-[1.2fr_.8fr] lg:p-14">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-[#c8f542] px-3 py-1 font-mono text-xs font-bold text-black"><Timer className="size-3.5" /> NEXT DROP ENDS IN</p>
            <h2 className="mt-5 font-display text-4xl font-bold leading-[0.95] sm:text-6xl">ORBIT RUNNER 01<br /><span className="text-gradient">GENESIS RUN</span></h2>
            <p className="mt-4 max-w-md text-white/65">200 pairs. NFC chip in every sole. Your pair mints instantly when you check out — resell it anytime and keep 10% royalty, forever.</p>
            <div className="mt-7 flex gap-3">
              {[[d,'DAYS'],[h,'HRS'],[m,'MIN'],[s,'SEC']].map(([v,l]) => (
                <div key={l as string} className="min-w-[72px] rounded-2xl glass-strong px-4 py-3 text-center"><p className="font-display text-3xl font-bold tabular-nums">{String(v).padStart(2,'0')}</p><p className="font-mono text-[10px] tracking-widest text-white/45">{l}</p></div>
              ))}
            </div>
          </div>
          <div className="self-center rounded-3xl glass-strong p-6">
            <p className="font-mono text-xs tracking-widest text-white/50">FLOOR PRICE</p>
            <p className="mt-1 font-display text-4xl font-bold">{featured.eth} ETH <span className="text-base text-white/45">{fmt(featured.price)}</span></p>
            <div className="mt-5 space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-white/55">Supply</span><b>200 pairs</b></div>
              <div className="flex justify-between"><span className="text-white/55">Minted</span><b>188 / 200</b></div>
              <div className="flex justify-between"><span className="text-white/55">Royalty</span><b className="text-[#c8f542]">10% on resale</b></div>
            </div>
            <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full w-[94%] rounded-full bg-gradient-to-r from-lime-400 to-cyan-400" /></div>
            <a href="#/product/orbit-runner-01" className="mt-6 block rounded-full bg-[#c8f542] py-3.5 text-center font-display font-bold text-black transition hover:scale-[1.02]">Claim yours — 12 left</a>
          </div>
        </div>
      </div>
    </section>
  )
}

export function Why() {
  const feats = [
    { icon: ShieldCheck, t: 'Provably Authentic', d: 'NFC chips + on-chain certificates. Scan any product, see its entire history — counterfeits become impossible.', big: true },
    { icon: Coins, t: 'Pay with Crypto', d: 'ETH, SOL, USDC or card. No chargebacks, instant settlement.' },
    { icon: Fingerprint, t: 'You Own the Token', d: 'Your purchase is a token. Trade it, gift it, lend it — freely.' },
    { icon: Globe, t: 'Borderless Drops', d: 'Ship to 40+ countries, priced in your local currency.' },
    { icon: Zap, t: 'Instant Mint', d: 'Checkout → mint → ship. Under 90 seconds, end to end.' },
    { icon: Sparkles, t: 'Earn Royalties', d: 'Creators & collectors share every resale, forever.' },
  ]
  return (
    <section id="why" className="relative mx-auto max-w-7xl px-5 py-24 lg:px-8">
      <p className="reveal font-mono text-xs tracking-[0.3em] text-[#c8f542]">// 02 — WHY ORBIT</p>
      <h2 className="reveal mt-3 max-w-2xl font-display text-4xl font-bold leading-tight sm:text-5xl">Commerce, <span className="text-gradient">rebuilt on trust</span> — not middlemen.</h2>
      <div className="mt-12 grid gap-4 md:grid-cols-3">
        {feats.map((f, i) => (
          <div key={f.t} className={`reveal group relative overflow-hidden rounded-[1.75rem] glass p-7 transition hover:-translate-y-1.5 hover:border-[#c8f542]/50 ${f.big ? 'md:col-span-2 md:row-span-1 bg-gradient-to-br from-violet-600/25 to-cyan-500/10' : ''}`}>
            <f.icon className="size-8 text-[#c8f542] transition-transform duration-500 group-hover:scale-125 group-hover:rotate-6" />
            <h3 className="mt-5 font-display text-xl font-bold">{f.t}</h3>
            <p className="mt-2 text-sm leading-relaxed text-white/60">{f.d}</p>
            <span className="absolute -right-3 -top-3 font-display text-7xl font-bold text-white/[0.04] transition group-hover:text-[#c8f542]/10">0{i+1}</span>
          </div>
        ))}
      </div>
    </section>
  )
}

export function Showcase() {
  const ref = useRef<HTMLDivElement>(null)
  const scroll = (dir: number) => ref.current?.scrollBy({ left: dir * 420, behavior: 'smooth' })
  return (
    <section className="py-6">
      <div className="mx-auto flex max-w-7xl items-end justify-between px-5 lg:px-8">
        <div className="reveal"><p className="font-mono text-xs tracking-[0.3em] text-[#c8f542]">// 03 — CURATED</p><h2 className="mt-3 font-display text-4xl font-bold sm:text-5xl">The vault <span className="text-gradient">unlocked</span></h2></div>
        <div className="hidden gap-2 sm:flex"><button onClick={()=>scroll(-1)} aria-label="Previous" className="grid size-12 place-items-center rounded-full glass transition hover:scale-110"><ChevronLeft /></button><button onClick={()=>scroll(1)} aria-label="Next" className="grid size-12 place-items-center rounded-full glass transition hover:scale-110"><ChevronRight /></button></div>
      </div>
      <div ref={ref} className="no-scrollbar mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-4 lg:px-[max(2rem,calc((100vw-80rem)/2+2rem))]">
        {PRODUCTS.map((p, i) => (
          <a key={p.id} href="#/shop" className="group relative w-[320px] shrink-0 snap-start overflow-hidden rounded-[1.75rem] sm:w-[380px]">
            <img src={p.image} alt={p.name} className="aspect-[4/5] size-full object-cover transition duration-700 group-hover:scale-110" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
            <span className="absolute left-4 top-4 font-mono text-xs text-white/70">0{i+1} / {PRODUCTS.length}</span>
            <div className="absolute inset-x-5 bottom-5">
              <p className="font-mono text-[10px] tracking-[0.25em] text-cyan-300">{p.brand}</p>
              <div className="flex items-end justify-between gap-3"><h3 className="font-display text-2xl font-bold leading-tight">{p.name}</h3><p className="shrink-0 font-display font-bold text-[#c8f542]">{p.eth} ETH</p></div>
              <p className="mt-2 flex items-center gap-1 text-sm text-white/60">View drop <ArrowUpRight className="size-4 transition group-hover:translate-x-1 group-hover:-translate-y-1" /></p>
            </div>
          </a>
        ))}
      </div>
    </section>
  )
}

const LEADERS = [
  { rank: 1, user: '0x7f…a21c', avatar: 'from-fuchsia-500 to-violet-500', spent: '48.2 ETH', items: 23 },
  { rank: 2, user: 'nova.eth', avatar: 'from-cyan-400 to-blue-500', spent: '39.7 ETH', items: 19 },
  { rank: 3, user: '0x3b…99e0', avatar: 'from-lime-400 to-emerald-500', spent: '34.1 ETH', items: 16 },
  { rank: 4, user: 'ghostmint', avatar: 'from-orange-400 to-pink-500', spent: '28.6 ETH', items: 12 },
  { rank: 5, user: '0xd1…f77a', avatar: 'from-violet-500 to-fuchsia-500', spent: '24.9 ETH', items: 11 },
]
const FEED_POOL = ['Phantom Chrono', 'Orbit Runner 01', 'Voidwave Headphones', 'Neon Runner X', 'Solar Flare Volt']

export function Board() {
  const [feed, setFeed] = useState<string[]>(['nova.eth minted Phantom Chrono · 1.72 ETH', '0x3b…99e0 resold Neon Runner X · +10% royalty'])
  useEffect(() => {
    const id = setInterval(() => {
      const item = FEED_POOL[Math.floor(Math.random()*FEED_POOL.length)]
      const user = Math.random() > 0.5 ? `0x${Math.random().toString(16).slice(2,6)}…${Math.random().toString(16).slice(2,6)}` : 'nova.eth'
      setFeed(prev => [`${user} minted ${item}`, ...prev].slice(0, 4))
    }, 4500)
    return () => clearInterval(id)
  }, [])
  return (
    <section id="board" className="mx-auto max-w-7xl px-5 py-24 lg:px-8">
      <div className="grid gap-6 lg:grid-cols-[1.2fr_.8fr]">
        <div className="reveal">
          <p className="font-mono text-xs tracking-[0.3em] text-[#c8f542]">// 04 — LEADERBOARD</p>
          <h2 className="mt-3 font-display text-4xl font-bold sm:text-5xl">Top collectors <span className="text-gradient">this week</span></h2>
          <div className="mt-8 space-y-3">
            {LEADERS.map((l) => (
              <div key={l.rank} className={`flex items-center gap-4 rounded-2xl glass p-4 transition hover:-translate-y-0.5 hover:border-[#c8f542]/40 ${l.rank===1 ? 'border-[#c8f542]/40 bg-[#c8f542]/5' : ''}`}>
                <span className="font-display text-2xl font-bold text-white/40">{String(l.rank).padStart(2,'0')}</span>
                <span className={`grid size-11 shrink-0 place-items-center rounded-full bg-gradient-to-br ${l.avatar} font-display font-bold`}>{l.user.slice(0,2).toUpperCase()}</span>
                <span className="flex-1 font-mono">{l.user}</span>
                <span className="hidden text-sm text-white/50 sm:block">{l.items} items</span>
                <span className="font-display font-bold text-[#c8f542]">{l.spent}</span>
                {l.rank===1 && <Trophy className="size-5 text-yellow-300" />}
              </div>
            ))}
          </div>
        </div>
        <div className="reveal flex flex-col rounded-[1.75rem] glass p-6">
          <p className="flex items-center gap-2 font-display text-lg font-bold"><span className="live-dot size-2 rounded-full bg-red-400" /> Live on-chain activity</p>
          <ul className="mt-6 flex-1 space-y-4">
            {feed.map((f, i) => <li key={i} className={`flex gap-3 text-sm leading-relaxed ${i===0 ? 'text-white' : 'text-white/55'}`}><Activity className="mt-0.5 size-4 shrink-0 text-[#c8f542]" />{f}</li>)}
          </ul>
          <div className="mt-8 rounded-2xl bg-gradient-to-br from-violet-600/30 to-cyan-500/20 p-5">
            <p className="font-display text-lg font-bold">OG Pass holders mint free</p>
            <p className="mt-1 text-sm text-white/60">Claim your free genesis pass before the next drop opens.</p>
            <a href="#/shop" className="mt-4 inline-block rounded-full bg-white px-5 py-2.5 text-sm font-bold text-black transition hover:scale-105">Claim pass →</a>
          </div>
        </div>
      </div>
    </section>
  )
}

export function CTA() {
  const [email, setEmail] = useState(''); const [done, setDone] = useState(false)
  return (
    <section id="faq" className="mx-auto max-w-7xl px-5 pb-24 lg:px-8">
      <div className="reveal relative overflow-hidden rounded-[2rem] p-10 text-center sm:p-16">
        <div className="absolute inset-0 bg-gradient-to-br from-violet-700 via-[#12081f] to-cyan-600/40" />
        <div className="grid-bg absolute inset-0 opacity-60" />
        <div className="relative">
          <h2 className="mx-auto max-w-2xl font-display text-4xl font-bold leading-tight sm:text-6xl">Never miss a <span className="text-gradient">drop</span> again.</h2>
          <p className="mx-auto mt-4 max-w-md text-white/65">Join 48,000 collectors. Early access, private mints and zero spam — unsubscribe anytime.</p>
          {done ? <p className="mx-auto mt-8 w-fit rounded-full bg-[#c8f542] px-6 py-3 font-bold text-black">✓ You're on the list. See you at the drop.</p> : (
            <form onSubmit={e => { e.preventDefault(); if (email.includes('@')) setDone(true) }} className="mx-auto mt-8 flex max-w-md flex-col gap-3 sm:flex-row">
              <input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="you@web3.xyz" className="flex-1 rounded-full border border-white/20 bg-black/40 px-5 py-4 outline-none backdrop-blur placeholder:text-white/40 focus:border-[#c8f542]" />
              <button className="rounded-full bg-[#c8f542] px-7 py-4 font-display font-bold text-black transition hover:scale-105">Notify me</button>
            </form>
          )}
          <p className="mt-5 font-mono text-xs text-white/40">NO EMAIL MINING · NO SPAM · UNWALLETED OK</p>
        </div>
      </div>
    </section>
  )
}

export function Footer() {
  const cols: [string, string[]][] = [['Market', ['All drops', 'Sneakers', 'Wearables', 'Tech', 'Gift cards']], ['Company', ['About', 'Careers', 'Press', 'Brand']], ['Support', ['Help centre', 'Shipping', 'Returns', 'Authenticity check']], ['Legal', ['Terms', 'Privacy', 'Mint policy']]]
  return (
    <footer className="border-t border-white/10">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 md:grid-cols-[1.2fr_repeat(4,1fr)] lg:px-8">
        <div>
          <p className="font-display text-3xl font-bold tracking-[0.18em]">ORBIT<span className="text-[#c8f542]">.</span></p>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/55">The decentralized commerce layer. Built on Ethereum &amp; Solana, shipped to the real world.</p>
          <p className="mt-6 font-mono text-xs text-white/40">© 2026 ORBIT Labs · All rights reserved<br />Smart contracts audited by ChainSec</p>
        </div>
        {cols.map(([h, links]) => (
          <div key={h}><h4 className="font-display font-bold">{h}</h4><ul className="mt-4 space-y-3 text-sm text-white/55">{links.map(l => <li key={l}><a href="#top" className="transition hover:text-[#c8f542]">{l}</a></li>)}</ul></div>
        ))}
      </div>
    </footer>
  )
}
