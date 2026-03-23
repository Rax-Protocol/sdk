/**
 * @rax-protocol/sdk
 * Lightweight JavaScript SDK for reading RAX vault data on-chain.
 * Uses viem — no backend required.
 */

import { createPublicClient, http, formatUnits } from 'viem';
import { baseSepolia } from 'viem/chains';

// ── Contract Addresses ────────────────────────────────────────────────────────

export const ADDRESSES = {
  vault:     '0x3E6bf646b379C75d47Cf91d5569621FD0df53d78',
  usdc:      '0x25b56942824E65B5d83BD57f54e3518CccFcd088',
  rax:       '0xaa73fC3d0d549F7af46aA72E52D05109310E9ad7',
  staking:   '0x0846e0A059BC623b492Fe00f1ea1ADa30538110b',
  strategies: {
    aave:      '0x54b4dF83594aCc846e96e66F61bd7E3C96974bc4',
    compound:  '0x9d95F74e8cf7BE640563386Aa164Bc1c192E5F8A',
    uniswapV3: '0x7425Cbe029397F729760a41919B11FE3E9aebeE4',
    aerodrome: '0xC2beBA70238FAb1005625595DB8b771f2D59D9eE',
  },
};

// ── ABI (minimal read-only subset) ───────────────────────────────────────────

const VAULT_ABI = [
  {
    name: 'totalAssets',
    type: 'function',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ name: '', type: 'uint256' }],
  },
  {
    name: 'getSharePrice',
    type: 'function',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ name: '', type: 'uint256' }],
  },
  {
    name: 'convertToAssets',
    type: 'function',
    stateMutability: 'view',
    inputs: [{ name: 'shares', type: 'uint256' }],
    outputs: [{ name: '', type: 'uint256' }],
  },
  {
    name: 'convertToShares',
    type: 'function',
    stateMutability: 'view',
    inputs: [{ name: 'assets', type: 'uint256' }],
    outputs: [{ name: '', type: 'uint256' }],
  },
  {
    name: 'balanceOf',
    type: 'function',
    stateMutability: 'view',
    inputs: [{ name: 'account', type: 'address' }],
    outputs: [{ name: '', type: 'uint256' }],
  },
];

// ── RaxVault class ────────────────────────────────────────────────────────────

export class RaxVault {
  /**
   * @param {object} [options]
   * @param {string} [options.rpcUrl] - Custom RPC URL (defaults to public Base Sepolia RPC)
   * @param {string} [options.vaultAddress] - Override vault address
   */
  constructor(options = {}) {
    this.vaultAddress = options.vaultAddress || ADDRESSES.vault;
    this.client = createPublicClient({
      chain: baseSepolia,
      transport: http(options.rpcUrl || 'https://sepolia.base.org'),
    });
  }

  /**
   * Total USDC assets held by the vault (human-readable, 6 decimals).
   * @returns {Promise<number>}
   */
  async getTotalAssets() {
    const raw = await this.client.readContract({
      address: this.vaultAddress,
      abi: VAULT_ABI,
      functionName: 'totalAssets',
    });
    return Number(formatUnits(raw, 6));
  }

  /**
   * Share price in USDC (human-readable, 6 decimals).
   * On vault initialisation this is 1.0; grows as yield accrues.
   * @returns {Promise<number>}
   */
  async getSharePrice() {
    const raw = await this.client.readContract({
      address: this.vaultAddress,
      abi: VAULT_ABI,
      functionName: 'getSharePrice',
    });
    return Number(formatUnits(raw, 6));
  }

  /**
   * Strategy addresses and names used by the vault.
   * Returns static config — no on-chain read required.
   * @returns {{ name: string, address: string }[]}
   */
  getStrategies() {
    return Object.entries(ADDRESSES.strategies).map(([name, address]) => ({
      name,
      address,
    }));
  }

  /**
   * Strategy allocations as a percentage of total assets.
   * Derives from on-chain share balances: each strategy's share of
   * convertToAssets across all strategies.
   *
   * Note: This method calls convertToAssets for each strategy address.
   * The vault must expose per-strategy share balances for accurate results.
   * If the vault contract does not split balances by strategy, values will
   * be equal — use getStrategies() for address mapping in that case.
   *
   * @returns {Promise<{ name: string, address: string, assets: number, percentage: number }[]>}
   */
  async getStrategyAllocations() {
    const strategies = this.getStrategies();
    const totalAssets = await this.getTotalAssets();

    // Read each strategy's vault share balance, then convert to assets
    const balances = await Promise.all(
      strategies.map(({ address }) =>
        this.client
          .readContract({
            address: this.vaultAddress,
            abi: VAULT_ABI,
            functionName: 'balanceOf',
            args: [address],
          })
          .then((raw) => Number(formatUnits(raw, 6)))
          .catch(() => 0)
      )
    );

    const sharePrice = await this.getSharePrice();

    return strategies.map(({ name, address }, i) => {
      const assets = balances[i] * sharePrice;
      const percentage = totalAssets > 0 ? (assets / totalAssets) * 100 : 0;
      return { name, address, assets, percentage };
    });
  }
}

export default RaxVault;
