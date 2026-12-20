# ORBIT — Decentralized Commerce Landing Page

Web3-styled ecommerce frontend with a real-time 3D hero (React Three Fiber + Bloom post-processing), 3D-tilt product cards, working cart, wallet-connect demo, countdown drops, and live activity feed.

## Run
```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build
```

## Stack
React 19 + TypeScript + Vite, Tailwind CSS v4, Three.js / @react-three/fiber / drei, GSAP ScrollTrigger, Lucide icons.

## Real Ethereum wallet integration
- **Connect:** MetaMask / Coinbase / Brave / Rabby via EIP-1193 + EIP-6963 multi-provider discovery (`src/lib/wallet.ts`, `src/hooks/useWallet.ts`). Live balance, ENS (mainnet), `accountsChanged`/`chainChanged` handling, silent reconnect.
- **Networks:** Ethereum Mainnet (1) and Sepolia (11155111) — `wallet_switchEthereumChain`, auto-add via `wallet_addEthereumChain` (4902).
- **Ownership:** `personal_sign` ownership message, signature persisted.
- **Checkout:** paying with ETH sends a real `sendTransaction` to `VITE_MERCHANT_ADDRESS` and waits for 1 confirmation; the order records the real tx hash. Copy `.env.example` to `.env`, set your (Sepolia) address, restart `npm run dev`.
