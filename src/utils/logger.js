import config from '../config.js';

const LOG_LEVELS = { debug: 0, info: 1, warn: 2, error: 3 };
const currentLevel = LOG_LEVELS[config.get('logger.level') || 'info'];

const logs = [];

const shouldLog = (level) => LOG_LEVELS[level] >= currentLevel;

export const logger = {
  info: (message) => {
    if (!shouldLog('info')) return;
    const log = `[INFO] ${new Date().toISOString()} - ${message}`;
    logs.push(log);
    console.log(log);
  },
  error: (message, error) => {
    if (!shouldLog('error')) return;
    const log = `[ERROR] ${new Date().toISOString()} - ${message}${error ? `: ${error.message}` : ''}`;
    logs.push(log);
    console.error(log);
  },
  warn: (message) => {
    if (!shouldLog('warn')) return;
    const log = `[WARN] ${new Date().toISOString()} - ${message}`;
    logs.push(log);
    console.warn(log);
  },
  debug: (message) => {
    if (!shouldLog('debug')) return;
    const log = `[DEBUG] ${new Date().toISOString()} - ${message}`;
    logs.push(log);
    console.log(log);
  },
  getLogs: () => [...logs]
};

export default logger;