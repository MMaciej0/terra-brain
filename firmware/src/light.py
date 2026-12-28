import json

from machine import Pin

LIGHT_PIN = 16
SET_TOPIC = "terra/light/set"
STATE_TOPIC = "terra/light/state"

_relay = Pin(LIGHT_PIN, Pin.OUT, value=0)


def on():
    _relay.value(1)


def off():
    _relay.value(0)


def is_on():
    return _relay.value() == 1


async def publish_state(client):
    state = "on" if is_on() else "off"
    await client.publish(STATE_TOPIC, json.dumps({"state": state}), retain=True, qos=1)


async def handle_command(client, msg, retained):
    """Switches the light on a message from SET_TOPIC, then reports the new state."""
    # A command counts only when it is sent. A retained one is old, and the broker
    # re-sends it on every reconnect, which would switch the light again.
    if retained:
        print("Ignored a retained command:", msg)
        return

    try:
        data = json.loads(msg)
    except ValueError:
        print("Not valid JSON:", msg)
        return

    if not isinstance(data, dict):
        print("Not a JSON object:", msg)
        return

    state = data.get("state")

    if state == "on":
        on()
    elif state == "off":
        off()
    else:
        print(f"Unknown light command: {state}")
        return

    await publish_state(client)
