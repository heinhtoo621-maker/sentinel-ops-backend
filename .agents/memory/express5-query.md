---
name: Express 5 req.query readonly
description: req.query is a read-only getter in Express 5 (router@2.x) — direct assignment throws TypeError at runtime.
---

## Rule

In the `validate()` middleware, use `Object.assign(req.query, result.data)` for the `query` target, never `req.query = result.data`.

**Why:** Express 5 uses `router@2.x` which defines `req.query` as a getter-only property. Writing `req.query = ...` throws `TypeError: Cannot set property query of #<IncomingMessage> which has only a getter` at runtime. TypeScript does not catch this at compile time.

**How to apply:**

```typescript
if (target === "query") {
  Object.assign(req.query, result.data); // mutate in-place — OK
} else {
  req[target] = result.data; // body and params are writable — OK
}
```
