# syntax=docker/dockerfile:1

# Stage 1 — builder: build Next.js
# better-sqlite3 13+ uses Node-API and ships its prebuilt binaries (Linux glibc
# and musl, x64 and arm64) inside the npm package, so no python/make/g++
# toolchain is needed. Keep the Node major in sync with .nvmrc, package.json
# "engines" and the CI workflow.
FROM node:26-slim AS builder
WORKDIR /app

COPY package.json package-lock.json ./
# --ignore-scripts: from the lockfile, npm 11 assumes better-sqlite3 must be built
# with node-gyp (the lockfile does not record its `gypfile: false`), which would
# need python/make/g++ although the prebuilt binary is already in the package.
RUN npm ci --ignore-scripts

COPY . .
# The type check during the build needs almost 2 GB, which is the default heap limit on
# smaller build machines. Builder stage only; the runner keeps the default.
ENV NODE_OPTIONS=--max-old-space-size=4096
RUN npm run build

# Prune dev dependencies
RUN npm prune --omit=dev

# Stage 2 — runner: minimal image, no build toolchain
FROM node:26-slim AS runner
WORKDIR /app
ENV NODE_ENV=production \
    PORT=3000 \
    HOSTNAME=0.0.0.0

# Non-root user
RUN groupadd --system --gid 1001 nodejs && \
    useradd  --system --uid 1001 -g nodejs nextjs

# Standalone server bundle + static assets + public files
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static    ./.next/static
COPY --from=builder --chown=nextjs:nodejs /app/public          ./public

# SQL migration files — applied automatically on first DB access at startup
COPY --from=builder --chown=nextjs:nodejs /app/migrations      ./migrations

# better-sqlite3 is marked serverExternal, so standalone doesn't bundle it —
# copy the package so `require("better-sqlite3")` resolves at runtime. It has no
# runtime dependencies: the native binary is in its own prebuilds/ folder.
COPY --from=builder --chown=nextjs:nodejs /app/node_modules/better-sqlite3 ./node_modules/better-sqlite3

# Writable data + uploads mount points
RUN mkdir -p /app/data /app/uploads && chown -R nextjs:nodejs /app/data /app/uploads

USER nextjs
EXPOSE 3000

CMD ["node", "server.js"]
