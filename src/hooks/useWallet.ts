import { useCallback, useEffect, useRef, useState } from 'react'
import {
  connectProvider, detectProviders, discoverProviders, fetchChainAndBalance,
  friendlyError, networkById, payWithEth, signOwnershipMessage, silentConnect,
  switchNetwork, WalletError, type ProviderDetail, type WalletNetwork,
} from '../lib/wallet'

export type WalletStatus = 'unavailable' | 'disconnected' | 'connecting' | 'connected' | 'error'

export interface WalletState {
  status: WalletStatus
  providers: ProviderDetail[]
  selected: ProviderDetail | null
  account: string | null
  chainId: number | null
  network: WalletNetwork | null
  balanceEth: string | null
  ens: string | null
  error: string | null
  signature: string | null
  connect: (detail?: ProviderDetail) => Promise<void>
  disconnect: () => Promise<void>
  switchTo: (target: WalletNetwork) => Promise<void>
  refresh: () => Promise<void>
  signIn: () => Promise<string>
  pay: (amountEth: string) => Promise<string>
}

export function useWallet(): WalletState {
  const [providers, setProviders] = useState<ProviderDetail[]>(() => detectProviders())
  const [selected, setSelected] = useState<ProviderDetail | null>(null)
  const [account, setAccount] = useState<string | null>(null)
  const [chainId, setChainId] = useState<number | null>(null)
  const [balanceEth, setBalanceEth] = useState<string | null>(null)
  const [ens, setEns] = useState<string | null>(null)
  const [status, setStatus] = useState<WalletStatus>(() => (detectProviders().length ? 'disconnected' : 'unavailable'))
  const [error, setError] = useState<string | null>(null)
  const [signature, setSignature] = useState<string | null>(() => { try { return localStorage.getItem('orbit-signature') } catch { return null } })
  const detailRef = useRef<ProviderDetail | null>(null)
  detailRef.current = selected

  const apply = useCallback((account: string, res: { chainId: number; balanceEth: string; ens: string | null }) => {
    setAccount(account); setChainId(res.chainId); setBalanceEth(res.balanceEth); setEns(res.ens)
  }, [])

  const refresh = useCallback(async () => {
    const d = detailRef.current
    if (!d || !account) return
    try { apply(account, await fetchChainAndBalance(d, account)) } catch { /* keep last known values */ }
  }, [account, apply])

  useEffect(() => {
    const seen = new Set(providers.map(p => p.uuid))
    const off = discoverProviders(detail => {
      if (seen.has(detail.uuid)) return
      seen.add(detail.uuid)
      setProviders(prev => [...prev, detail])
      setStatus(prev => (prev === 'unavailable' ? 'disconnected' : prev))
    })
    return off
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Event listeners on the active provider (accounts / chain changes, incl. lock).
  useEffect(() => {
    const d = selected
    if (!d) return
    const onAccounts = async (...args: unknown[]) => {
      const accounts = args[0] as string[] | undefined
      if (!accounts?.length) { setAccount(null); setBalanceEth(null); setEns(null); setStatus('disconnected'); return }
      try { apply(accounts[0] as string, await fetchChainAndBalance(d, accounts[0] as string)) } catch { /* ignore */ }
    }
    const onChain = async (...args: unknown[]) => {
      setChainId(parseInt(args[0] as string, 16))
      if (account) { try { apply(account, await fetchChainAndBalance(d, account)) } catch { /* ignore */ } }
    }
    const onDisconnect = () => { setAccount(null); setBalanceEth(null); setStatus('disconnected') }
    d.provider.on?.('accountsChanged', onAccounts)
    d.provider.on?.('chainChanged', onChain)
    d.provider.on?.('disconnect', onDisconnect)
    // Silent reconnect (no prompt) if the wallet is already approved.
    silentConnect(d).then(res => { if (res) { apply(res.account, res); setStatus('connected') } }).catch(() => undefined)
    return () => {
      d.provider.removeListener?.('accountsChanged', onAccounts)
      d.provider.removeListener?.('chainChanged', onChain)
      d.provider.removeListener?.('disconnect', onDisconnect)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected])

  const connect = useCallback(async (detail?: ProviderDetail) => {
    const target = detail ?? selected ?? providers[0]
    if (!target) { setError('No Ethereum wallet detected. Install MetaMask or Coinbase Wallet, then refresh.'); setStatus('unavailable'); return }
    setSelected(target); setStatus('connecting'); setError(null)
    try {
      const res = await connectProvider(target)
      apply(res.account, res); setStatus('connected')
      try { localStorage.setItem('orbit-wallet', res.account) } catch { /* ignore */ }
    } catch (err) {
      setStatus('error')
      setError(err instanceof WalletError ? err.message : friendlyError(err))
    }
  }, [providers, selected, apply])

  const disconnect = useCallback(async () => {
    const d = detailRef.current
    if (d) { try { await d.provider.request({ method: 'wallet_revokePermissions', params: [{ eth_accounts: {} }] }) } catch { /* injected wallets vary — local disconnect still applies */ } }
    setAccount(null); setBalanceEth(null); setEns(null); setChainId(null); setSignature(null)
    setStatus(providers.length ? 'disconnected' : 'unavailable')
    try { localStorage.removeItem('orbit-wallet'); localStorage.removeItem('orbit-signature') } catch { /* ignore */ }
  }, [providers.length])

  const switchTo = useCallback(async (target: WalletNetwork) => {
    const d = detailRef.current
    if (!d) { setError('Connect a wallet first.'); return }
    setError(null)
    try {
      await switchNetwork(d, target)
      setChainId(target.id)
      if (account) apply(account, await fetchChainAndBalance(d, account))
    } catch (err) { setError(err instanceof WalletError ? err.message : friendlyError(err)) }
  }, [account, apply])

  const signIn = useCallback(async (): Promise<string> => {
    const d = detailRef.current
    if (!d || !account) throw new WalletError('Connect a wallet first.')
    const { signature: sig } = await signOwnershipMessage(d, account, networkById(chainId)?.name ?? 'Ethereum')
    setSignature(sig)
    try { localStorage.setItem('orbit-signature', sig) } catch { /* ignore */ }
    return sig
  }, [account, chainId])

  const pay = useCallback(async (amountEth: string): Promise<string> => {
    const d = detailRef.current
    if (!d || !account) throw new WalletError('Connect a wallet first.')
    return payWithEth(d, amountEth)
  }, [account])

  return {
    status, providers, selected, account, chainId,
    network: networkById(chainId), balanceEth, ens, error, signature,
    connect, disconnect, switchTo, refresh, signIn, pay,
  }
}
