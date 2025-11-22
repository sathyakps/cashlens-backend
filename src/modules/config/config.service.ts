import fs from 'fs';
import path from 'path';

export type BankCatalogItem = any;

export class BankConfigService {
  private banks: BankCatalogItem[] = [];

  constructor() {
    const p = path.resolve(__dirname, '../../config/banks.catalog.json');
    const raw = fs.readFileSync(p, 'utf-8');
    this.banks = JSON.parse(raw);
  }

  getBanks(): BankCatalogItem[] {
    return this.banks;
  }
}

export const bankConfigService = new BankConfigService();
