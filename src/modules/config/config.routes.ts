import { Router } from 'express';
import { bankConfigService } from './config.service';

export const configRouter = Router();

configRouter.get('/banks', (_req, res) => {
  res.json(bankConfigService.getBanks());
});
