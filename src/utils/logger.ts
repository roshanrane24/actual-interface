import winston from "winston";

const { combine, timestamp, printf, colorize } = winston.format;

// Define custom pattern for log messages
const myFormat = printf(({ level, message, timestamp }) => {
  return `[${timestamp}] ${level}: ${message}`;
});

const logger = winston.createLogger({
  level: process.env.TI_DEBUG === "true" ? "debug" : "info",
  format: combine(
    colorize(),
    timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
    myFormat,
  ),
  transports: [new winston.transports.Console()],
});

export default logger;
