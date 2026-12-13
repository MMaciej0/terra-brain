# firmware

MicroPython code for the **ESP32_Relay X2** board (ESP32-WROOM-32E) that runs the terrarium.

Pinout, wiring and power: [`../docs/hardware.md`](../docs/hardware.md).

## Files

| Path | What it does |
|---|---|
| `src/main.py` | Starts everything. Runs automatically when the board boots |
| `src/wifi.py` | Connects to Wi-Fi |
| `src/status_led.py` | Shows the Wi-Fi status on the onboard LED |
| `src/light.py` | Switches the light relay: `on()`, `off()`, `is_on()` |
| `src/credentials.example.py` | Template for `credentials.py` (passwords, gitignored) |
| `tools/` | Helper scripts that run on the PC |
| `requirements.txt` | PC tools: `esptool` (flashing), `mpremote` (USB access), editor stubs |
| `Makefile` | Shortcuts for all common commands |

`make deploy` uploads every `.py` file in `src/` except the template.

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

   To keep it somewhere else, pass the path: `make deploy WEBREPL=/path/to/webrepl_cli.py`.

4. The client prints the WebREPL password in plain text on every run. Hide it:

   ```sh
   sed -i 's/passwd:%s\." % (op, host, port, passwd)/passwd:***." % (op, host, port)/' ~/projects/tools/webrepl/webrepl_cli.py
   ```

## First flash (over USB)

Only needed for a new board, or to start from scratch. **This erases everything on the board.**

1. Unplug the 12 V supply, then connect the CP2102 adapter ([wiring](../docs/hardware.md#programming-cp2102-usb-to-serial-adapter)).
2. Download the `.bin` firmware from [micropython.org](https://micropython.org/download/ESP32_GENERIC/). This project was built with **v1.29.0**.
3. Flash it. The command tells you when to press the **IO0** and **EN** buttons:

   ```sh
   make flash FW=path/to/ESP32_GENERIC.bin
   ```

4. Tap **EN** to start MicroPython. If the board doesn't respond, power-cycle it.
5. Upload the code:

   ```sh
   make deploy-usb
   ```

6. When the LED is steady, disconnect the adapter and plug in the 12 V supply. From now on, updates go over Wi-Fi.

## Daily work (over Wi-Fi)

```sh
make ping                  # is the board online?
make deploy                # upload all files
make upload FILE=main.py   # upload one file
make repl                  # open a Python prompt on the board
```

- **Restart the board after an upload.** New code only runs after a restart: power-cycle it, or run `import machine; machine.reset()` in the REPL.
- **REPL:** press `Ctrl+C` to get the `>>>` prompt. This stops the program until the next restart. `Ctrl+]` exits.
- WebREPL accepts **one connection at a time**, so close the REPL before uploading.
- WebREPL is not encrypted. Use it on your home network only, and never expose port 8266 to the internet.

`make help` lists every command.

## Troubleshooting

| Problem | What to try |
|---|---|
| `terra-brain.local` not found | Wait for a steady LED. If it still fails, use the IP address: `make deploy HOST=192.168.x.x` |
| `Connection reset by peer` on upload | The board probably has a different WebREPL password than your `credentials.py`. Run `make deploy-usb` |
| LED keeps blinking | Check the router and the Wi-Fi name and password. The board supports 2.4 GHz only |
| Board never comes online after an upload | Unplug 12 V, connect the CP2102, then `make monitor` to see the error and `make deploy-usb` to upload a fix |
| `esptool` can't connect | Repeat the button sequence: hold **IO0**, tap **EN**, release **IO0**. It's needed before every `esptool` command |
| `could not enter raw repl` (USB) | Close other serial programs, check the TX/RX wires, and try again |
