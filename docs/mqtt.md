# MQTT topics

How the server and the board talk. The reasons are in [ADR-0001](decisions/0001-mqtt-between-board-and-server.md).

| Topic | Direction | Message | Retained |
|---|---|---|---|
| `terra/light/set` | server → board | `on` or `off` | yes |

- **Retained** means the broker keeps the last message. After a power cut the light starts off, then the board reconnects and follows the last command.
- The board ignores any other message on this topic and prints it to its console.

## Local broker

Run from the repo root. It accepts anyone on the home network without a password, so it is for development only.

```sh
docker compose -f docker-compose-dev.yml up -d
docker compose -f docker-compose-dev.yml exec mosquitto mosquitto_sub -t 'terra/#' -v          # watch all messages
docker compose -f docker-compose-dev.yml exec mosquitto mosquitto_pub -t terra/light/set -m on -r   # switch the light on
```
