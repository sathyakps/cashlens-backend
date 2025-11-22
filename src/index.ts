import { env } from './config/env';
import { makeApp } from './app';
import { logger } from './common/logger';

const app = makeApp();

app.listen(env.port, () => {
  logger.info(`API listening on http://localhost:${env.port}`);
});
