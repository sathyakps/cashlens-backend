import { Router } from 'express';
import { authRouter } from './modules/auth/auth.routes';
import { configRouter } from './modules/config/config.routes';
import { sheetsRoutes } from './modules/google/sheets.routes';

export const routes = Router();

routes.use('/auth', authRouter);
routes.use('/api/config', configRouter);
routes.use('/api/google', sheetsRoutes);

// sample
routes.get('/api/hello', (req, res) => {
  if (!req.user) return res.status(401).send('Unauthorized');
  res.json({ message: `Hello, ${req.user.name}!` });
});
