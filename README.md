# @rax-protocol/sdk

Lightweight JavaScript SDK for reading RAX vault data directly from the Base Sepolia blockchain. Uses [viem](https://viem.sh) — no backend, no API keys required.

## Installation

```bash
npm install @rax-protocol/sdk viem
```

## Quick Start

```js
import { RaxVault } from '@rax-protocol/sdk';

const vault = new RaxVault();

// Total assets under management (USDC)
const totalAssets = await vault.getTotalAssets();
console.log(`Total assets: $${totalAssets.toFixed(2)} USDC`);

// Current share price
const sharePrice = await vault.getSharePrice();
console.log(`Share price: $${sharePrice.toFixed(6)} USDC`);

// Strategy addresses
const strategies = vault.getStrategies();
console.log(strategies);
// [
//   { name: 'aave',      address: '0x54b4dF83...' },
//   { name: 'compound',  address: '0x9d95F74e...' },
//   { name: 'uniswapV3', address: '0x7425Cbe0...' },
//   { name: 'aerodrome', address: '0xC2beBA70...' },
// ]

// Per-strategy allocation breakdown
const allocations = await vault.getStrategyAllocations();
for (const s of allocations) {
  console.log(`${s.name}: $${s.assets.toFixed(2)} (${s.percentage.toFixed(1)}%)`);
}
```

## Custom RPC

```js
const vault = new RaxVault({
  rpcUrl: 'https://your-base-sepolia-rpc.example.com',
});
```

## API

### `new RaxVault(options?)`

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `rpcUrl` | `string` | `https://sepolia.base.org` | Base Sepolia RPC endpoint |
| `vaultAddress` | `string` | `0x3E6bf646b379C75d47Cf91d5569621FD0df53d78` | Vault contract address |

### `getTotalAssets() → Promise<number>`

Returns total USDC managed by the vault (human-readable, 6 decimals).

### `getSharePrice() → Promise<number>`

Returns current share price in USDC. Starts at 1.0 on vault launch and grows as yield accrues.

### `getStrategies() → { name, address }[]`

Returns the four deployed strategy adapters (no on-chain call).

### `getStrategyAllocations() → Promise<{ name, address, assets, percentage }[]>`

Returns per-strategy asset allocation. Reads on-chain share balances and converts to USDC using the current share price.

## Contract Addresses (Base Sepolia)

| Contract | Address |
|----------|---------|
| Vault | `0x3E6bf646b379C75d47Cf91d5569621FD0df53d78` |
| MockUSDC | `0x25b56942824E65B5d83BD57f54e3518CccFcd088` |
| MockRAX | `0xaa73fC3d0d549F7af46aA72E52D05109310E9ad7` |
| Staking | `0x0846e0A059BC623b492Fe00f1ea1ADa30538110b` |
| Aave Adapter | `0x54b4dF83594aCc846e96e66F61bd7E3C96974bc4` |
| Compound Adapter | `0x9d95F74e8cf7BE640563386Aa164Bc1c192E5F8A` |
| UniswapV3 Adapter | `0x7425Cbe029397F729760a41919B11FE3E9aebeE4` |
| Aerodrome Adapter | `0xC2beBA70238FAb1005625595DB8b771f2D59D9eE` |

Explorer: [sepolia.basescan.org](https://sepolia.basescan.org/address/0x3E6bf646b379C75d47Cf91d5569621FD0df53d78)

## Links

- App: [app.raxprotocol.xyz](https://app.raxprotocol.xyz)
- Docs: [docs.raxprotocol.xyz](https://docs.raxprotocol.xyz)
- X: [@raxprotocol](https://x.com/raxprotocol)
- Telegram: [t.me/raxprotocol](https://t.me/raxprotocol)

## License

MIT
