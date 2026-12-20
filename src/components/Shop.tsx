import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import ProductCard from './ProductCard'
import { PRODUCTS, type Category, type Product } from '../data/products'

export default function Shop({ onAdd, onQuick, wishes, onWish, initialCategory = 'All', initialQuery = '', limit, anchor }: {
  onAdd: (p: Product) => void; onQuick: (p: Product) => void
  wishes: Set<string>; onWish: (id: string) => void
  initialCategory?: Category; initialQuery?: string; limit?: number; anchor?: string
}) {
  const [cat, setCat] = useState<Category>(initialCategory)
  const [query, setQuery] = useState(initialQuery)
  const [sort, setSort] = useState('featured')
  const cats: Category[] = ['All', 'Sneakers', 'Wearables', 'Accessories', 'Tech']
  const list = useMemo(() => {
    let out = PRODUCTS.filter(p => (cat === 'All' || p.category === cat) && (p.name + ' ' + p.brand + ' ' + p.category).toLowerCase().includes(query.toLowerCase()))
    if (sort === 'price-asc') out = [...out].sort((a, b) => a.price - b.price)
    if (sort === 'price-desc') out = [...out].sort((a, b) => b.price - a.price)
    if (sort === 'rarity') out = [...out].sort((a, b) => b.rarity - a.rarity)
    if (sort === 'selling') out = [...out].sort((a, b) => b.sold - a.sold)
    return limit ? out.slice(0, limit) : out
  }, [cat, query, sort, limit])
  return (
    <section id={anchor} className="relative mx-auto max-w-7xl px-5 py-24 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div className="reveal">
          <p className="font-mono text-xs tracking-[0.3em] text-[#c8f542]">// THE MARKETPLACE</p>
          <h2 className="mt-3 font-display text-4xl font-bold leading-tight sm:text-5xl">Own the <span className="text-gradient">rarest</span><br />drops on Earth.</h2>
        </div>
        <label className="glass flex items-center gap-2 rounded-full px-4 py-3">
          <Search className="size-4 text-white/50" />
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search drops, brands…" className="w-48 bg-transparent outline-none placeholder:text-white/35" />
        </label>
      </div>
      <div className="reveal mt-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {cats.map(c => <button key={c} onClick={() => setCat(c)} className={`rounded-full px-5 py-2.5 text-sm font-semibold transition hover:scale-105 ${cat === c ? 'bg-[#c8f542] text-black shadow-[0_0_24px_rgba(200,245,66,.35)]' : 'glass text-white/70'}`}>{c}</button>)}
        </div>
        <select value={sort} onChange={e => setSort(e.target.value)} className="glass cursor-pointer rounded-full px-4 py-2.5 text-sm font-medium outline-none [&>option]:bg-[#0d0714]">
          <option value="featured">Featured</option><option value="rarity">Highest rarity</option><option value="selling">Best selling</option><option value="price-asc">Price: low → high</option><option value="price-desc">Price: high → low</option>
        </select>
      </div>
      {list.length === 0 ? (
        <p className="mt-16 rounded-3xl glass py-16 text-center text-white/60">No drops match “{query}” in {cat}. Try another category.</p>
      ) : (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {list.map(p => <ProductCard key={p.id} p={p} onAdd={onAdd} onQuick={onQuick} wished={wishes.has(p.id)} onWish={onWish} />)}
        </div>
      )}
    </section>
  )
}
