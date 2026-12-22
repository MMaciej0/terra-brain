# @terra-brain/contracts

Zod schemas and their types that more than one part of terra-brain relies on: the HTTP bodies and replies between the server and the web page, the socket messages, and the MQTT messages of the board.

```ts
import { signInBodySchema, type SignInBody } from '@terra-brain/contracts';
```

Server and web use the same schema, so a change here shows up as type errors on both sides.

## Build

Node can't run TypeScript from another package, so the server and the web read the compiled `dist/`.

- In Docker dev, the `contracts` service (`docker-compose-dev.yml`) runs `pnpm dev` (tsc in watch mode) and rebuilds `dist/` on every save. Server and web start once `dist/` exists.
- On the laptop: `pnpm build` here, or `pnpm build:contracts` from the repo root.
- The server's production image builds it before the server (`pnpm --filter server... build`).

Relative imports end in `.js`, as in the server.
