# web

Web dashboard for monitoring the terrarium (temperature, humidity) and controlling the light and misting.

React with TypeScript, built with Vite and managed with pnpm, see [ADR-0003](../docs/decisions/0003-nestjs-postgres-react.md).

## Running it

The dev server runs in Docker with the rest of the stack (`docker-compose-dev.yml` in the repo root):

```sh
docker compose -f docker-compose-dev.yml up -d web
```

Open http://localhost:5173. Vite forwards `/api` and `/socket.io` to the server container, like nginx does in production, so the app calls `/api/...` with no host and the session cookie just works.

Packages are installed inside the container. Run commands there, for example `docker compose -f docker-compose-dev.yml exec web pnpm lint`. After adding a package on the laptop, restart the container (`docker compose -f docker-compose-dev.yml restart web`).

## Scripts

- `pnpm dev`: the dev server with hot reload
- `pnpm build`: type-check, then build to `dist/`
- `pnpm lint`: oxlint
- `pnpm format`: Prettier (also sorts Tailwind classes); `pnpm format:check` only checks

## UI components

[shadcn/ui](https://ui.shadcn.com) (Radix, Nova style): components are copied into `src/components/ui/`, so they're our code to change. Add one with `pnpm dlx shadcn@latest add <name>` (for example `card`, `input`).

The colours of the approved design are in `src/index.css`. Use them by name: `bg-primary`, `text-muted-foreground`, `bg-success`, `bg-lamp`.
