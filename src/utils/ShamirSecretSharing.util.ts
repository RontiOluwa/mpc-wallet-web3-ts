import * as crypto from 'crypto';

export class ShamirSecretSharing {
    private threshold: number;
    private numShares: number;
    private prime: bigint;

    constructor(threshold: number, numShares: number) {
        this.threshold = threshold;
        this.numShares = numShares;
        this.prime = 2n ** 256n - 2n ** 32n - 977n; // secp256k1 field prime
    }

    private generatePolynomial(secret: string): bigint[] {
        const coefficients: bigint[] = [BigInt(secret)];

        for (let i = 1; i < this.threshold; i++) {
            const randomBytes = crypto.randomBytes(32);
            coefficients.push(BigInt('0x' + randomBytes.toString('hex')) % this.prime);
        }

        return coefficients;
    }

    private evaluatePolynomial(coefficients: bigint[], x: bigint): bigint {
        let result = 0n;
        let xPower = 1n;

        for (const coeff of coefficients) {
            result = (result + (coeff * xPower) % this.prime) % this.prime;
            xPower = (xPower * x) % this.prime;
        }

        return result;
    }

    split(secretHex: string): { x: bigint; y: bigint }[] {
        const coefficients = this.generatePolynomial(secretHex);
        const shares: { x: bigint; y: bigint }[] = [];

        for (let i = 1; i <= this.numShares; i++) {
            const x = BigInt(i);
            const y = this.evaluatePolynomial(coefficients, x);
            shares.push({ x, y });
        }

        return shares;
    }

    combine(shares: { x: bigint; y: bigint }[]): string {
        if (shares.length < this.threshold) {
            throw new Error(`Need at least ${this.threshold} shares`);
        }

        let secret = 0n;

        for (let i = 0; i < shares.length; i++) {
            let numerator = 1n;
            let denominator = 1n;

            for (let j = 0; j < shares.length; j++) {
                if (i !== j) {
                    numerator = (numerator * (0n - shares[j].x)) % this.prime;
                    denominator = (denominator * (shares[i].x - shares[j].x)) % this.prime;
                }
            }

            const lagrangeCoeff = (numerator * this.modInverse(denominator, this.prime)) % this.prime;
            secret = (secret + (shares[i].y * lagrangeCoeff) % this.prime) % this.prime;
        }

        secret = (secret % this.prime + this.prime) % this.prime;

        let secretHex = secret.toString(16);
        if (secretHex.length < 64) {
            secretHex = '0'.repeat(64 - secretHex.length) + secretHex;
        }

        return secretHex;
    }

    private modInverse(a: bigint, m: bigint): bigint {
        a = ((a % m) + m) % m;

        let [oldR, r] = [a, m];
        let [oldS, s] = [1n, 0n];

        while (r !== 0n) {
            const quotient = oldR / r;
            [oldR, r] = [r, oldR - quotient * r];
            [oldS, s] = [s, oldS - quotient * s];
        }

        if (oldR !== 1n) {
            throw new Error('Modular inverse does not exist');
        }

        return ((oldS % m) + m) % m;
    }
}
