# MQTT topics

How the server and the board talk. The reasons are in [ADR-0001](decisions/0001-mqtt-between-board-and-server.md).

| Topic | Direction | Message | Retained |
|---|---|---|---|
| `terra/light/set` | server → board | `{"state":"on"}` or `{"state":"off"}` | no |
| `terra/light/state` | board → server | `{"state":"on"}` or `{"state":"off"}` | yes |
| `terra/status` | board → server, `offline` comes from the broker | `{"state":"online"}` or `{"state":"offline"}` | yes |
| `terra/climate/top` | board → server, every 60 s | `{"temperature":23.1,"humidity":50.8}` (°C, %, 1 decimal) | no |

Light and status messages are JSON objects with a `state` key, sent with QoS 1. Climate readings are sent with QoS 0 and not retained: a lost or old reading isn't worth keeping, the next one comes a minute later. When the probe can't be read, the board skips that reading. More keys may be added later; readers must ignore keys they don't know.

**A new topic also needs a line for each side in `mosquitto/production/acl`.** The production broker denies every topic not listed there, and it drops a denied QoS 0 message without telling the sender, so the board looks fine while nothing arrives. The local broker has no ACL, so this only shows up after a deploy.

- **Retained** means the broker keeps the last message and hands it to anyone who subscribes later. Commands are never retained: an old command must not switch the lamp after a power cut or a reconnect, so the light starts off and waits for a new one. The board also ignores a retained command, in case one is left on the broker. To clear one, publish an empty retained message to the topic (`mosquitto_pub -t terra/light/set -r -n`).
- `set` is what the light **should** be, `state` is what the relay **really** is. A command is done only when the board confirms it on `state`.
- The board reports its state after every valid command and after every connection. The same state can arrive more than once, so the server must not treat a message as a change.
- The board ignores any other message on `terra/light/set` (not JSON, no `state`, or an unknown value) and prints it to its console.
- After every connection the board first reports its light state and then `online`, so the state is already fresh when the server sees `online`.
- `{"state":"offline"}` is the board's *last will*: the broker publishes it about 30 seconds after the board goes silent. It means the broker cannot hear the board, not that the light is off.
- If the server loses its own connection to the broker, the last status can be out of date, so it must treat the board's status as unknown.

## Local broker

Run from the repo root. It accepts anyone on the home network without a password, so it is for development only. It saves nothing to disk, so a restart clears all retained messages.

```sh
docker compose -f docker-compose-dev.yml up -d
docker compose -f docker-compose-dev.yml exec mosquitto mosquitto_sub -t 'terra/#' -v          # watch all messages
docker compose -f docker-compose-dev.yml exec mosquitto mosquitto_pub -t terra/light/set -m '{"state":"on"}' -r -q 1   # switch the light on
```
