import { config } from "../config";

export interface SystemHealth {
  status: "ok" | "degraded" | "down";
  uptime: number;
  timestamp: string;
  app: {
    name: string;
    version: string;
    environment: string;
  };
  system: {
    memoryUsageMb: number;
    platform: NodeJS.Platform;
    nodeVersion: string;
  };
}

export function getSystemHealth(): SystemHealth {
  const memBytes = process.memoryUsage().heapUsed;

  return {
    status: "ok",
    uptime: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
    app: {
      name: config.app.name,
      version: config.api.version,
      environment: config.env,
    },
    system: {
      memoryUsageMb: Math.round(memBytes / 1024 / 1024),
      platform: process.platform,
      nodeVersion: process.version,
    },
  };
}
