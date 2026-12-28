import asyncio

import network
import ntptime
import webrepl
from machine import Pin

import credentials
import exception_handler
import light  # noqa: F401  (switches the relay off at startup)
import mqtt
import status_led

HOSTNAME = "terra-brain"
LED_PIN = 23

led = Pin(LED_PIN, Pin.OUT)
led.value(0)


async def wifi_up(wlan):
    wlan.connect(credentials.WIFI_SSID, credentials.WIFI_PASSWORD)

    for _ in range(20):
        if wlan.isconnected():
            return
        await asyncio.sleep(1)
    raise OSError("Wi-Fi connect timed out")


async def main():
    # Background tasks (like mqtt_as reconnecting) would otherwise die silently.
    asyncio.get_event_loop().set_exception_handler(exception_handler.handle_exception)

    network.hostname(HOSTNAME)  # must be set before Wi-Fi is switched on
    client = mqtt.create_client()  # also switches Wi-Fi on
    wlan = network.WLAN(network.STA_IF)

    # Start before connecting, so uploads work even when the broker is down.
    webrepl.start(password=credentials.WEBREPL_PASSWORD)

    wifi_status_signal = asyncio.create_task(status_led.signal_wifi_status(wlan, led))
    asyncio.create_task(mqtt.on_connect(client))
    asyncio.create_task(mqtt.handle_messages(client))
    asyncio.create_task(mqtt.publish_climate(client))

    # Only the first connection is retried here; later mqtt_as reconnects by itself.
    while True:
        try:
            # Joined here, not by mqtt_as: the clock must be set between Wi-Fi and TLS,
            # or TLS rejects the certificate as "not yet valid" (the clock says 2000).
            await wifi_up(wlan)
            if credentials.MQTT_TLS:
                ntptime.settime()
            await client.connect()
            break
        # ValueError: the broker's TLS certificate was rejected.
        except (OSError, ValueError) as error:
            print(f"Connection failed: {error}")
            wlan.disconnect()
            await asyncio.sleep(5)

    await wifi_status_signal  # never finishes, keeps the program running


try:
    asyncio.run(main())
except Exception as error:  # noqa: BLE001  (last resort: restart on any crash)
    exception_handler.restart_after(error)
