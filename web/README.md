# web

Web dashboard for monitoring the terrarium (temperature, humidity) and controlling the light and misting.

React with TypeScript, built with Vite and managed with pnpm, see [ADR-0003](../docs/decisions/0003-nestjs-postgres-react.md).

## Scripts

- `pnpm dev`: the dev server with hot reload
- `pnpm build`: type-check, then build to `dist/`
- `pnpm lint`: oxlint
- `pnpm format`: Prettier (also sorts Tailwind classes); `pnpm format:check` only checks

## UI components

[shadcn/ui](https://ui.shadcn.com) (Radix, Nova style): components are copied into `src/components/ui/`, so they're our code to change. Add one with `pnpm dlx shadcn@latest add <name>` (for example `card`, `input`).

The colours of the approved design are in `src/index.css`. Use them by name: `bg-primary`, `text-muted-foreground`, `bg-success`, `bg-lamp`.
