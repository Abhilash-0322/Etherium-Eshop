export type Route =
  | { name: 'home' }
  | { name: 'shop'; category?: string; q?: string }
  | { name: 'product'; id: string }
  | { name: 'cart' }
  | { name: 'checkout' }
  | { name: 'wishlist' }
  | { name: 'orders' }

export function navigate(hash: string) { window.location.hash = hash }

export function parseRoute(hash: string): Route {
  const raw = hash.replace(/^#\/?/, '')
  const [path, queryString] = raw.split('?')
  const params = new URLSearchParams(queryString ?? '')
  const parts = path.split('/').filter(Boolean)
  if (parts[0] === 'product' && parts[1]) return { name: 'product', id: decodeURIComponent(parts[1]) }
  if (parts[0] === 'shop') return { name: 'shop', category: params.get('cat') ?? undefined, q: params.get('q') ?? undefined }
  if (parts[0] === 'cart') return { name: 'cart' }
  if (parts[0] === 'checkout') return { name: 'checkout' }
  if (parts[0] === 'wishlist') return { name: 'wishlist' }
  if (parts[0] === 'orders') return { name: 'orders' }
  return { name: 'home' }
}

import { useEffect, useState } from 'react'
export function useHashRoute(): Route {
  const [route, setRoute] = useState<Route>(() => parseRoute(window.location.hash))
  useEffect(() => {
    const onChange = () => {
      // Plain section anchors (#why, #drops, #top) keep the home route and let the browser jump.
      if (!window.location.hash.startsWith('#/')) return
      setRoute(parseRoute(window.location.hash))
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
    }
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return route
}
