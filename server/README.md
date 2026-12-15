# server

Backend that talks to the board over MQTT and to the web page over WebSockets. TypeScript, NestJS and Postgres, see [ADR-0003](../docs/decisions/0003-nestjs-postgres-react.md).

**Status:** started (v3). Empty `light` and `mqtt` modules, no logic yet.

## Run it (dev)

Everything runs in Docker. From the repo root:

```bash
docker compose -f docker-compose-dev.yml up -d          # broker + server
docker compose -f docker-compose-dev.yml logs -f server # watch Nest's output
docker compose -f docker-compose-dev.yml down           # stop everything
```

The server listens on <http://localhost:3000>. Your `server/` folder is mounted into the container, so saving a file restarts Nest by itself.

Don't run `pnpm start:dev` on the laptop at the same time: port 3000 is taken, and both would write to `dist/`.

## Commands inside the container

Packages are installed in the container, so run pnpm there:

```bash
docker compose -f docker-compose-dev.yml exec server pnpm test
docker compose -f docker-compose-dev.yml exec server pnpm add <package>
docker compose -f docker-compose-dev.yml exec server pnpm exec nest g module <name>
```

After changing `package.json` or `pnpm-lock.yaml` on the laptop (for example after a `git pull`), rebuild the image and refresh the container's `node_modules`:

```bash
docker compose -f docker-compose-dev.yml up -d --build -V server
```

`-V` matters: without it, Compose keeps the old `node_modules` volume and new packages are missing.

## Code layout

- `src/main.ts` starts the app.
- `src/app.module.ts` is the root module. It only imports the feature modules.
- One folder per feature (`src/light/`, `src/mqtt/`), each with its module, service, controller and tests.
