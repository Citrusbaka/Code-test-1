import { startStandaloneServer } from '@apollo/server/standalone';
import { loadConfig } from './config.js';
import { loadDataSource } from './data/json-data-source.js';
import { createServer } from './server.js';
import { logger } from './logger.js';

const start = async () => {
  const config = loadConfig();
  const dataSources = loadDataSource();
  const server = createServer(config);

  const { url } = await startStandaloneServer(server, {
    listen: { port: config.port },
    context: async () => ({ dataSources }),
  });
  logger.info('Server ready', { url });

  const shutdown = async (signal) => {
    logger.info('Shutting down', { signal });
    await server.stop();
    process.exit(0);
  };
  process.once('SIGINT', () => void shutdown('SIGINT'));
  process.once('SIGTERM', () => void shutdown('SIGTERM'));
};

start().catch((error) => {
  logger.error('Failed to start server', { error: error.message });
  process.exit(1);
});
