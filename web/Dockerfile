# Built from the repo root (the pnpm workspace): context ".", dockerfile web/Dockerfile.
# What the build may see is listed in web/Dockerfile.dockerignore.
#
# Dev only for now: Vite with hot reload. docker-compose-dev.yml mounts the repo
# over /app, so edits on the laptop show in the browser at once.
# TODO: add build + production stages when the web goes to the VPS.
FROM node:24-alpine AS dev

# Corepack installs the pnpm version from package.json ("packageManager").
# Without this it asks "download pnpm?" and the build hangs.
ENV COREPACK_ENABLE_DOWNLOAD_PROMPT=0
RUN corepack enable

# Run as "node" (uid 1000), not root, so files written into the mounted folder
# belong to your laptop user.
RUN mkdir /app && chown node:node /app
USER node
WORKDIR /app

# Every workspace package.json is copied because the lockfile lists them all;
# only the web and what it uses get installed.
COPY --chown=node:node package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY --chown=node:node server/package.json server/
COPY --chown=node:node web/package.json web/
COPY --chown=node:node packages/contracts/package.json packages/contracts/
RUN pnpm install --frozen-lockfile --filter web...

COPY --chown=node:node . .

WORKDIR /app/web
EXPOSE 5173
# --host: listen on all interfaces, or the laptop can't reach Vite inside the container.
CMD ["pnpm", "dev", "--host"]
