---
name: Production vs dev serving detection
description: Why this app's server picks static-serve vs Vite by file existence, not NODE_ENV
---

# Production vs development serving

The Express server (`server/index.ts`) decides whether to run Vite (dev) or serve
pre-built static files (prod) by checking whether the built client exists on disk
(`dist/public/index.html` via `import.meta.dirname/public`), NOT by reading `NODE_ENV`.

**Why:** In Replit autoscale deployment, setting `NODE_ENV=production` in the run
command did not reliably reach the running process, so `app.get("env")` stayed
"development" and the server tried to run the Vite dev server in production —
crashing on `/src/main.tsx` pre-transform errors (blank page / Internal Server Error).
File-existence detection is deterministic and immune to a missing/overridden env var.

**How to apply:** Keep the branch keyed on the built artifact's presence. In dev,
tsx runs from `server/` so `server/public/index.html` is absent → Vite. In prod, the
esbuild bundle runs from `dist/` so `dist/public/index.html` is present → serveStatic.
Do not revert this to a `NODE_ENV`/`app.get("env")` check.
