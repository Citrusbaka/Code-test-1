/** Base class for errors the application raises deliberately. */
export class AppError extends Error {
  constructor(message, { code, cause } = {}) {
    super(message, { cause });
    this.name = new.target.name;
    this.code = code;
  }
}

/** Raised at startup when an environment variable is missing or invalid. */
export class ConfigError extends AppError {
  constructor(message, options) {
    super(message, { code: 'CONFIG_ERROR', ...options });
  }
}
