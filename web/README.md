# web

Web dashboard for monitoring the terrarium (temperature, humidity) and controlling the light and misting.

React with TypeScript, built with Vite and managed with pnpm, see [ADR-0003](../docs/decisions/0003-nestjs-postgres-react.md).

## Scripts

- `pnpm dev`: the dev server with hot reload
- `pnpm build`: type-check, then build to `dist/`
- `pnpm lint`: oxlint
- `pnpm format`: Prettier (also sorts Tailwind classes); `pnpm format:check` only checks
