// ============================================================================
// CAMPUS RIDE — STRUCTURED LOGGING
// Production-ready logging with context enrichment, levels, and transport hooks
// ============================================================================

export type LogLevel = "debug" | "info" | "warn" | "error" | "fatal";

export interface LogContext {
  requestId?: string;
  userId?: string;
  userRole?: string;
  ip?: string;
  userAgent?: string;
  path?: string;
  method?: string;
  durationMs?: number;
  statusCode?: number;
  [key: string]: unknown;
}

export interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  context: LogContext;
  error?: {
    name: string;
    message: string;
    stack?: string;
  };
}

class Logger {
  private minLevel: LogLevel;
  private transports: LogTransport[] = [];

  private levels: Record<LogLevel, number> = {
    debug: 0,
    info: 1,
    warn: 2,
    error: 3,
    fatal: 4,
  };

  constructor(minLevel: LogLevel = "info") {
    this.minLevel = minLevel;
    // Default console transport
    this.addTransport(new ConsoleTransport());
  }

  setMinLevel(level: LogLevel) {
    this.minLevel = level;
  }

  addTransport(transport: LogTransport) {
    this.transports.push(transport);
  }

  removeTransport(transport: LogTransport) {
    const idx = this.transports.indexOf(transport);
    if (idx >= 0) this.transports.splice(idx, 1);
  }

  private shouldLog(level: LogLevel): boolean {
    return this.levels[level] >= this.levels[this.minLevel];
  }

  private async log(level: LogLevel, message: string, context: LogContext = {}, error?: Error) {
    if (!this.shouldLog(level)) return;

    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      message,
      context: this.sanitizeContext(context),
      error: error ? { name: error.name, message: error.message, stack: error.stack } : undefined,
    };

    await Promise.all(this.transports.map((t) => t.write(entry).catch(() => {})));
  }

  private sanitizeContext(context: LogContext): LogContext {
    const sanitized = { ...context };
    // Remove sensitive fields
    const sensitiveKeys = ["password", "token", "secret", "key", "authorization", "cookie"];
    for (const key of Object.keys(sanitized)) {
      if (sensitiveKeys.some((k) => key.toLowerCase().includes(k))) {
        sanitized[key] = "[REDACTED]";
      }
    }
    return sanitized;
  }

  debug(message: string, context?: LogContext) {
    return this.log("debug", message, context);
  }

  info(message: string, context?: LogContext) {
    return this.log("info", message, context);
  }

  warn(message: string, context?: LogContext) {
    return this.log("warn", message, context);
  }

  error(message: string, context?: LogContext, error?: Error) {
    return this.log("error", message, context, error);
  }

  fatal(message: string, context?: LogContext, error?: Error) {
    return this.log("fatal", message, context, error);
  }

  // Helper for request logging
  request(context: LogContext & { method: string; path: string; statusCode: number; durationMs: number }) {
    const level: LogLevel = context.statusCode >= 500 ? "error" : context.statusCode >= 400 ? "warn" : "info";
    this.log(level, `${context.method} ${context.path} ${context.statusCode} ${context.durationMs}ms`, context);
  }
}

interface LogTransport {
  write(entry: LogEntry): Promise<void>;
}

class ConsoleTransport implements LogTransport {
  private colors = {
    debug: "\x1b[36m", // cyan
    info: "\x1b[32m", // green
    warn: "\x1b[33m", // yellow
    error: "\x1b[31m", // red
    fatal: "\x1b[35m", // magenta
    reset: "\x1b[0m",
  };

  async write(entry: LogEntry): Promise<void> {
    const color = this.colors[entry.level] || "";
    const reset = this.colors.reset;
    const contextStr = Object.keys(entry.context).length
      ? ` ${JSON.stringify(entry.context, null, 2)}`
      : "";

    const logLine = `${color}[${entry.timestamp}] [${entry.level.toUpperCase()}]${reset} ${entry.message}${contextStr}`;

    if (entry.level === "error" || entry.level === "fatal") {
      console.error(logLine);
      if (entry.error) console.error(entry.error.stack);
    } else {
      console.log(logLine);
    }
  }
}

// Production: Add transports for external services (Sentry, DataDog, etc.)
export function createSentryTransport(): LogTransport {
  return {
    async write(entry: LogEntry) {
      if (entry.level === "error" || entry.level === "fatal") {
        // Sentry.captureException(entry.error ?? new Error(entry.message), { extra: entry.context });
      }
    },
  };
}

export function createDataDogTransport(): LogTransport {
  return {
    async write(entry: LogEntry) {
      // await fetch("https://http-intake.logs.datadoghq.com/v1/input/...", {
      //   method: "POST",
      //   body: JSON.stringify(entry),
      // });
    },
  };
}

// Singleton logger instance
export const logger = new Logger(process.env.NODE_ENV === "production" ? "info" : "debug");

// Convenience helpers
export function createChildLogger(baseContext: LogContext) {
  return {
    debug: (msg: string, ctx?: LogContext) => logger.debug(msg, { ...baseContext, ...ctx }),
    info: (msg: string, ctx?: LogContext) => logger.info(msg, { ...baseContext, ...ctx }),
    warn: (msg: string, ctx?: LogContext) => logger.warn(msg, { ...baseContext, ...ctx }),
    error: (msg: string, ctx?: LogContext, err?: Error) => logger.error(msg, { ...baseContext, ...ctx }, err),
    fatal: (msg: string, ctx?: LogContext, err?: Error) => logger.fatal(msg, { ...baseContext, ...ctx }, err),
    request: (ctx: LogContext & { method: string; path: string; statusCode: number; durationMs: number }) => {
      const level: LogLevel = ctx.statusCode >= 500 ? "error" : ctx.statusCode >= 400 ? "warn" : "info";
      const message = `${ctx.method} ${ctx.path} ${ctx.statusCode} ${ctx.durationMs}ms`;
      if (level === "error") logger.error(message, { ...baseContext, ...ctx });
      else if (level === "warn") logger.warn(message, { ...baseContext, ...ctx });
      else logger.info(message, { ...baseContext, ...ctx });
    },
  };
}

// Middleware helper for request logging
export async function logRequest(
  request: Request,
  handler: () => Promise<Response>,
  context: LogContext = {}
): Promise<Response> {
  const start = Date.now();
  const requestId = crypto.randomUUID();
  const childLogger = createChildLogger({ ...context, requestId });

  childLogger.info(`${request.method} ${new URL(request.url).pathname} started`);

  try {
    const response = await handler();
    const durationMs = Date.now() - start;
    childLogger.request({
      method: request.method,
      path: new URL(request.url).pathname,
      statusCode: response.status,
      durationMs,
      requestId,
      ...context,
    });
    return response;
  } catch (err) {
    const durationMs = Date.now() - start;
    childLogger.error(`${request.method} ${new URL(request.url).pathname} failed`, { durationMs }, err as Error);
    throw err;
  }
}