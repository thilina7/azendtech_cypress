type LogLevel = 'DEBUG' | 'INFO' | 'WARN' | 'ERROR';

/**
 * Lightweight logging utility with ISO-8601 timestamps.
 * Logs to console only (Cypress runs in browser — no fs access).
 */
export class Logger {
  private static minLevel: LogLevel = 'INFO';
  private static readonly levels: Record<LogLevel, number> = {
    DEBUG: 0,
    INFO: 1,
    WARN: 2,
    ERROR: 3,
  };

  static configure(options?: { minLevel?: LogLevel }): void {
    if (options?.minLevel) {
      Logger.minLevel = options.minLevel;
    }
  }

  static debug(message: string): void {
    Logger.log('DEBUG', message);
  }

  static info(message: string): void {
    Logger.log('INFO', message);
  }

  static warn(message: string): void {
    Logger.log('WARN', message);
  }

  static error(message: string): void {
    Logger.log('ERROR', message);
  }

  private static log(level: LogLevel, message: string): void {
    if (Logger.levels[level] < Logger.levels[Logger.minLevel]) return;
    const timestamp = new Date().toISOString();
    const formatted = `[${timestamp}] [${level}] ${message}`;
    Cypress.log({ name: level, message: formatted });
  }
}
