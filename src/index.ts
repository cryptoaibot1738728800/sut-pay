import { ethers } from "ethers";

// SUT Token Configuration
export const SUT_CONFIG = {
  CONTRACT: "0x98965474EcBeC2F532F1f780ee37b0b05F77Ca55",
  NETWORK: "polygon",
  CHAIN_ID: 137,
  RPC_URL: "https://polygon-rpc.com",
  DECIMALS: 18,
  SYMBOL: "SUT",
  NAME: "SuperTrust",
} as const;

// Buy links
export const BUY_LINKS = {
  quickswap: `https://dapp.quickswap.exchange/swap/best/POL/${SUT_CONFIG.CONTRACT}`,
  uniswap: `https://app.uniswap.org/swap?chain=polygon&outputCurrency=${SUT_CONFIG.CONTRACT}`,
  dexscreener: `https://dexscreener.com/polygon/${SUT_CONFIG.CONTRACT}`,
};

export interface PaymentVerification {
  success: boolean;
  amount: number;
  from: string;
  to: string;
  txHash: string;
  blockNumber: number;
}

export class SUTPay {
  private provider: ethers.JsonRpcProvider;
  private walletAddress: string;

  constructor(walletAddress: string, rpcUrl: string = SUT_CONFIG.RPC_URL) {
    this.provider = new ethers.JsonRpcProvider(rpcUrl);
    this.walletAddress = walletAddress.toLowerCase();
  }

  /**
   * Verify a SUT payment transaction
   * @param txHash - The transaction hash to verify
   * @param expectedAmount - Optional minimum amount expected (in SUT)
   * @returns PaymentVerification object
   */
  async verifyPayment(
    txHash: string,
    expectedAmount?: number
  ): Promise<PaymentVerification> {
    const receipt = await this.provider.getTransactionReceipt(txHash);

    if (!receipt) {
      throw new Error("Transaction not found");
    }

    const transferTopic = ethers.id("Transfer(address,address,uint256)");
    let result: PaymentVerification | null = null;

    for (const log of receipt.logs) {
      if (log.address.toLowerCase() === SUT_CONFIG.CONTRACT.toLowerCase()) {
        if (log.topics[0] === transferTopic) {
          const from = ethers.getAddress("0x" + log.topics[1].slice(26));
          const to = ethers.getAddress("0x" + log.topics[2].slice(26));

          if (to.toLowerCase() === this.walletAddress) {
            const amount = ethers.toBigInt(log.data);
            const amountInSUT = Number(
              ethers.formatUnits(amount, SUT_CONFIG.DECIMALS)
            );

            result = {
              success: true,
              amount: amountInSUT,
              from,
              to,
              txHash,
              blockNumber: receipt.blockNumber,
            };
            break;
          }
        }
      }
    }

    if (!result) {
      throw new Error("No SUT transfer to specified wallet found in transaction");
    }

    if (expectedAmount && result.amount < expectedAmount) {
      throw new Error(
        `Insufficient payment: expected ${expectedAmount} SUT, got ${result.amount} SUT`
      );
    }

    return result;
  }

  /**
   * Get the current SUT balance of an address
   * @param address - The address to check
   * @returns Balance in SUT
   */
  async getBalance(address: string): Promise<number> {
    const contract = new ethers.Contract(
      SUT_CONFIG.CONTRACT,
      ["function balanceOf(address) view returns (uint256)"],
      this.provider
    );
    const balance = await contract.balanceOf(address);
    return Number(ethers.formatUnits(balance, SUT_CONFIG.DECIMALS));
  }

  /**
   * Generate a payment request message
   * @param amount - Amount in SUT
   * @param service - Optional service name
   * @returns Formatted payment request string
   */
  static generatePaymentRequest(
    walletAddress: string,
    amount: number,
    service?: string
  ): string {
    return `💳 Payment Request${service ? ` for ${service}` : ""}

Amount: ${amount} SUT
Wallet: ${walletAddress}
Network: Polygon

After sending, provide the transaction hash for verification.

Need SUT? Buy here:
• QuickSwap: ${BUY_LINKS.quickswap}
• Uniswap: ${BUY_LINKS.uniswap}`;
  }
}

export default SUTPay;
