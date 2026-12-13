# NestJS, Postgres and React

The server is written in **TypeScript** with **NestJS** and stores its data in **Postgres**. The web page is **React**, built with **Vite** into static files that the server serves.

The reasons:

- **Learning.** This is a learning project, and NestJS with Postgres is a common setup worth knowing.
- **MQTT support.** NestJS has a built-in MQTT transport.
- **No extra process for the page.** Vite's output is plain files, so the page needs no server of its own.
- **It fits the VPS.** About 3 GB of memory was available in December 2026. The whole stack should need roughly 300 MB (an estimate, to be measured after the first deploy).

## Considered options

**Fastify on its own** is smaller and already familiar, and it would be enough for this server. It was rejected because it would teach less.

**SQLite** needs no extra container, and its database is a single file that is easy to move. It was rejected in favour of practising with Postgres, because the VPS has room for it. It stays the fallback if memory becomes a problem.

**Python on the server** would share its language with the firmware. It was rejected because MicroPython code rarely runs unchanged on a server, and NestJS is the learning goal.

**Next.js** was rejected because its main strengths, server rendering and SEO, do not help a private page behind a login. It would also be a second Node process on a small VPS.

## Consequences

- NestJS and Postgres are more than a server this small needs. That is accepted as the price of learning them.
- MQTT and NestJS are both new, so MQTT is learned first, with the board and no server.
- terra-brain runs its own Postgres container and never shares one with another app. Moving to another server means a database dump and restore.
- The containers need memory limits, so a problem here cannot take memory from the other apps on the VPS.
- The firmware is Python and everything else is TypeScript, so message formats cannot be shared as code. They have to be documented.
