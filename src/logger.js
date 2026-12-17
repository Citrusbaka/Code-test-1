const write = (stream, level, message, meta) => {
  stream(JSON.stringify({ level, time: new Date().toISOString(), message, ...meta }));
};

/** Minimal JSON logger: one JSON object per line, no external dependency. */
export const logger = {
  info: (message, meta = {}) => write(console.log, 'info', message, meta),
  warn: (message, meta = {}) => write(console.warn, 'warn', message, meta),
  error: (message, meta = {}) => write(console.error, 'error', message, meta),
};
