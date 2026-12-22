# server

Backend that talks to the board over MQTT and to the web page over WebSockets. TypeScript, NestJS and Postgres, see [ADR-0003](../docs/decisions/0003-nestjs-postgres-react.md).

**Status:** started (v3). Empty `light` and `mqtt` modules, no logic yet.

## Run it (dev)

Everything runs in Docker. From the repo root:

```bash
docker compose -f docker-compose-dev.yml up -d          # broker + server
docker logs -f terra-server                             # watch Nest's output
docker compose -f docker-compose-dev.yml down           # stop everything
```

The server listens on <http://localhost:3000>. The repo is mounted into the container (the server is part of the pnpm workspace), so saving a file restarts Nest by itself.

Don't run `pnpm start:dev` on the laptop at the same time: port 3000 is taken, and both would write to `dist/`.

## Commands inside the container

Packages are installed in the container, so run pnpm there:

```bash
docker compose -f docker-compose-dev.yml exec server pnpm test              # unit + integration
docker compose -f docker-compose-dev.yml exec server pnpm test:unit         # no database needed
docker compose -f docker-compose-dev.yml exec server pnpm test:integration  # on the postgres-test container
docker compose -f docker-compose-dev.yml exec server pnpm add <package>
docker compose -f docker-compose-dev.yml exec server pnpm exec nest g module <name>
```

The container runs `pnpm install` every time it starts. So after a `git pull` with new packages, or a `pnpm add` on the laptop, a restart is enough:

```bash
docker compose -f docker-compose-dev.yml restart server
```

If the install fails because `node_modules` looks wrong (for example after the switch to the workspace), recreate the container with fresh `node_modules` volumes:

```bash
docker compose -f docker-compose-dev.yml up -d --build -V server
```

## Code layout

- `src/main.ts` starts the app.
- `src/app.module.ts` is the root module. It only imports the feature modules.
- One folder per feature (`src/light/`, `src/mqtt/`), each with its module, service, controller and tests.
