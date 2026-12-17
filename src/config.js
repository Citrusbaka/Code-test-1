import { ConfigError } from './errors.js';

export const DEFAULT_PORT = 4000;

const parsePort = (rawPort) => {
  if (rawPort === undefined || String(rawPort).trim() === '') {
    return DEFAULT_PORT;
  }
  const port = Number(rawPort);
  if (!Number.isInteger(port) || port < 0 || port > 65535) {
    throw new ConfigError(`PORT must be an integer between 0 and 65535, received "${rawPort}".`);
  }
  return port;
};

/** Reads and validates every environment variable the application needs. Fails fast on bad config. */
export const loadConfig = (env = process.env) => {
  const authToken = env.AUTH_TOKEN?.trim();
  if (!authToken) {
    throw new ConfigError('AUTH_TOKEN is not set. Copy .env.example to .env and set a token.');
  }
  return { authToken, port: parsePort(env.PORT) };
};
