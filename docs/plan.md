# Roadmap

Guiding rule: **reliable manual control first, automation last.** Each version ends with something that works on its own and has been tested day by day before the next one starts.

The gecko's real lamp is irreplaceable, so new hardware behaviour is always tested on a **dummy load** first.

## v1: Board online ✅

The board runs MicroPython, joins Wi-Fi and can be updated without the USB adapter.

- [x] Flash MicroPython with `esptool` over USB
- [x] REPL works: toggle the onboard LED (GPIO23) by hand
- [x] Connect to Wi-Fi on boot and print the IP address
- [x] Enable WebREPL and upload a file over Wi-Fi
- [x] Run from the 12 V supply with the USB adapter unplugged
- [x] Status LED: blinking while connecting or offline, steady when connected
- [x] Reconnect automatically when Wi-Fi drops

**Done when:** the board runs from the 12 V supply only, with the USB adapter unplugged, and receives a code update over Wi-Fi.

## v2: Light, manual 🚧

Switch the light relay by hand and prove it's reliable before the real lamp is connected.

- [x] Toggle relay 1 (GPIO16) from the REPL (audible click, no load)
- [x] Check the relay contacts with a multimeter (on: COM–NO connected, off: COM–NC connected)
- [x] Decide the relay state on boot: always off, lamp wired to NO
- [ ] Handle a frozen program: the relay keeps its last state, so add a watchdog that restarts the board
- [ ] Test with a dummy load (a cheap lamp of the same type)
- [ ] Soak test: switch the dummy load daily for several days
- [ ] Connect the real gecko lamp

**Done when:** the real lamp is switched on and off by hand, reliably, for a week.

## v3: Server + web: light from the phone

Turn the lamp on and off from a phone.

- [x] Decide how the board and server talk: [MQTT](decisions/0001-mqtt-between-board-and-server.md)
- [x] Decide where it runs: [shared VPS, separate stack](decisions/0002-separate-stack-on-a-shared-vps.md)
- [x] Decide the server and web tools: [NestJS, Postgres, React](decisions/0003-nestjs-postgres-react.md)
- [x] Decide how the page talks to the server: [WebSocket, session cookie](decisions/0004-websocket-and-session-cookie.md)
- [x] Run the broker on the laptop and send messages by hand
- [x] Board follows light commands from the broker, also after a power cut or a broker restart
- [x] Board reports the light's real state and whether it is online
- [ ] Repeat the router restart test with MQTT
- [x] Server: NestJS app running in Docker next to the broker
- [x] Server: receive the light state and board status, send light commands over MQTT
- [ ] Test TLS on the board (memory)
- [ ] Server: create users by command, login and logout
- [ ] Server WebSocket: send the light state and board status, accept light commands
- [ ] Mobile-friendly web page with an on/off button
- [ ] Show whether the board is online
- [ ] TLS and passwords for the broker
- [ ] Move the edge (Nginx, certbot) into its own repository
- [ ] Deploy to the VPS

**Done when:** the lamp is controlled from the phone for a week without problems.

## v4: Water pump, manual

- [ ] Same relay checks as v2 on relay 2 (GPIO17), dry run first
- [ ] Safety limit: the pump can never run longer than N seconds, even if the code crashes
- [ ] "Mist for N seconds" button in the web page
- [ ] Test with water outside the terrarium

**Done when:** misting is triggered from the phone reliably and the safety limit is proven.

## v5: Temperature and humidity probes

- [ ] Wire 2× SHT30/SHT31: top probe on I2C (GPIO21/22), bottom probe on I2C (GPIO18/19)
- [ ] Read both probes on the board
- [ ] Send readings to the server and store them
- [ ] Show current values and history charts in the web page

**Done when:** a week of readings from both probes is visible in the dashboard.

## v6: Automation

Only after manual control has proven itself.

- [ ] Get the time from the network (NTP)
- [ ] Light schedule (day/night cycle)
- [ ] Misting schedule
- [ ] Alerts: humidity or temperature out of range, board offline
- [ ] Maybe: humidity-triggered misting

## Later ideas

- Enclosure for the electronics
- Fan, night light
