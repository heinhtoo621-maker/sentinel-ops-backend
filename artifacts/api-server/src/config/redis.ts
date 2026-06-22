import Redis from "ioredis";
import { logger } from "../lib/logger";

let _client: Redis | null = null;
let _initAttempted = false;

export function getRedisClient(): Redis | null {
  if (_initAttempted) return _client;
  _initAttempted = true;

  const url = process.env["REDIS_URL"];
  if (!url) {
    logger.warn(
      "REDIS_URL not configured — Redis-backed features (caching, job queues) are disabled",
    );
    return null;
  }

  const client = new Redis(url, {
    maxRetriesPerRequest: null,
    enableReadyCheck: false,
    lazyConnect: true,
  });

  client.on("connect", () => logger.info("Redis connected"));
  client.on("ready", () => logger.info("Redis ready"));
  client.on("error", (err: Error) =>
    logger.error({ err }, "Redis connection error"),
  );
  client.on("close", () => logger.warn("Redis connection closed"));

  client
    .connect()
    .then(() => {
      _client = client;
    })
    .catch((err: Error) => {
      logger.error({ err }, "Redis failed to connect — features disabled");
      _client = null;
    });

  _client = client;
  return _client;
}

export function isRedisAvailable(): boolean {
  return _client !== null && _client.status === "ready";
}
