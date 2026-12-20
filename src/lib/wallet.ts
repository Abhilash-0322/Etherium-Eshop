import { ethers } from 'ethers'

export interface EIP1193Provider {
  request(args: { method: string; params?: unknown }): Promise<unknown>
  on?(event: string, handler: (...args: unknown[]) => void): void
  removeListener?(event: string, handler: (...args: unknown[]) => void): void
  isMetaMask?: boolean
  isCoinbaseWallet?: boolean
  _state?: { isUnlocked?: boolean }
}

export interface ProviderDetail {
  uuid: string
  name: string
  icon: string
  provider: EIP1193Provider
}

export interface WalletNetwork {
  id: number
  hex: string
  name: string
  short: string
  symbol: string
  rpcUrls: string[]
  blockExplorer: string
  testnet: boolean
}

export const NETWORKS: WalletNetwork[] = [
  {
    id: 1, hex: '0x1', name: 'Ethereum Mainnet', short: 'ETH Mainnet', symbol: 'ETH',
    rpcUrls: ['https://eth.llamarpc.com'], blockExplorer: 'https://etherscan.io', testnet: false,
  },
  {
    id: 11155111, hex: '0xaa36a7', name: 'Sepolia Testnet', short: 'Sepolia', symbol: 'ETH',
    rpcUrls: ['https://ethereum-sepolia-rpc.publicnode.com'], blockExplorer: 'https://sepolia.etherscan.io', testnet: true,
  },
]

export const networkById = (id: number | null) => NETWORKS.find(n => n.id === id) ?? null

/** Where real ETH payments go. Set in .env — see .env.example */
export const MERCHANT_ADDRESS: string = (import.meta.env.VITE_MERCHANT_ADDRESS ?? '').trim()
export const merchantConfigured = ethers.isAddress(MERCHANT_ADDRESS)

export class WalletError extends Error {
  constructor(message: string) { super(message); this.name = 'WalletError' }
}

export function friendlyError(err: unknown): string {
  const e = err as { code?: number; message?: string }
  if (e?.code === 4001) return 'Request rejected in your wallet.'
  if (e?.code === -32002) return 'A connection request is already open in your wallet — check the extension.'
  if (e?.code === 4902) return 'That network is not added to your wallet yet.'
  if (typeof e?.message === 'string') {
    if (/insufficient funds/i.test(e.message)) return 'Insufficient ETH balance for this payment (including gas).'
    if (/user rejected/i.test(e.message)) return 'Transaction rejected in your wallet.'
    if (/chain.*not.*found|unrecognized chain/i.test(e.message)) return 'Network not recognised by your wallet.'
    return e.message
  }
  return 'Wallet request failed. Please try again.'
}

declare global {
  interface Window {
    ethereum?: EIP1193Provider & { providers?: EIP1193Provider[] }
    eip6963?: unknown
  }
}

export function detectProviders(): ProviderDetail[] {
  const found: ProviderDetail[] = []
  const push = (uuid: string, name: string, icon: string, provider: EIP1193Provider) => {
    if (!provider || found.some(f => f.uuid === uuid || f.provider === provider)) return
    found.push({ uuid, name, icon, provider })
  }
  if (typeof window !== 'undefined' && window.ethereum) {
    const legacy = window.ethereum
    const list = legacy.providers?.length ? legacy.providers : [legacy]
    list.forEach((p, i) => {
      const name = p.isMetaMask ? 'MetaMask' : p.isCoinbaseWallet ? 'Coinbase Wallet' : 'Injected Wallet'
      const icon = p.isMetaMask ? '🦊' : p.isCoinbaseWallet ? '🔵' : '⬡'
      push(`legacy-${i}`, name, icon, p)
    })
  }
  return found
}

/** EIP-6963 multi-wallet discovery: wallets announce themselves, we collect them. */
export function discoverProviders(onDetail: (d: ProviderDetail) => void): () => void {
  const handler = (event: Event) => {
    const detail = (event as CustomEvent<{ info: { uuid: string; name: string; icon: string }; provider: EIP1193Provider }>).detail
    if (detail?.provider && detail.info) onDetail({ uuid: detail.info.uuid, name: detail.info.name, icon: detail.info.icon, provider: detail.provider })
  }
  window.addEventListener('eip6963:announceProvider', handler)
  window.dispatchEvent(new Event('eip6963:requestProvider'))
  return () => window.removeEventListener('eip6963:announceProvider', handler)
}

