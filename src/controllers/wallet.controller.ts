import { Request, Response } from 'express';
import { MPCWalletService } from '../services/MPCWallet.service'
import { CreateWalletRequest, SignTransactionRequest } from '../types/index';

export class WalletController {
    private mpcWalletService: MPCWalletService;

    constructor() {
        this.mpcWalletService = new MPCWalletService();
    }

    createWallet = async (req: Request, res: Response): Promise<void> => {
        try {
            const { parties = 3, threshold = 2 } = req.body as CreateWalletRequest;

            console.log(`Creating wallet with ${parties} parties and threshold ${threshold}`);

            const wallet = await this.mpcWalletService.createWallet(parties, threshold);

            res.status(201).json({
                success: true,
                message: 'Wallet created successfully',
                data: {
                    address: wallet.address,
                    publicKey: wallet.publicKey,
                    totalShares: wallet.keyShares.length,
                    threshold: wallet.keyShares[0].threshold,
                    walletFile: `${wallet.address.slice(-5)}.json`
                }
            });
        } catch (error) {
            console.error('Error creating wallet:', error);
            throw error;
        }
    };

    signTransaction = async (req: Request, res: Response): Promise<void> => {
        try {
            const { walletFile } = req.body as SignTransactionRequest;
            const transaction = {
                to: '0x58A2707FbA682c5B4157fFff1A6DF7D38a90Acf4',
                value: '0.001',
                gasLimit: 21000
            };
            const signingPartyIds = [1, 2];

            console.log(`Signing transaction with parties: ${signingPartyIds.join(', ')}`);

            const result = await this.mpcWalletService.signTransaction(
                transaction,
                signingPartyIds,
                walletFile
            );

            res.status(200).json({
                success: true,
                message: 'Transaction signed and broadcasted successfully',
                data: {
                    transactionHash: result.hash,
                    blockNumber: result.blockNumber
                }
            });
        } catch (error) {
            console.error('Error signing transaction:', error);
            throw error;
        }
    };

    healthCheck = (req: Request, res: Response): void => {
        res.status(200).json({
            success: true,
            message: 'MPC Wallet API is running',
            timestamp: new Date().toISOString()
        });
    };
}
