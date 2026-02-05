export declare const SUT_CONFIG: {
    readonly CONTRACT: "0x98965474EcBeC2F532F1f780ee37b0b05F77Ca55";
    readonly NETWORK: "polygon";
    readonly CHAIN_ID: 137;
    readonly RPC_URL: "https://polygon-rpc.com";
    readonly DECIMALS: 18;
    readonly SYMBOL: "SUT";
    readonly NAME: "SuperTrust";
};
export declare const BUY_LINKS: {
    quickswap: string;
    uniswap: string;
    dexscreener: string;
};
export interface PaymentVerification {
    success: boolean;
    amount: number;
    from: string;
    to: string;
    txHash: string;
    blockNumber: number;
}
export declare class SUTPay {
    private provider;
    private walletAddress;
    constructor(walletAddress: string, rpcUrl?: string);
    /**
     * Verify a SUT payment transaction
     * @param txHash - The transaction hash to verify
     * @param expectedAmount - Optional minimum amount expected (in SUT)
     * @returns PaymentVerification object
     */
    verifyPayment(txHash: string, expectedAmount?: number): Promise<PaymentVerification>;
    /**
     * Get the current SUT balance of an address
     * @param address - The address to check
     * @returns Balance in SUT
     */
    getBalance(address: string): Promise<number>;
    /**
     * Generate a payment request message
     * @param amount - Amount in SUT
     * @param service - Optional service name
     * @returns Formatted payment request string
     */
    static generatePaymentRequest(walletAddress: string, amount: number, service?: string): string;
}
export default SUTPay;
