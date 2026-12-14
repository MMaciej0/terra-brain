import asyncio

import credentials
import light  # noqa: F401  (switches the relay off at startup)
import mqtt
import network
import status_led
import webrepl
from machine import Pin

HOSTNAME = "terra-brain"
LED_PIN = 23

led = Pin(LED_PIN, Pin.OUT)
led.value(0)


async def main():
    network.hostname(HOSTNAME)  # must be set before Wi-Fi is switched on
    client = mqtt.create_client()  # also switches Wi-Fi on
    wlan = network.WLAN(network.STA_IF)

    # Start before connecting, so uploads work even when the broker is down.
    webrepl.start(password=credentials.WEBREPL_PASSWORD)

    wifi_status_signal = asyncio.create_task(status_led.signal_wifi_status(wlan, led))
    asyncio.create_task(mqtt.subscribe_on_connect(client))
    asyncio.create_task(mqtt.handle_messages(client))

    # Only the first connection is retried here. Later, the library reconnects by itself.
    while True:
        try:
            await client.connect()
            break
        except OSError as error:
            print(f"Connection failed: {error}")
            wlan.disconnect()
            await asyncio.sleep(5)

    await wifi_status_signal  # never finishes, keeps the program running


asyncio.run(main())
