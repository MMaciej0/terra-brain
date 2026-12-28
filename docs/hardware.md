# Hardware

Items marked **TBD (vN)** are not known yet and get filled in by that version.

## Board: ESP32_Relay X2

| Part | Details |
|---|---|
| Module | ESP32-WROOM-32E |
| Relays | 2× 5 V coil relays, screw terminals COM / NO / NC, contacts rated **10 A 30 V DC** |
| Buttons | **IO0** (boot mode), **EN** (reset) |
| Power terminal | **VCC / GND / 5V** |
| Voltage regulator | **Buck converter** (power inductor marked "100" = 10 µH next to the power terminal) |
| Relay logic | **Active-high**: GPIO HIGH (`1`) switches the relay on, LOW (`0`) off. Tested on relay 1; relay 2 to be confirmed in v4. Relay 1 has its own LED, **D1** |

### Pinout

| GPIO | Used for | Since |
|---|---|---|
| 16 | Relay 1: **light** | v2 |
| 17 | Relay 2: **water pump** | v4 |
| 23 | Onboard LED: status | v1 |
| 22 / 21 | I2C bus 0 (SDA / SCL): **top** probe, address 0x44 | v5 |
| 18 / 19 | I2C bus 1 (SDA / SCL): **bottom** probe | v5 |

Top probe checked with `i2c.scan()`: **SDA = GPIO22, SCL = GPIO21**, the reverse of the first plan, so the code follows the soldering. Bottom probe's SDA/SCL order: TBD (v5).

## Power

- **VCC / GND:** 7–30 V DC input. Normal operation: **12 V 300 mA** supply (a former antenna-amplifier adapter, plug cut off, bare ends in the screw terminal). Measured **11.6 V** at VCC while the board runs. Unloaded, the adapter's voltage wanders, which is normal for cheap adapters.
- **5V:** probably **input only**. Measured 0 V while running from 12 V, so do not use it to power anything. The reading was taken with a faulty probe: TBD, re-check with new probe leads. Used by the USB adapter when flashing.

> ⚠️ **One power source at a time.** Never connect the 12 V supply (VCC) and the USB adapter's +5V (5V) at the same time. Two sources can fight each other and damage the board or the PC's USB port.

### Power budget

Rough peak current: ESP32 with Wi-Fi ~250 mA, plus ~70 mA per active relay coil.
The board has a buck converter, so at 12 V this is roughly 100–150 mA from the supply: the 300 mA supply has plenty of headroom, even with both relays on.
Symptom of too little power: random resets during Wi-Fi activity.

## Programming: CP2102 USB-to-serial adapter

Wiring (TX and RX cross over):

```
CP2102          Board
TXD  ────────►  RX
RXD  ◄────────  TX
GND  ─────────  GND
+5V  ─────────  5V     ← only when the 12 V supply is UNPLUGGED
```

Two ways to power the board while it is connected to the PC:

- **USB only (default for flashing):** 12 V unplugged, all 4 wires connected.
- **12 V only:** the 12 V supply plugged in, **+5V wire disconnected**, TX/RX/GND connected.

Linux: the user must be in the `dialout` group to access `/dev/ttyUSB0`.

**Bootloader (upload) mode:** hold **IO0**, tap **EN**, release **IO0**. The board has no auto-reset circuit, so repeat this before every `esptool` command.
**Normal run:** tap **EN** alone.

The adapter plugs into a soldered socket on the board. The socket was first wired straight (board TX → adapter TXD), and then the REPL connects but stays silent: no boot log on **EN**, Ctrl+C ignored. If that happens, check the crossover first.

After v1, code updates go over Wi-Fi and the USB adapter is only needed for recovery.

## Loads

### Light (relay 1)

```
wall ── charger ── barrel plug ── mode controller ── lamp
        20 V DC, 0.6 A (12 W)     4 buttons
```

- Low voltage DC: well inside the relay's 10 A 30 V DC rating.
- The controller **turns back on in its last mode** after a power cut (tested). Switching the controller's power is therefore enough to switch the lamp. Leave the controller in the default mode.
- The original cables are **never cut**. The relay goes into a separate **adapter cable** made from a female and a male barrel connector with screw terminals:

```
charger ─► [female jack] ─ + ─► relay COM ─► relay NO/NC ─ + ─► [male plug] ─► controller
                         └ − ──────────────────────────────── − ─┘
```

- Only the **+** wire is switched. **−** passes straight through. The lamp circuit is electrically separate from the board.
- Barrel size: TBD (v2): 5.5 × 2.1 or 5.5 × 2.5 mm.
- Polarity: **center positive**. Measured 19–20 V DC at the charger with nothing connected. On both barrel adapters, red = center = **+** and black = outer = **−** (checked with a multimeter).
- **NO (normally open)**: the lamp is off whenever the relay is off, including when the board has no power or is restarting. The light always starts **off** after a restart; someone has to turn it on again (the server can take over in v3).
- Test order (see [plan](plan.md)): relay with no load → multimeter → adapter with a dummy load → real lamp.

### Water pump (relay 2)

TBD (v4): voltage, current, power source, plug type.

## Sensors

2× SHT30/SHT31 temperature and humidity probes, one per I2C bus, top and bottom of the tank.
- **Top probe:** answers at **0x44** on bus 0 and works without extra pull-up resistors (tested at 100 kHz, room reading 22.8 °C / 52 %). Connected through a soldered socket; its VCC (red wire) goes to the board's **3V3**.
- Power the probes from **3.3 V**, not 5 V: pull-ups on a module go to its VCC, and the ESP32's pins take 3.3 V only.
- TBD (v5): exact model, cable length, bottom probe.

## Terrarium

40 × 40 × 60 cm, arboreal setup for a crested gecko.
Board placement and enclosure: TBD (later). Keep the electronics outside the humid tank.
