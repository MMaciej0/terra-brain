# terra-brain

Automation for a crested gecko terrarium (40×40×60 cm, arboreal), built around an ESP32 relay board running MicroPython.

The goal is to control the **light** and the **misting pump**, then monitor **temperature and humidity** and view everything in a web dashboard.

## Status

🚧 **v1 in progress**: the board runs MicroPython, connects to Wi-Fi, accepts code updates over Wi-Fi and shows its status with the LED. No relay logic yet.

See the roadmap in [`docs/plan.md`](docs/plan.md).

## Repository layout

| Folder | What's inside | Tooling |
|---|---|---|
| [`firmware/`](firmware/) | MicroPython code for the board (`src/` is what gets uploaded) | Python venv, `esptool`, `mpremote` |
| [`server/`](server/) | Backend for readings and schedules (planned) | TBD |
| [`web/`](web/) | Web dashboard (planned) | TypeScript, pnpm |
| [`docs/`](docs/) | Roadmap, hardware notes, decision records | Markdown |

Each folder uses the tooling of its own language. There is no shared root build.

## Hardware

ESP32_Relay X2 board (ESP32-WROOM-32E, 2 relays), 12 V supply, CP2102 USB-to-serial adapter for the first flash. Later: 2× SHT30/SHT31 temperature and humidity probes.

Pinout, wiring and power: [`docs/hardware.md`](docs/hardware.md).

## Quick start (firmware)

Requirements: Python 3, Linux user in the `dialout` group (for USB serial access).

```sh
cd firmware
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt

cp src/credentials.example.py src/credentials.py   # then fill in real values
```

`src/credentials.py` holds the Wi-Fi and WebREPL passwords. It is gitignored, so never commit it.

Flashing MicroPython and uploading code: see [`firmware/README.md`](firmware/README.md) (coming in v1).

## Decisions

Architecture decisions are recorded as short ADRs in [`docs/decisions/`](docs/decisions/).