export const providerFor = (d: ProviderDetail) => new ethers.BrowserProvider(d.provider)

export async function fetchChainAndBalance(d: ProviderDetail, account: string) {
  const bp = providerFor(d)
  const [chainIdHex, balance] = await Promise.all([
    d.provider.request({ method: 'eth_chainId' }) as Promise<string>,
    bp.getBalance(account),
  ])
  const chainId = parseInt(chainIdHex, 16)
  let ens: string | null = null
  if (chainId === 1) { try { ens = await bp.lookupAddress(account) } catch { ens = null } }
  return { chainId, balanceEth: ethers.formatEther(balance), ens }
}

export async function connectProvider(d: ProviderDetail): Promise<{ account: string; chainId: number; balanceEth: string; ens: string | null }> {
  let accounts: string[]
  try {
    accounts = await d.provider.request({ method: 'eth_requestAccounts' }) as string[]
  } catch (err) { throw new WalletError(friendlyError(err)) }
  if (!accounts?.length) throw new WalletError('No account returned by the wallet.')
  const account = ethers.getAddress(accounts[0])
  try {
    return { account, ...(await fetchChainAndBalance(d, account)) }
  } catch (err) { throw new WalletError(friendlyError(err)) }
}

/** Silent reconnect: only succeeds if the wallet is already unlocked/approved. */
export async function silentConnect(d: ProviderDetail) {
  const accounts = (await d.provider.request({ method: 'eth_accounts' })) as string[]
  if (!accounts?.length) return null
  const account = ethers.getAddress(accounts[0])
  return { account, ...(await fetchChainAndBalance(d, account)) }
}

export async function switchNetwork(d: ProviderDetail, target: WalletNetwork) {
  try {
    await d.provider.request({ method: 'wallet_switchEthereumChain', params: [{ chainId: target.hex }] })
  } catch (err) {
    const code = (err as { code?: number })?.code
    if (code !== 4902) throw new WalletError(friendlyError(err))
    await d.provider.request({
      method: 'wallet_addEthereumChain',
      params: [{ chainId: target.hex, chainName: target.name, nativeCurrency: { name: 'Ether', symbol: target.symbol, decimals: 18 }, rpcUrls: target.rpcUrls, blockExplorerUrls: [target.blockExplorer] }],
    })
  }
}

export async function signOwnershipMessage(d: ProviderDetail, account: string, networkName: string): Promise<{ message: string; signature: string }> {
  const message = [
    'Welcome to ORBIT',
    '',
    'Sign to prove you own this Ethereum wallet.',
    `Address: ${account}`,
    `Network: ${networkName}`,
    'This signature does not trigger a transaction or gas fee.',
    '',
    `Nonce: ${Math.random().toString(36).slice(2, 10)}`,
    `Issued: ${new Date().toISOString()}`,
  ].join('\n')
  try {
    const signer = await providerFor(d).getSigner()
    return { message, signature: await signer.signMessage(message) }
  } catch (err) { throw new WalletError(friendlyError(err)) }
}

/**
 * Real on-chain payment: sends ETH from the connected wallet to the merchant
 * address and waits for 1 confirmation. Returns the receipt transaction hash.
 */
export async function payWithEth(d: ProviderDetail, amountEth: string): Promise<string> {
  if (!merchantConfigured) throw new WalletError('No merchant address configured. Set VITE_MERCHANT_ADDRESS in .env.')
  const value = ethers.parseEther(amountEth)
  if (value <= 0n) throw new WalletError('Invalid payment amount.')
  const bp = providerFor(d)
  const signer = await bp.getSigner()
  const from = await signer.getAddress()
  const balance = await bp.getBalance(from)
  if (balance < value) throw new WalletError(`Insufficient balance: you have ${ethers.formatEther(balance)} ETH, need ${amountEth} ETH (+ gas).`)
  try {
    const tx = await signer.sendTransaction({ to: MERCHANT_ADDRESS, value, gasLimit: 21_000n })
    const receipt = await tx.wait(1)
    if (!receipt) throw new WalletError('Transaction was not confirmed.')
    return receipt.hash
  } catch (err) { throw new WalletError(friendlyError(err)) }
}
