# terra-brain

Automation for a crested gecko terrarium (40×40×60 cm, arboreal), built around an ESP32 relay board running MicroPython.

The goal is to control the **light** and the **misting pump**, then monitor **temperature and humidity** and view everything in a web dashboard.

## Status

- ✅ **v1, board online:** runs MicroPython, connects to Wi-Fi and reconnects by itself, accepts code updates over Wi-Fi, and shows its status with the LED.
- 🚧 **v2, manual light control:** in progress. No relay logic yet.

See the roadmap in [`docs/plan.md`](docs/plan.md).

## Repository layout

| Folder | What's inside | Tooling |
|---|---|---|
| [`firmware/`](firmware/) | MicroPython code for the board (`src/` is what gets uploaded) | Python venv, `esptool`, `mpremote` |
| [`server/`](server/) | Backend for control, readings and schedules (planned) | TypeScript, NestJS, Postgres |
| [`web/`](web/) | Web dashboard (planned) | TypeScript, React, Vite |
| [`packages/contracts/`](packages/contracts/) | Zod schemas shared by server and web | TypeScript, Zod |
| [`docs/`](docs/) | Roadmap, hardware notes, decision records | Markdown |

Each folder uses the tooling of its own language. `server/` and `web/` (and the shared TypeScript packages in `packages/`) form one pnpm workspace: one `pnpm-lock.yaml` at the root, listed in `pnpm-workspace.yaml`. Versions every package must agree on, such as Zod, sit in its `catalog:`.

## Hardware

ESP32_Relay X2 board (ESP32-WROOM-32E, 2 relays), 12 V supply, CP2102 USB-to-serial adapter for the first flash. Later: 2× SHT30/SHT31 temperature and humidity probes.

Pinout, wiring and power: [`docs/hardware.md`](docs/hardware.md).

## Getting started

Setup, flashing, uploading code and troubleshooting: [`firmware/README.md`](firmware/README.md).

Passwords live in `firmware/src/credentials.py`. It is gitignored, so never commit it.

## Decisions

Architecture decisions are recorded as short ADRs in [`docs/decisions/`](docs/decisions/).
