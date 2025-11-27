/**
 * Centralized logger utility for production-safe logging
 * Disable in production or integrate with monitoring services (Sentry, etc.)
 */

const IS_DEV = __DEV__;
const IS_PROD = !IS_DEV;

export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

interface LogConfig {
  enableConsole: boolean;
  enableRemote: boolean;
  minLevel: LogLevel;
}

const config: LogConfig = {
  enableConsole: IS_DEV, // Only log to console in dev
  enableRemote: IS_PROD, // Send to remote service in production
  minLevel: IS_DEV ? 'debug' : 'error', // Only log errors in production
};

const logLevels: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};

class Logger {
  private shouldLog(level: LogLevel): boolean {
    return logLevels[level] >= logLevels[config.minLevel];
  }

  private formatMessage(level: LogLevel, message: string, ...args: any[]): string {
    const timestamp = new Date().toISOString();
    const formattedArgs = args.map(arg => 
      typeof arg === 'object' ? JSON.stringify(arg, null, 2) : String(arg)
    ).join(' ');
    
    return `[${timestamp}] [${level.toUpperCase()}] ${message} ${formattedArgs}`;
  }

  private sendToRemote(level: LogLevel, message: string, ...args: any[]) {
    if (!config.enableRemote) return;

    // TODO: Integrate with your monitoring service (Sentry, Bugsnag, etc.)
    // Example:
    // Sentry.captureMessage(message, { level, extra: args });
  }

  debug(message: string, ...args: any[]) {
    if (!this.shouldLog('debug')) return;
    
    if (config.enableConsole) {
      console.log(this.formatMessage('debug', message, ...args));
    }
  }

  info(message: string, ...args: any[]) {
    if (!this.shouldLog('info')) return;
    
    if (config.enableConsole) {
      console.info(this.formatMessage('info', message, ...args));
    }
    this.sendToRemote('info', message, ...args);
  }

  warn(message: string, ...args: any[]) {
    if (!this.shouldLog('warn')) return;
    
    if (config.enableConsole) {
      console.warn(this.formatMessage('warn', message, ...args));
    }
    this.sendToRemote('warn', message, ...args);
  }

  error(message: string, error?: Error | unknown, ...args: any[]) {
    if (!this.shouldLog('error')) return;
    
    const errorDetails = error instanceof Error 
      ? { message: error.message, stack: error.stack }
      : error;
    
    if (config.enableConsole) {
      console.error(this.formatMessage('error', message, errorDetails, ...args));
    }
    this.sendToRemote('error', message, errorDetails, ...args);
  }

  // API request logger
  apiRequest(method: string, url: string, data?: any) {
    this.debug(`API Request: ${method} ${url}`, data);
  }

  apiResponse(method: string, url: string, status: number, data?: any) {
    if (status >= 400) {
      this.error(`API Error: ${method} ${url} - ${status}`, undefined, data);
    } else {
      this.debug(`API Response: ${method} ${url} - ${status}`, data);
    }
  }

  apiError(method: string, url: string, error: Error) {
    this.error(`API Failed: ${method} ${url}`, error);
  }
}

export const logger = new Logger();

// Helper function to replace console.error throughout the app
export const logError = (message: string, error?: Error | unknown, context?: any) => {
  logger.error(message, error, context);
};

// Helper function to replace console.log throughout the app
export const logInfo = (message: string, ...args: any[]) => {
  logger.info(message, ...args);
};

// Helper function for debugging
export const logDebug = (message: string, ...args: any[]) => {
  logger.debug(message, ...args);
};
