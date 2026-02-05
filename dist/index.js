"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SUTPay = exports.BUY_LINKS = exports.SUT_CONFIG = void 0;
const ethers_1 = require("ethers");
// SUT Token Configuration
exports.SUT_CONFIG = {
    CONTRACT: "0x98965474EcBeC2F532F1f780ee37b0b05F77Ca55",
    NETWORK: "polygon",
    CHAIN_ID: 137,
    RPC_URL: "https://polygon-rpc.com",
    DECIMALS: 18,
    SYMBOL: "SUT",
    NAME: "SuperTrust",
};
// Buy links
exports.BUY_LINKS = {
    quickswap: `https://dapp.quickswap.exchange/swap/best/POL/${exports.SUT_CONFIG.CONTRACT}`,
    uniswap: `https://app.uniswap.org/swap?chain=polygon&outputCurrency=${exports.SUT_CONFIG.CONTRACT}`,
    dexscreener: `https://dexscreener.com/polygon/${exports.SUT_CONFIG.CONTRACT}`,
};
class SUTPay {
    constructor(walletAddress, rpcUrl = exports.SUT_CONFIG.RPC_URL) {
        this.provider = new ethers_1.ethers.JsonRpcProvider(rpcUrl);
        this.walletAddress = walletAddress.toLowerCase();
    }
    /**
     * Verify a SUT payment transaction
     * @param txHash - The transaction hash to verify
     * @param expectedAmount - Optional minimum amount expected (in SUT)
     * @returns PaymentVerification object
     */
    async verifyPayment(txHash, expectedAmount) {
        const receipt = await this.provider.getTransactionReceipt(txHash);
        if (!receipt) {
            throw new Error("Transaction not found");
        }
        const transferTopic = ethers_1.ethers.id("Transfer(address,address,uint256)");
        let result = null;
        for (const log of receipt.logs) {
            if (log.address.toLowerCase() === exports.SUT_CONFIG.CONTRACT.toLowerCase()) {
                if (log.topics[0] === transferTopic) {
                    const from = ethers_1.ethers.getAddress("0x" + log.topics[1].slice(26));
                    const to = ethers_1.ethers.getAddress("0x" + log.topics[2].slice(26));
                    if (to.toLowerCase() === this.walletAddress) {
                        const amount = ethers_1.ethers.toBigInt(log.data);
                        const amountInSUT = Number(ethers_1.ethers.formatUnits(amount, exports.SUT_CONFIG.DECIMALS));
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
            throw new Error(`Insufficient payment: expected ${expectedAmount} SUT, got ${result.amount} SUT`);
        }
        return result;
    }
    /**
     * Get the current SUT balance of an address
     * @param address - The address to check
     * @returns Balance in SUT
     */
    async getBalance(address) {
        const contract = new ethers_1.ethers.Contract(exports.SUT_CONFIG.CONTRACT, ["function balanceOf(address) view returns (uint256)"], this.provider);
        const balance = await contract.balanceOf(address);
        return Number(ethers_1.ethers.formatUnits(balance, exports.SUT_CONFIG.DECIMALS));
    }
    /**
     * Generate a payment request message
     * @param amount - Amount in SUT
     * @param service - Optional service name
     * @returns Formatted payment request string
     */
    static generatePaymentRequest(walletAddress, amount, service) {
        return `💳 Payment Request${service ? ` for ${service}` : ""}

Amount: ${amount} SUT
Wallet: ${walletAddress}
Network: Polygon

After sending, provide the transaction hash for verification.

Need SUT? Buy here:
• QuickSwap: ${exports.BUY_LINKS.quickswap}
• Uniswap: ${exports.BUY_LINKS.uniswap}`;
    }
}
exports.SUTPay = SUTPay;
exports.default = SUTPay;
