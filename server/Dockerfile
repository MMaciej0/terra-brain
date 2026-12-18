# Dev image: Nest in watch mode. docker-compose-dev.yml mounts the source
# over /app, so edits on the laptop restart the app inside the container.
# The production stages come later, when we deploy (see docs/plan.md).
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
# doesn't reinstall everything.
COPY --chown=node:node package.json ./
COPY --chown=node:node pnpm-lock.yaml ./
COPY --chown=node:node pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

COPY --chown=node:node . .

EXPOSE 3000
CMD ["pnpm", "start:dev"]
