export class Logger {
  private static isDevelopment = import.meta.env.DEV;

  static log(message: string, ...args: unknown[]): void {
    if (this.isDevelopment) {
      console.log(`[${new Date().toISOString()}] ${message}`, ...args);
    }
  }

  static warn(message: string, ...args: unknown[]): void {
    if (this.isDevelopment) {
      console.warn(`[${new Date().toISOString()}] WARN: ${message}`, ...args);
    }
  }

  static error(message: string, error?: Error): void {
    if (this.isDevelopment) {
      console.error(`[${new Date().toISOString()}] ERROR: ${message}`, error);
    }
  }

  static info(message: string, ...args: unknown[]): void {
    if (this.isDevelopment) {
      console.info(`[${new Date().toISOString()}] INFO: ${message}`, ...args);
    }
  }
}