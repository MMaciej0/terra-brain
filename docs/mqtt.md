# MQTT topics

How the server and the board talk. The reasons are in [ADR-0001](decisions/0001-mqtt-between-board-and-server.md).

| Topic | Direction | Message | Retained |
|---|---|---|---|
| `terra/light/set` | server → board | `on` or `off` | yes |
| `terra/light/state` | board → server | `on` or `off` | yes |
| `terra/status` | board → server, `offline` comes from the broker | `online` or `offline` | yes |

- **Retained** means the broker keeps the last message. After a power cut the light starts off, then the board reconnects and follows the last command.
- `set` is what the light **should** be, `state` is what the relay **really** is. A command is done only when the board confirms it on `state`.
- The board reports its state after every valid command and after every connection. The same state can arrive more than once, so the server must not treat a message as a change.
- The board ignores any other message on `terra/light/set` and prints it to its console.
- After every connection the board first reports its light state and then `online`, so the state is already fresh when the server sees `online`.
- `offline` is the board's *last will*: the broker publishes it about 30 seconds after the board goes silent. It means the broker cannot hear the board, not that the light is off.
- If the server loses its own connection to the broker, the last status can be out of date, so it must treat the board's status as unknown.

## Local broker

Run from the repo root. It accepts anyone on the home network without a password, so it is for development only. It saves nothing to disk, so a restart clears all retained messages.

```sh
docker compose -f docker-compose-dev.yml up -d
docker compose -f docker-compose-dev.yml exec mosquitto mosquitto_sub -t 'terra/#' -v          # watch all messages
docker compose -f docker-compose-dev.yml exec mosquitto mosquitto_pub -t terra/light/set -m on -r   # switch the light on
```
