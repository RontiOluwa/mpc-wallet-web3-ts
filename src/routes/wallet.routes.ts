import { Router } from 'express';
import { WalletController } from '../controllers/wallet.controller';
import { validateCreateWallet, validateSignTransaction } from '../middlewares/validation.middleware';
import { asyncHandler } from '../middlewares/error.middleware';

const router = Router();
const walletController = new WalletController();

router.get('/health', walletController.healthCheck);

router.post(
    '/create',
    validateCreateWallet,
    asyncHandler(walletController.createWallet)
);

router.post(
    '/sign',
    validateSignTransaction,
    asyncHandler(walletController.signTransaction)
);

export default router;