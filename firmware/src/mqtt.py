import asyncio
import json
import ssl

from mqtt_as import MQTTClient, config

import climate
import credentials
import light

LIGHT_SET_TOPIC = "terra/light/set"
LIGHT_STATE_TOPIC = "terra/light/state"
STATUS_TOPIC = "terra/status"
CLIMATE_TOPIC_TOP = "terra/climate/top"
CLIMATE_INTERVAL_S = 60

config["ssid"] = credentials.WIFI_SSID
config["wifi_pw"] = credentials.WIFI_PASSWORD
config["server"] = credentials.MQTT_HOST
config["queue_len"] = 1
config["keepalive"] = 20
config["will"] = (STATUS_TOPIC, json.dumps({"state": "offline"}), True, 1)

if credentials.MQTT_TLS:
    with open("isrg_root_x1.der", "rb") as ca_file:
        ca = ca_file.read()

    config["ssl"] = True
    config["ssl_params"] = {
        "server_hostname": credentials.MQTT_HOST,
        "cert_reqs": ssl.CERT_REQUIRED,
        "cadata": ca,
    }
    config["user"] = credentials.MQTT_USER
    config["password"] = credentials.MQTT_PASSWORD


async def handle_messages(client):
    """Switch the light when a command arrives. Runs forever."""
    async for topic, msg, retained in client.queue:
        topic = topic.decode()

        if topic != LIGHT_SET_TOPIC:
            continue

        # A command counts only when it is sent. A retained one is old, and the broker
        # re-sends it on every reconnect, which would switch the light again.
        if retained:
            print("Ignored a retained command:", msg)
            continue

        try:
            data = json.loads(msg)
        except ValueError:
            print("Not valid JSON:", msg)
            continue

        if not isinstance(data, dict):
            print("Data need to be valid key value pair JSON")
            continue

        state = data.get("state")

        if state == "on":
            light.on()
            await publish_light_state(client)
        elif state == "off":
            light.off()
            await publish_light_state(client)
        else:
            print(f"Unknown light command: {state}")


async def publish_light_state(client):
    state = "on" if light.is_on() else "off"
    await client.publish(
        LIGHT_STATE_TOPIC, json.dumps({"state": state}), retain=True, qos=1
    )


async def publish_climate(client):
    """Reads the probe and publishes the reading every CLIMATE_INTERVAL_S. Runs forever."""
    while True:
        try:
            temperature, humidity = await climate.read_sht30()
            payload = json.dumps({"temperature": temperature, "humidity": humidity})
            # TODO: while MQTT is down, publish waits for the connection and then sends this
            # older reading, which the server takes as fresh. Skip readings while offline.
            await client.publish(CLIMATE_TOPIC_TOP, payload, retain=False, qos=0)
        # OSError: the probe doesn't answer. ValueError: the reading got corrupted (CRC).
        # Caught so one bad reading skips a minute instead of restarting the board.
        except (OSError, ValueError) as error:
            print("Climate reading failed:", error)

        await asyncio.sleep(CLIMATE_INTERVAL_S)


async def on_connect(client):
    while True:
        await client.up.wait()
        client.up.clear()
        await client.subscribe(LIGHT_SET_TOPIC, 1)
        await publish_light_state(client)
        await client.publish(
            STATUS_TOPIC, json.dumps({"state": "online"}), retain=True, qos=1
        )


def create_client():
    return MQTTClient(config)
