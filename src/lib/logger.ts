type LogLevel = "info" | "warn" | "error" | "debug";

export const logger = {
  info: (msg: string, meta?: Record<string, any>) => log("info", msg, meta),
  warn: (msg: string, meta?: Record<string, any>) => log("warn", msg, meta),
  error: (msg: string, meta?: Record<string, any>) => log("error", msg, meta),
  debug: (msg: string, meta?: Record<string, any>) => log("debug", msg, meta),
};

function log(level: LogLevel, msg: string, meta?: Record<string, any>) {
  const timestamp = new Date().toISOString();
  const metaString = meta ? ` | Meta: ${JSON.stringify(meta)}` : "";
  const output = `[${timestamp}] [${level.toUpperCase()}] ${msg}${metaString}`;

  // Log level filtering/routing
  if (level === "error") {
    console.error(output);
  } else if (level === "warn") {
    console.warn(output);
  } else {
    // In next.config compiler settings, console.log might be stripped in production.
    // However, server-side stdout is preserved in production container environments.
    console.log(output);
  }
}
