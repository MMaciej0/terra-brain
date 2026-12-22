# Dev only for now: Vite with hot reload. docker-compose-dev.yml mounts the source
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

COPY --chown=node:node package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

COPY --chown=node:node . .

EXPOSE 5173
# --host: listen on all interfaces, or the laptop can't reach Vite inside the container.
CMD ["pnpm", "dev", "--host"]
