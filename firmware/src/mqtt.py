import asyncio
import json
import ssl

from mqtt_as import MQTTClient, config

import climate
import credentials
import light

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


# The feature that handles each topic the board subscribes to.
_handlers = {light.SET_TOPIC: light.handle_command}


async def handle_messages(client):
    """Hands each incoming message to the feature that owns its topic. Runs forever."""
    async for topic, msg, retained in client.queue:
        handler = _handlers.get(topic.decode())
        if handler:
            await handler(client, msg, retained)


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
    """After every connection: subscribe, then report the light state and online. Runs forever."""
    while True:
        await client.up.wait()
        client.up.clear()

        for topic in _handlers:
            await client.subscribe(topic, 1)

        # State first, so it's already fresh when the server sees online (docs/mqtt.md).
        await light.publish_state(client)
        await client.publish(
            STATUS_TOPIC, json.dumps({"state": "online"}), retain=True, qos=1
        )


def create_client():
    return MQTTClient(config)
