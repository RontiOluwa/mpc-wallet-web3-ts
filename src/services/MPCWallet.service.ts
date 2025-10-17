import { ethers } from 'ethers';
import * as crypto from 'crypto';
import { ShamirSecretSharing } from '../utils/ShamirSecretSharing.util';
import { FileManager } from './FileManager.service';
import { WalletData, Transaction, KeyShare, RecoveryShare } from '../types/index';
import { CONFIG } from '../config/index';
import { AppError } from '../middlewares/error.middleware';


export class MPCWalletService {
    private provider: ethers.JsonRpcProvider;
    private fileManager: FileManager;

    constructor() {
        this.provider = new ethers.JsonRpcProvider(CONFIG.RPC_URL);
        this.fileManager = new FileManager();
    }

    async createWallet(parties: number = 3, threshold: number = 2): Promise<WalletData> {
        const wallet = await this.performMPCKeyGen(parties, threshold);

        try {
            await this.fileManager.create(
                wallet.address.slice(-5),
                JSON.stringify(wallet, (_, value) =>
                    typeof value === 'bigint' ? value.toString() : value
                )
            );

            return wallet;
        } catch (error) {
            throw new AppError('Error creating wallet:' + error, 400)
        }
    }

    private async performMPCKeyGen(parties: number, threshold: number): Promise<WalletData> {
        try {
            const wallet = ethers.Wallet.createRandom();
            const address = wallet.address;
            const publicKey = wallet.publicKey;

            const sss = new ShamirSecretSharing(threshold, parties);
            const shares = sss.split(wallet.privateKey);

            const keyShares: KeyShare[] = shares.map((share, idx) => ({
                partyId: idx + 1,
                x: share.x.toString(),
                y: share.y.toString(),
                threshold,
                parties
            }));

            const recoveryShares: RecoveryShare[] = shares.map((share, idx) => ({
                partyId: idx + 1,
                recoveryData: crypto.randomBytes(32).toString('hex'),
                share: {
                    x: share.x.toString(),
                    y: share.y.toString()
                }
            }));

            return {
                address,
                publicKey,
                keyShares,
                recoveryShares
            };
        } catch (error) {
            throw new AppError('Error in MPC key generation:' + error, 400)
        }
    }

    async signTransaction(
        transaction: Transaction,
        signingPartyIds: number[],
        file: string
    ): Promise<{ hash: string; blockNumber?: number }> {
        console.log('\n=== SIGNING TRANSACTION WITH MPC ===');

        const walletData = await this.fileManager.read(`${CONFIG.WALLETS_DIR}/${file}`);
        const wallet: WalletData = JSON.parse(walletData);

        if (!wallet.keyShares) {
            throw new AppError('Wallet not created', 400)
        }

        if (signingPartyIds.length < wallet.keyShares[0].threshold) {
            throw new AppError(`Need at least ${wallet.keyShares[0].threshold} parties`, 400);
        }

        console.log('\n=== RECONSTRUCTING PRIVATE KEY FROM SHARES ===');

        const selectedShares = signingPartyIds.map(id => {
            const share = wallet.keyShares.find(s => s.partyId === id);
            if (!share) {
                throw new AppError(`Share for party ${id} not found`, 400);
            }
            console.log(`Using share from Party ${id}`);
            return {
                x: BigInt(share.x),
                y: BigInt(share.y)
            };
        });

        const sss = new ShamirSecretSharing(
            wallet.keyShares[0].threshold,
            wallet.keyShares.length
        );
        const reconstructedPrivateKey = sss.combine(selectedShares);

        console.log('Private key reconstructed successfully');
        console.log('Reconstructed key (first 10 chars):', '0x' + reconstructedPrivateKey.substring(0, 10) + '...');

        const signedTx = await this.getTransactionHash(
            wallet.address,
            transaction,
            reconstructedPrivateKey
        );

        const parsedTx = ethers.Transaction.from(signedTx);
        if (parsedTx.from?.toLowerCase() !== wallet.address.toLowerCase()) {
            throw new AppError(`Signature verification failed! Expected ${wallet.address} but got ${parsedTx.from}`, 400);
        }

        console.log('\n=== BROADCASTING TRANSACTION ===');

        const txResponse = await this.provider.broadcastTransaction(signedTx);
        console.log('Transaction hash:', txResponse.hash);
        console.log('✓ Transaction broadcasted successfully');

        console.log('\nWaiting for confirmation...');
        const receipt = await txResponse.wait(1);
        console.log('Transaction confirmed in block:', receipt?.blockNumber);

        return {
            hash: txResponse.hash,
            blockNumber: receipt?.blockNumber
        };
    }

    private async getTransactionHash(
        address: string,
        transaction: Transaction,
        reconstructedPrivateKey: string
    ): Promise<string> {
        const network = await this.provider.getNetwork();
        const nonce = await this.provider.getTransactionCount(address, 'latest');
        const feeData = await this.provider.getFeeData();

        const tx = {
            to: transaction.to,
            value: ethers.parseEther(transaction.value || '0'),
            gasLimit: transaction.gasLimit || 21000n,
            nonce: transaction.nonce !== undefined ? transaction.nonce : nonce,
            chainId: transaction.chainId || network.chainId,
            data: transaction.data || '0x',
            type: 2,
            maxFeePerGas: transaction.maxFeePerGas || feeData.maxFeePerGas,
            maxPriorityFeePerGas: transaction.maxPriorityFeePerGas || feeData.maxPriorityFeePerGas
        };

        let reconstructedWallet: ethers.Wallet;
        try {
            reconstructedWallet = new ethers.Wallet('0x' + reconstructedPrivateKey, this.provider);
            console.log('\n=== ADDRESS VERIFICATION ===');
            console.log('Expected address:', address);
            console.log('Reconstructed address:', reconstructedWallet.address);
            console.log('Addresses match:', reconstructedWallet.address.toLowerCase() === address.toLowerCase());

            if (reconstructedWallet.address.toLowerCase() !== address.toLowerCase()) {
                throw new AppError('Reconstructed wallet address does not match original! Key reconstruction failed.', 400);
            }

            console.log('✓ Address verification successful');
        } catch (error) {
            console.error('Error reconstructing wallet:', error);
            throw new AppError('Failed to reconstruct wallet from shares', 400);
        }

        console.log('\n=== SIGNING TRANSACTION ===');

        let signedTx: string;
        try {
            signedTx = await reconstructedWallet.signTransaction(tx);
            console.log('✓ Transaction signed successfully');
            return signedTx;
        } catch (error) {
            throw new AppError('Error signing transaction:' + error, 400);
        }
    }
}