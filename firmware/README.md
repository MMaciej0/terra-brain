# firmware

MicroPython code for the **ESP32_Relay X2** board (ESP32-WROOM-32E) that runs the terrarium.

Pinout, wiring and power: [`../docs/hardware.md`](../docs/hardware.md).

## Files

| Path | What it does |
|---|---|
| `src/main.py` | Starts everything. Runs automatically when the board boots |
| `src/connection.py` | Joins Wi-Fi, sets the clock and connects to the broker the first time, retrying until it works |
| `src/mqtt.py` | Broker settings (TLS, last will) and the router that hands each incoming topic to its feature. The `mqtt_as` library it uses also manages Wi-Fi |
| `src/status_led.py` | Shows the Wi-Fi status on the onboard LED |
| `src/light.py` | The light relay and its MQTT topics: handles commands, reports the state |
| `src/climate.py` | Reads the top SHT30 probe over I2C and publishes the reading every minute |
| `src/exception_handler.py` | Last resort: when the program crashes, prints the error and restarts the board after 60 s |
| `src/credentials.example.py` | Template for `credentials.py` (passwords and broker address, gitignored) |
| `tools/` | Helper scripts that run on the PC |
| `requirements.txt` | PC tools: `esptool` (flashing), `mpremote` (USB access), `mpy-cross` (compiles `mqtt_as`), editor stubs |
| `Makefile` | Shortcuts for all common commands |
| `build/` | Made by `make build`: exactly what goes on the board. Gitignored; it contains your credentials, so never share it |

`make deploy-src` uploads every `.py` file in `src/` except the template. `make deploy-usb` uploads all of `build/`: the same files plus the `mqtt_as` library.

`mqtt_as` goes on the board **compiled** (`lib/mqtt_as/__init__.mpy`). As a `.py` file the board compiles it at every boot, which uses about 49 KB of memory, and then the TLS connection to the broker no longer fits (`ENOMEM`). `make build` downloads it at a pinned version (`MQTT_AS_COMMIT` in the `Makefile`) and compiles it with `mpy-cross`.

## Status LED

| LED | Meaning |
|---|---|
| Blinking | Connecting, or Wi-Fi is lost |
| Steady | Connected to Wi-Fi |
| Off | No power, or the program is not running |

## Setup (once per PC)

Run all commands from `firmware/`. You need Python 3, `make` and `git`, and your Linux user must be in the `dialout` group.

1. Install the Python tools:

   ```sh
   python3 -m venv .venv
   source .venv/bin/activate
   pip install -r requirements.txt
   ```

2. Create your credentials file and fill in the real values. Never commit it.

   ```sh
   cp src/credentials.example.py src/credentials.py
   ```

3. Get the WebREPL client, which uploads code over Wi-Fi. It lives outside this repo:

   ```sh
   git clone https://github.com/micropython/webrepl.git ~/projects/tools/webrepl
   ```

   To keep it somewhere else, pass the path: `make deploy-src WEBREPL=/path/to/webrepl_cli.py`.

4. The client prints the WebREPL password in plain text on every run. Hide it:

   ```sh
   sed -i 's/passwd:%s\." % (op, host, port, passwd)/passwd:***." % (op, host, port)/' ~/projects/tools/webrepl/webrepl_cli.py
   ```

5. Optional, for the editor: run `make build` once. It downloads the `mqtt_as` library to `lib/` (gitignored), so VS Code can find the import. Then add `firmware/lib` to `python.analysis.extraPaths` in `.vscode/settings.json`.

## First flash (over USB)

Only needed for a new board, or to start from scratch. **This erases everything on the board.**

1. Unplug the 12 V supply, then connect the CP2102 adapter ([wiring](../docs/hardware.md#programming-cp2102-usb-to-serial-adapter)).
2. Download the `.bin` firmware from [micropython.org](https://micropython.org/download/ESP32_GENERIC/). This project was built with **v1.29.0**.
3. Flash it. The command tells you when to press the **IO0** and **EN** buttons:

   ```sh
   make flash FW=path/to/ESP32_GENERIC.bin
   ```

4. Tap **EN** to start MicroPython. If the board doesn't respond, power-cycle it.
5. Upload the code and the `mqtt_as` library. This builds `build/` first, then copies it and restarts the board:

   ```sh
   make deploy-usb
   ```

6. When the LED is steady, disconnect the adapter and plug in the 12 V supply. From now on, updates go over Wi-Fi.

## Full deploy (over USB)

Uploads everything in `build/`: your code **and** the `mqtt_as` library. Use it after a first flash, after changing `MQTT_AS_COMMIT`, or to recover when Wi-Fi uploads don't work. For everyday code changes, `make deploy-src` is enough.

1. Unplug the 12 V supply, then connect the CP2102 adapter. Only one power source at a time. Check the laptop sees it: `ls /dev/ttyUSB0`.
2. Stop the running program, so `mpremote` can take over:

   ```sh
   make repl-usb
   ```

   Press `Ctrl+C` until you see `>>>`, then `Ctrl+]` to leave.
3. Deploy. This builds `build/`, copies it and restarts the board:

   ```sh
   make deploy-usb
   ```

   Every file prints a `cp` line. `Up to date` means the board already has that file.
4. Disconnect the adapter, plug in the 12 V supply, and after about 10 s check: `make ping`.

## Daily work (over Wi-Fi)

```sh
make ping                  # is the board online?
make deploy-src            # upload your code (src/)
make upload FILE=main.py   # upload one file
make repl                  # open a Python prompt on the board
```

- `deploy-src` doesn't upload the `mqtt_as` library. After changing `MQTT_AS_COMMIT`, use `make deploy-usb`.
- **Restart the board after an upload.** New code only runs after a restart: power-cycle it, or run `import machine; machine.reset()` in the REPL.
- **REPL:** press `Ctrl+C` to get the `>>>` prompt. This stops the program until the next restart. `Ctrl+]` exits.
- WebREPL accepts **one connection at a time**, so close the REPL before uploading.
- WebREPL is not encrypted. Use it on your home network only, and never expose port 8266 to the internet.

`make help` lists every command.

## Troubleshooting

| Problem | What to try |
|---|---|
| `terra-brain.local` not found | Wait for a steady LED. If it still fails, use the IP address: `make deploy-src HOST=192.168.x.x` |
| `Connection reset by peer` on upload | The board probably has a different WebREPL password than your `credentials.py`. Run `make deploy-usb` |
| Uploads fail now and then | Check that the MQTT broker is running. While it is down, the board keeps dropping and rejoining Wi-Fi |
| LED is steady, but the light ignores commands | The LED shows only Wi-Fi. Check that the broker is running and that `MQTT_HOST` is still the right address |
| LED keeps blinking | Check the router and the Wi-Fi name and password. The board supports 2.4 GHz only |
| Board never comes online after an upload | Unplug 12 V, connect the CP2102, then `make monitor` to see the error and `make deploy-usb` to upload a fix |
| `esptool` can't connect | Repeat the button sequence: hold **IO0**, tap **EN**, release **IO0**. It's needed before every `esptool` command |
| `could not enter raw repl` (USB) | Close other serial programs, check the TX/RX wires, and try again |
| A USB command (`deploy-usb`, `mpremote`) prints nothing for more than 20 s | The board is still running `main.py`. Press `Ctrl+C`, stop the program with `make repl-usb` (see [Full deploy](#full-deploy-over-usb), step 2), and run it again |
| `failed to access /dev/ttyUSB0` | Another program holds the port, usually an open REPL (`Ctrl+]` closes it). If `ls /dev/ttyUSB0` finds nothing, the adapter isn't plugged in |
