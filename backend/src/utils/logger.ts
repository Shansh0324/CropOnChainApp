/**
 * Simple structured logger for the backend.
 * Prefixes all messages with timestamps and log levels.
 */
const formatMessage = (level: string, message: string, ...args: unknown[]): string => {
  const timestamp = new Date().toISOString();
  return `[${timestamp}] [${level}] ${message}`;
};

export const logger = {
  info: (message: string, ...args: unknown[]): void => {
    console.log(formatMessage("INFO", message), ...args);
  },

  warn: (message: string, ...args: unknown[]): void => {
    console.warn(formatMessage("WARN", message), ...args);
  },

  error: (message: string, ...args: unknown[]): void => {
    console.error(formatMessage("ERROR", message), ...args);
  },

  debug: (message: string, ...args: unknown[]): void => {
    if (process.env.NODE_ENV === "development") {
      console.debug(formatMessage("DEBUG", message), ...args);
    }
  },
};
