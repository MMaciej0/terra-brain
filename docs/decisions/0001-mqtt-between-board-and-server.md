# MQTT between the board and the server

The board and the server talk over **MQTT**. Both connect to a broker (Mosquitto). The server publishes the state the light should have, and the board subscribes to it, switches the relay and publishes the state it really has.

The reasons:

- **It is instant.** The board keeps one connection open, so a command arrives right away.
- **The board opens the connection.** It sits behind a home router, and nothing has to be opened on that router.
- **Restarts are handled.** The broker keeps the last message of a topic (a *retained* message). After a restart the light is off, then the board reconnects and reports its state. *Update 2026-12-30:* this first said the board receives the state it should have from a retained command. Commands are no longer retained (see [mqtt.md](../mqtt.md)): an old command must not switch the lamp, the same rule as for the pump below.
- **We know when the board is gone.** The broker announces it when the board's connection drops (a *last will* message).
- **It fits what comes later:** pump commands and sensor readings.

## Considered options

**HTTP, the server calls the board.** Simple and easy to test, but the server cannot reach a board behind a home router without opening the router or adding a tunnel.

**HTTP, the board polls the server.** The simplest idea, but every command is delayed, most requests are pointless, and MicroPython's basic HTTP client blocks the other asyncio tasks while it waits.

## Consequences

- One more program to run: the broker.
- The broker is reachable from the internet, so it needs TLS and a password, and each client may use only its own topics.
- TLS needs a lot of memory for an ESP32. This has to be tested on the board early.
- **Safety rules live on the board, never on the server.** The connection can drop at any moment, so for example the pump's time limit must work without it.
- A command to run the pump must never be a retained message. Otherwise the pump would run again after every reconnect.
