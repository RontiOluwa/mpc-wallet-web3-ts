export interface KeyShare {
    partyId: number;
    x: string;
    y: string;
    threshold: number;
    parties: number;
}

export interface RecoveryShare {
    partyId: number;
    recoveryData: string;
    share: {
        x: string;
        y: string;
    };
}

export interface WalletData {
    address: string;
    publicKey: string;
    keyShares: KeyShare[];
    recoveryShares: RecoveryShare[];
}

export interface Transaction {
    to: string;
    value: string;
    gasLimit?: number;
    nonce?: number;
    chainId?: bigint;
    data?: string;
    maxFeePerGas?: bigint | null;
    maxPriorityFeePerGas?: bigint | null;
}

export interface SharePoint {
    x: bigint;
    y: bigint;
}

export interface CreateWalletRequest {
    parties?: number;
    threshold?: number;
}

export interface SignTransactionRequest {
    transaction: Transaction;
    signingPartyIds: number[];
    walletFile: string;
}