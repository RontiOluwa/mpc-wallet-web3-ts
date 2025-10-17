import { config } from 'dotenv';

config();

export const CONFIG = {
    PORT: process.env.PORT || 3000,
    NODE_ENV: process.env.NODE_ENV || 'development',
    RPC_URL: process.env.RPC_URL || 'https://polygon-amoy-bor-rpc.publicnode.com',
    WALLETS_DIR: './wallets'
};