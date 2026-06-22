import "dotenv/config";

function requireEnv(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

function optionalEnv(key: string, fallback: string): string {
  return process.env[key] ?? fallback;
}

export const config = {
  env: optionalEnv("NODE_ENV", "development"),
  port: parseInt(requireEnv("PORT"), 10),
  api: {
    prefix: "/api",
    version: optionalEnv("API_VERSION", "v1"),
  },
  app: {
    name: "SentinelOps",
    description: "Industrial Inspection API",
  },
} as const;

export type Config = typeof config;
