import credentials
import light
from mqtt_as import MQTTClient, config

config["ssid"] = credentials.WIFI_SSID
config["wifi_pw"] = credentials.WIFI_PASSWORD
config["server"] = credentials.MQTT_HOST
config["queue_len"] = 1

LIGHT_SET_TOPIC = "terra/light/set"


async def handle_messages(client):
    """Switch the light when a command arrives. Runs forever."""
    async for topic, msg, _retained in client.queue:
        topic = topic.decode()
        message = msg.decode()

        if topic != LIGHT_SET_TOPIC:
            continue

        if message == "on":
            light.on()
        elif message == "off":
            light.off()
        else:
            print(f"Unknown light command: {message}")


async def subscribe_on_connect(client):
    while True:
        await client.up.wait()  # Wait on an Event
        client.up.clear()
        await client.subscribe(LIGHT_SET_TOPIC, 1)


def create_client():
    return MQTTClient(config)
