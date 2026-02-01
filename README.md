# MPC Wallet Web3 TypeScript

A Multi-Party Computation (MPC) wallet implementation using threshold cryptography for secure Web3 key management. This project demonstrates a production-grade approach to distributed key generation and signing without a single point of failure.

## Overview

This MPC wallet implementation uses threshold cryptography to split private keys across multiple parties, ensuring that no single entity has complete control over wallet funds. The wallet can sign transactions only when a threshold number of parties cooperate, providing enhanced security compared to traditional single-signature wallets.

## Features

- **Threshold Cryptography**: Implements t-of-n signature schemes where t signers are required to authorize transactions
- **Distributed Key Generation (DKG)**: Securely generates wallet keys across multiple parties without any party knowing the complete private key
- **Web3 Integration**: Full compatibility with Ethereum and EVM-compatible blockchains
- **TypeScript Implementation**: Type-safe codebase for reliability and maintainability
- **No Single Point of Failure**: Keys are split across multiple parties, eliminating single points of compromise

## Architecture

The wallet implementation consists of several key components:

- **Key Generation**: Distributed key generation protocol ensuring secure key splitting
- **Signing Protocol**: Multi-party signing mechanism that combines partial signatures
- **Web3 Provider**: Interface for blockchain interaction and transaction submission
- **Share Management**: Secure storage and retrieval of key shares

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- TypeScript knowledge
- Understanding of threshold cryptography concepts (recommended)

## Installation

```bash
# Clone the repository
git clone https://github.com/RontiOluwa/mpc-wallet-web3-ts.git
cd mpc-wallet-web3-ts

# Install dependencies
npm install

# Build the project
npm run build
```

## Project Structure

```
mpc-wallet-web3-ts/
├── src/                    # Core wallet implementation
│   ├── crypto/            # Cryptographic primitives
│   ├── protocols/         # MPC protocols (DKG, signing)
│   ├── utils/             # Utility functions
│   └── types/             # TypeScript type definitions
├── wallets/               # Wallet instances and key storage
├── tsconfig.json          # TypeScript configuration
└── package.json           # Project dependencies
```

## Usage

### Basic Wallet Creation

```typescript
import { MPCWallet } from './src';

// Initialize wallet with threshold parameters
const wallet = new MPCWallet({
  threshold: 2,      // Minimum signatures required
  totalParties: 3    // Total number of key share holders
});

// Generate distributed key shares
await wallet.generateKeys();

// Sign a transaction
const transaction = {
  to: '0x...',
  value: ethers.utils.parseEther('1.0'),
  // ... other transaction params
};

const signedTx = await wallet.signTransaction(transaction);
```

### Key Share Distribution

```typescript
// Each party receives their share
const shares = await wallet.distributeKeyShares();

// Store shares securely (example)
shares.forEach((share, index) => {
  // Implement secure storage mechanism
  secureStorage.save(`party-${index}`, share);
});
```

### Transaction Signing

```typescript
// Gather signatures from threshold number of parties
const partialSignatures = await Promise.all(
  parties.slice(0, threshold).map(party => 
    party.createPartialSignature(transaction)
  )
);

// Combine partial signatures
const fullSignature = wallet.combineSignatures(partialSignatures);

// Broadcast transaction
const txHash = await web3.eth.sendSignedTransaction(fullSignature);
```

## Security Considerations

- **Key Share Storage**: Implement secure storage mechanisms for key shares (HSM, encrypted storage, etc.)
- **Communication Channels**: Use authenticated and encrypted channels for party communication
- **Threshold Selection**: Choose appropriate threshold values based on your security model
- **Backup and Recovery**: Implement robust backup strategies for key shares
- **Party Authentication**: Verify the identity of all participating parties before signing

## Configuration

Configure the wallet parameters in your application:

```typescript
interface MPCConfig {
  threshold: number;           // Minimum signers required
  totalParties: number;        // Total number of parties
  network: 'mainnet' | 'testnet'; // Blockchain network
  rpcUrl?: string;            // Custom RPC endpoint
  chainId?: number;           // Chain ID for EIP-155
}
```

## Technical Details

### Threshold Signature Scheme

This implementation uses Shamir's Secret Sharing combined with ECDSA threshold signatures to enable:
- Distributed key generation without trusted dealer
- Partial signature generation by individual parties
- Signature aggregation to produce valid ECDSA signatures

### Cryptographic Primitives

- **Elliptic Curves**: secp256k1 (Ethereum standard)
- **Hash Functions**: Keccak-256 for Ethereum compatibility
- **Secret Sharing**: Shamir's Secret Sharing with finite field arithmetic
- **Zero-Knowledge Proofs**: For verification of correct protocol execution

## Testing

```bash
# Run unit tests
npm test

# Run integration tests
npm run test:integration

# Run with coverage
npm run test:coverage
```

## Development

```bash
# Development mode with auto-reload
npm run dev

# Lint code
npm run lint

# Format code
npm run format
```

## Contributing

Contributions are welcome! Please follow these guidelines:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## Roadmap

- [ ] Support for additional signature schemes (EdDSA, BLS)
- [ ] Mobile SDK implementation
- [ ] Hardware wallet integration
- [ ] Multi-chain support (Solana, Cosmos, etc.)
- [ ] Threshold wallet recovery mechanisms
- [ ] Enhanced monitoring and observability

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Acknowledgments

- Threshold cryptography research by Gennaro and Goldfeder
- Web3.js and Ethers.js libraries
- The broader MPC and cryptography community

## Resources

- [Threshold ECDSA](https://eprint.iacr.org/2019/114.pdf) - Research paper on threshold signatures
- [MPC Wallet Security](https://www.fireblocks.com/what-is-mpc/) - Overview of MPC wallet security
- [Shamir's Secret Sharing](https://en.wikipedia.org/wiki/Shamir%27s_Secret_Sharing) - Foundational concept

## Contact

For questions, issues, or collaboration opportunities, please open an issue on GitHub.

---

**Note**: This is a demonstration/educational implementation. For production use, ensure thorough security audits and testing.
