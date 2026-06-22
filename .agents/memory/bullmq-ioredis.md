---
name: BullMQ ioredis isolation
description: BullMQ bundles its own ioredis version — passing a pre-built Redis instance causes TypeScript type errors and runtime issues.
---

## Rule

Never pass a pre-built `ioredis` `Redis` instance to BullMQ's `connection` option. Always parse the `REDIS_URL` and pass a plain `RedisOptions` object instead.

**Why:** BullMQ bundles its own pinned version of ioredis internally. Passing a `Redis` instance from a separately-installed ioredis version (even a minor version apart, e.g. 5.10 vs 5.11) causes TypeScript's structural type checking to fail with deep `AbstractConnector` incompatibility errors. It can also cause runtime connection issues.

**How to apply:** In every file that touches BullMQ Queue or Worker, extract connection options from the URL manually:

```typescript
function getBullMQConnection(): ConnectionOptions | null {
  const url = process.env["REDIS_URL"];
  if (!url) return null;
  const parsed = new URL(url);
  return {
    host: parsed.hostname,
    port: parseInt(parsed.port || "6379", 10),
    password: parsed.password || undefined,
    tls: parsed.protocol === "rediss:" ? {} : undefined,
  };
}
```

The ioredis singleton in `src/config/redis.ts` is a separate client used only for direct cache operations — it is never passed to BullMQ.
