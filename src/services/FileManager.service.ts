import * as fs from 'fs';
import * as path from 'path';
import { CONFIG } from '../config/index';

export class FileManager {
    private walletsDir: string;

    constructor() {
        this.walletsDir = CONFIG.WALLETS_DIR;
        this.ensureWalletsDirectory();
    }

    private ensureWalletsDirectory(): void {
        if (!fs.existsSync(this.walletsDir)) {
            fs.mkdirSync(this.walletsDir, { recursive: true });
        }
    }

    async create(name: string, content: string): Promise<boolean> {
        return new Promise((resolve, reject) => {
            const filePath = path.join(this.walletsDir, `${name}.json`);

            fs.writeFile(filePath, content, (err) => {
                if (err) {
                    console.error('Error writing file:', err);
                    reject(err);
                } else {
                    console.log('File written successfully!');
                    resolve(true);
                }
            });
        });
    }

    async read(filePath: string): Promise<string> {
        return new Promise((resolve, reject) => {
            fs.readFile(`${filePath}.json`, 'utf8', (err, data) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(data);
                }
            });
        });
    }

    fileExists(name: string): boolean {
        const filePath = path.join(this.walletsDir, `${name}.json`);
        return fs.existsSync(filePath);
    }
}