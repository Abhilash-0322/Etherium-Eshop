import { useEffect, useState } from 'react'
import { ArrowDown, ArrowRight, BadgeCheck, Flame, ShieldCheck, TrendingUp, Zap, Play } from 'lucide-react'
import Scene3D from './Scene3D'

export default function Hero({ onShop }: { onShop: () => void }) {
  const [eth, setEth] = useState(2840)
  const [up, setUp] = useState(true)
  useEffect(() => {
    const id = setInterval(() => {
      setEth(prev => { const next = +(prev * (1 + (Math.random() - 0.46) * 0.004)).toFixed(2); setUp(next >= prev); return next })
    }, 2200)
    return () => clearInterval(id)
  }, [])
  return (
    <section id="top" className="relative min-h-svh overflow-hidden pt-28 lg:pt-32">
      <div className="grid-bg absolute inset-0" />
      <div className="absolute -left-32 top-24 size-[420px] rounded-full bg-violet-600/30 blur-[120px]" />
      <div className="absolute -right-24 top-64 size-[420px] rounded-full bg-cyan-500/20 blur-[120px]" />
      <div className="absolute bottom-0 left-1/3 size-[380px] rounded-full bg-fuchsia-600/15 blur-[120px]" />
      <div className="absolute inset-0"><Scene3D /></div>
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#050208]" />

      <div className="relative z-10 mx-auto max-w-7xl px-5 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-[1.15fr_.85fr] lg:min-h-[calc(100svh-8rem)]">
          <div>
            <div className="inline-flex flex-wrap items-center gap-2 rounded-full glass px-3 py-1.5 text-xs font-medium">
              <span className="live-dot size-2 rounded-full bg-[#c8f542]" />
              <span className="font-mono tracking-wider text-white/70">GENESIS DROP LIVE</span>
              <span className="text-white/30">|</span>
              <span className="font-mono text-[#c8f542]">ETH ${eth.toLocaleString()} {up ? '▲' : '▼'} {up ? 'text-[#c8f542]' : 'text-red-400'}</span>
              <TrendingUp className="size-3.5 text-[#c8f542]" />
            </div>
            <h1 className="mt-6 font-display text-[17vw] font-bold leading-[0.88] tracking-tight sm:text-7xl lg:text-[6.2rem]">
              BUY THE<br /><span className="text-gradient">FUTURE.</span><br /><span className="text-shine">OWN IT</span><br />ON-CHAIN<span className="text-[#c8f542]">.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-white/65 sm:text-lg">
              The decentralized commerce layer for limited sneakers, wearables &amp; tech. Every item is NFC-verified, minted as a token, and yours — forever, provably.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button onClick={onShop} className="group flex items-center gap-2 rounded-full bg-[#c8f542] px-7 py-4 font-display font-bold text-black shadow-[0_0_40px_rgba(200,245,66,.35)] transition hover:scale-105 hover:shadow-[0_0_60px_rgba(200,245,66,.55)]">
                Shop the Drop <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" />
              </button>
              <a href="#why" className="glass flex items-center gap-3 rounded-full py-2 pl-2 pr-6 font-semibold transition hover:scale-105">
                <span className="grid size-10 place-items-center rounded-full bg-white text-black"><Play className="size-4 fill-current" /></span> How it works
              </a>
            </div>
            <dl className="mt-12 grid max-w-lg grid-cols-3 divide-x divide-white/10">
              {[['48K+', 'Collectors'], ['$12.4M', 'Volume traded'], ['4.9★', 'Trust score']].map(([v, l]) => (
                <div key={l} className="px-4 first:pl-0"><dd className="font-display text-2xl font-bold sm:text-3xl">{v}</dd><dt className="mt-1 text-xs uppercase tracking-widest text-white/45">{l}</dt></div>
              ))}
            </dl>
          </div>

          <div className="relative hidden h-[520px] lg:block" aria-hidden>
            <div className="absolute right-4 top-10 w-64 animate-float rounded-3xl glass p-4 shadow-2xl">
              <div className="flex items-center justify-between"><span className="font-mono text-[10px] tracking-widest text-[#c8f542]">● LIVE SALE</span><Flame className="size-4 text-orange-400" /></div>
              <p className="mt-3 font-display text-lg font-bold leading-tight">Orbit Runner 01<br /><span className="text-white/50">sold to 0x7f…a21c</span></p>
              <p className="mt-2 font-mono text-sm">0.84 ETH <span className="text-white/40">· just now</span></p>
            </div>
            <div className="absolute bottom-24 right-52 w-60 animate-float-slow rounded-3xl glass p-4 shadow-2xl" style={{ animationDelay: '1.2s' }}>
              <div className="flex items-center gap-2"><BadgeCheck className="size-5 text-[#c8f542]" /><p className="font-display font-bold">Verified Provenance</p></div>
              <p className="mt-2 text-sm leading-relaxed text-white/60">Minted · Signed · Immutable<br />Block #21,408,933</p>
            </div>
            <div className="absolute bottom-4 right-8 flex items-center gap-3 rounded-full glass px-4 py-3">
              <ShieldCheck className="size-5 text-cyan-300" /><p className="text-sm font-medium">0 counterfeits. Ever.</p><span className="font-mono text-xs text-[#c8f542]">100%</span>
            </div>
            <div className="absolute left-2 top-1/2 flex items-center gap-2 rounded-full glass px-4 py-2 font-mono text-xs"><Zap className="size-4 text-yellow-300" /> 2,847 mints today</div>
          </div>
        </div>
      </div>
      <a href="#drops" className="absolute bottom-6 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-2 text-white/50 transition hover:text-white">
        <span className="font-mono text-[10px] tracking-[0.3em]">SCROLL</span><ArrowDown className="size-4 animate-bounce" />
      </a>
    </section>
  )
}
