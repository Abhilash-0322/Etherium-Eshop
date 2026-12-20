export type Category = 'All' | 'Sneakers' | 'Wearables' | 'Accessories' | 'Tech'
export interface Product {
  id: string; name: string; brand: string; category: Exclude<Category,'All'>
  price: number; eth: number; image: string; rarity: number; stock: number; sold: number
  badge?: string; desc: string; gradient: string
}
export const ETH_USD = 2840
export const PRODUCTS: Product[] = [
  { id:'orbit-runner-01', name:'Orbit Runner 01', brand:'NEXUS FOOTWEAR', category:'Sneakers', price:2399, eth:0.84, image:'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=900&q=80&auto=format&fit=crop', rarity:97, stock:12, sold:188, badge:'HOT DROP', desc:'Carbon-knit upper, self-lacing, NFC-verified on-chain. Each pair is a tokenised collectible.', gradient:'from-red-500 via-orange-400 to-yellow-300' },
  { id:'phantom-chrono', name:'Phantom Chrono', brand:'HEX WATCH CO.', category:'Wearables', price:4890, eth:1.72, image:'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=900&q=80&auto=format&fit=crop', rarity:99, stock:3, sold:64, badge:'ONLY 3 LEFT', desc:'Sapphire crystal, solar cell and on-chain proof of mint. Syncs your wallet, time and aura.', gradient:'from-cyan-400 via-blue-500 to-violet-600' },
  { id:'voidwave-hp', name:'Voidwave Headphones', brand:'AURA AUDIO', category:'Tech', price:1299, eth:0.46, image:'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=900&q=80&auto=format&fit=crop', rarity:82, stock:48, sold:312, desc:'Adaptive ANC, spatial audio and a minted sound profile. Hear the drop before the world does.', gradient:'from-fuchsia-500 via-purple-500 to-cyan-400' },
  { id:'solar-flare', name:'Solar Flare Volt', brand:'NEXUS FOOTWEAR', category:'Sneakers', price:1899, eth:0.67, image:'https://images.unsplash.com/photo-1560769629-975ec94e6a86?w=900&q=80&auto=format&fit=crop', rarity:88, stock:27, sold:241, desc:'Phosphor-reactive sole that glows with your wallet activity. Charge by day, flex by night.', gradient:'from-yellow-400 via-amber-500 to-orange-500' },
  { id:'eclipse-shades', name:'Eclipse Shades', brand:'PRISM OPTICS', category:'Accessories', price:649, eth:0.23, image:'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=900&q=80&auto=format&fit=crop', rarity:74, stock:120, sold:540, desc:'Polarised smart lenses with an AR HUD overlay. Scan QR codes, check prices, look untouchable.', gradient:'from-violet-500 via-fuchsia-500 to-pink-500' },
  { id:'neon-runner-x', name:'Neon Runner X', brand:'VOID LABS', category:'Sneakers', price:2199, eth:0.77, image:'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?w=900&q=80&auto=format&fit=crop', rarity:93, stock:9, sold:203, badge:'NEW', desc:'Knitted graphene mesh, 12% lighter. Includes a genesis NFT and lifetime resale royalty on-chain.', gradient:'from-lime-400 via-cyan-400 to-blue-500' },
  { id:'genesis-tote', name:'Genesis Tote 002', brand:'BLOCK & THREAD', category:'Accessories', price:899, eth:0.32, image:'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=900&q=80&auto=format&fit=crop', rarity:79, stock:33, sold:118, desc:'Ballistic recycled fabric, RFID-proof pocket and a serialised provenance certificate.', gradient:'from-emerald-400 via-teal-500 to-cyan-500' },
  { id:'midnight-shell', name:'Midnight Shell Jacket', brand:'AETHER WEAR', category:'Wearables', price:3299, eth:1.16, image:'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=900&q=80&auto=format&fit=crop', rarity:91, stock:15, sold:97, desc:'Waterproof, thermal-regulating shell with a light-reactive lining. Minted in a run of 500.', gradient:'from-indigo-500 via-violet-500 to-fuchsia-500' },
  { id:'aurora-essence', name:'Aurora Essence No. 9', brand:'HEX PARFUMS', category:'Accessories', price:499, eth:0.18, image:'https://images.unsplash.com/photo-1541643600914-78b084683601?w=900&q=80&auto=format&fit=crop', rarity:68, stock:210, sold:892, desc:'Small-batch fragrance, each bottle sealed with a verifiable on-chain authenticity token.', gradient:'from-pink-400 via-rose-400 to-orange-300' },
]
export const fmt = (n: number) => '$' + n.toLocaleString('en-US')

export const byId = (id: string) => PRODUCTS.find(p => p.id === id)
export const related = (p: Product, n = 3) => {
  const same = PRODUCTS.filter(x => x.id !== p.id && x.category === p.category)
  const rest = PRODUCTS.filter(x => x.id !== p.id && x.category !== p.category)
  return [...same, ...rest].slice(0, n)
}
