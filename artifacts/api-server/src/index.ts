import app from "./app";
import { logger } from "./lib/logger";
import { config } from "./config";
import { getRedisClient } from "./config/redis";
import { startInspectionWorker, stopInspectionWorker } from "./workers/inspectionWorker";

const port = config.port;

const server = app.listen(port, () => {
  logger.info({ port }, "Server listening");

  getRedisClient();
  startInspectionWorker();
});

async function shutdown(signal: string): Promise<void> {
  logger.info({ signal }, "Shutdown signal received — closing server");
  await stopInspectionWorker();
  server.close(() => {
    logger.info("HTTP server closed");
    process.exit(0);
  });
}

process.on("SIGTERM", () => void shutdown("SIGTERM"));
process.on("SIGINT", () => void shutdown("SIGINT"));
