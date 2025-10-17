import { Request, Response, NextFunction } from 'express';
import { CreateWalletRequest, SignTransactionRequest } from '../types';
import { AppError } from './error.middleware';

export const validateCreateWallet = (
    req: Request,
    res: Response,
    next: NextFunction
): void => {
    // Check if body exists
    if (!req.body || Object.keys(req.body).length === 0) {
        // If no body provided, use defaults - this is valid for wallet creation
        next();
        return;
    }

    const { parties, threshold } = req.body as CreateWalletRequest;

    if (parties !== undefined && (parties < 2 || parties > 10)) {
        throw new AppError('Parties must be between 2 and 10', 400);
        return;
    }

    if (threshold !== undefined && parties !== undefined && threshold > parties) {
        throw new AppError('Threshold cannot be greater than parties', 400);
        return;
    }

    if (threshold !== undefined && threshold < 2) {
        throw new AppError('Threshold must be at least 2', 400);
        return;
    }

    next();
};

export const validateSignTransaction = (
    req: Request,
    res: Response,
    next: NextFunction
): void => {
    // Check if body exists
    if (!req.body || Object.keys(req.body).length === 0) {
        res.status(400).json({
            error: 'Request body is required'
        });
        return;
    }

    const { walletFile } = req.body as SignTransactionRequest;

    const transaction = {
        to: '0x58A2707FbA682c5B4157fFff1A6DF7D38a90Acf4',
        value: '0.001',
        gasLimit: 21000
    };

    const signingPartyIds = [1, 2];

    if (!transaction || !transaction.to) {
        throw new AppError('Transaction with "to" address is required', 400);
    }

    if (!transaction.value) {
        throw new AppError('Transaction value is required', 400);
    }

    if (!signingPartyIds || !Array.isArray(signingPartyIds) || signingPartyIds.length === 0) {
        throw new AppError('Signing party IDs array is required', 400);
    }

    if (!walletFile) {
        throw new AppError('Wallet file name is required', 400);
    }

    next();
};