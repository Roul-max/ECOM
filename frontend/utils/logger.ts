const isProd = import.meta.env.PROD;

type LogLevel = 'info' | 'warn' | 'error';

const log = (level: LogLevel, message: string, ...args: unknown[]) => {
  if (isProd && level !== 'error') return;
  const timestamp = new Date().toISOString();
  const prefix = `[${timestamp}] [${level.toUpperCase()}]`;
  if (level === 'error') console.error(prefix, message, ...args);
  else if (level === 'warn') console.warn(prefix, message, ...args);
  else console.log(prefix, message, ...args);
};

const logger = {
  info: (message: string, ...args: unknown[]) => log('info', message, ...args),
  warn: (message: string, ...args: unknown[]) => log('warn', message, ...args),
  error: (message: string, ...args: unknown[]) => log('error', message, ...args),
};

export default logger;
