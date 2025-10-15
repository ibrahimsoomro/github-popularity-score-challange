import './sideEffectImports';

import { shutdownHttpServer, startHttpServer } from '@api/http';
import { connectRedis } from '@infrastructure/cache/redisClient';
import { watchShutdown } from '@shared/utils/watchShutdown';

const HTTP_PORT: number = parseInt(process.env.HTTP_PORT || '50052');

const startApp = async () => {
  await connectRedis();
  await startHttpServer(HTTP_PORT);
};

startApp().catch((error) => {
  console.error(error);
  process.abort();
});

watchShutdown(async () => {
  await shutdownHttpServer();
});
