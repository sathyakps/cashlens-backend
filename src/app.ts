import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { env } from './config/env';
import { readSession } from './middlewares/authSession';
import { routes } from './routes';
import { errorHandler, notFound } from './common/errors';

export function makeApp(){
  const app = express();

  app.disable('x-powered-by');

  app.use(cors({
    origin: [env.clientUrl],
    credentials: true
  }));
  app.use(express.json());
  app.use(cookieParser());

  // attach user from session if present
  app.use(readSession);

  // health
  app.get('/health', (_req, res) => res.json({ ok: true }));

  // routes
  app.use(routes);

  // 404 + error handler
  app.use(notFound);
  app.use(errorHandler);

  return app;
}
