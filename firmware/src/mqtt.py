import credentials
import light
from mqtt_as import MQTTClient, config

LIGHT_SET_TOPIC = "terra/light/set"
LIGHT_STATE_TOPIC = "terra/light/state"
STATUS_TOPIC = "terra/status"

config["ssid"] = credentials.WIFI_SSID
config["wifi_pw"] = credentials.WIFI_PASSWORD
config["server"] = credentials.MQTT_HOST
config["queue_len"] = 1
config["keepalive"] = 20
config["will"] = (STATUS_TOPIC, "offline", True, 1)


async def handle_messages(client):
    """Switch the light when a command arrives. Runs forever."""
    async for topic, msg, _retained in client.queue:
        topic = topic.decode()
        message = msg.decode()

        if topic != LIGHT_SET_TOPIC:
            continue

        if message == "on":
            light.on()
            await publish_light_state(client)
        elif message == "off":
            light.off()
            await publish_light_state(client)
        else:
            print(f"Unknown light command: {message}")


async def publish_light_state(client):
    state = "on" if light.is_on() else "off"
    await client.publish(LIGHT_STATE_TOPIC, state, retain=True, qos=1)


async def on_connect(client):
    while True:
        await client.up.wait()  # Wait on an Event
        client.up.clear()
        await client.subscribe(LIGHT_SET_TOPIC, 1)
        await publish_light_state(client)
        await client.publish(STATUS_TOPIC, "online", retain=True, qos=1)


def create_client():
    return MQTTClient(config)
