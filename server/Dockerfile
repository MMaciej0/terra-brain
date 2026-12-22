# Built from the repo root (the pnpm workspace): context ".", dockerfile server/Dockerfile.
# What the build may see is listed in server/Dockerfile.dockerignore.
#
# Three stages:
# - dev: Nest in watch mode. docker-compose-dev.yml mounts the repo over /app,
#   so edits on the laptop restart the app inside the container.
# - build: compiles the server (and the workspace packages it uses) to dist/.
# - production: only dist/, the migrations and the runtime packages
#   (docker-compose-production.yml).
FROM node:24-alpine AS dev

# Corepack installs the pnpm version from package.json ("packageManager").
# Without this it asks "download pnpm?" and the build hangs.
ENV COREPACK_ENABLE_DOWNLOAD_PROMPT=0
RUN corepack enable

# Run as "node" (uid 1000), not root, so files Nest writes into the mounted
# folder (dist/) belong to your laptop user.
RUN mkdir /app && chown node:node /app
USER node
WORKDIR /app

# Package files first: Docker caches this layer, so changing only .ts files
# doesn't reinstall everything. Every workspace package.json is copied because
# the lockfile lists them all; only the server and what it uses get installed.
COPY --chown=node:node package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY --chown=node:node server/package.json server/
COPY --chown=node:node web/package.json web/
COPY --chown=node:node packages/contracts/package.json packages/contracts/
RUN pnpm install --frozen-lockfile --filter server...

COPY --chown=node:node . .

WORKDIR /app/server
EXPOSE 3000
CMD ["pnpm", "start:dev"]

FROM dev AS build
WORKDIR /app
RUN pnpm --filter server... build
# A copy of the server's production packages, with the workspace packages it uses
# copied in (not linked), so the next stage needs nothing else from the repo.
RUN pnpm --filter server --prod deploy /tmp/server

FROM node:24-alpine AS production
ENV NODE_ENV=production
ENV COREPACK_ENABLE_DOWNLOAD_PROMPT=0
RUN corepack enable

RUN mkdir /app && chown node:node /app
USER node
WORKDIR /app

COPY --from=build --chown=node:node /tmp/server/package.json ./
COPY --from=build --chown=node:node /tmp/server/node_modules ./node_modules
COPY --from=build --chown=node:node /app/server/dist ./dist
# Applied at startup by src/database/migrate.ts.
COPY --from=build --chown=node:node /app/server/drizzle ./drizzle

EXPOSE 3000
CMD ["node", "dist/main.js"]
