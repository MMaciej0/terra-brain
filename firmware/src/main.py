import asyncio

import network
import webrepl
from machine import Pin

import credentials
import light  # noqa: F401  (switches the relay off at startup)
import status_led
import wifi

HOSTNAME = "terra-brain"
LED_PIN = 23

led = Pin(LED_PIN, Pin.OUT)
led.value(0)


async def main():
    wlan = network.WLAN(network.STA_IF)

    wifi_status_signal = asyncio.create_task(status_led.signal_wifi_status(wlan, led))

    while not wlan.isconnected():
        await wifi.connect(
            wlan,
            credentials.WIFI_SSID,
            credentials.WIFI_PASSWORD,
            hostname=HOSTNAME,
        )
        if not wlan.isconnected():
            await asyncio.sleep(5)

    webrepl.start(password=credentials.WEBREPL_PASSWORD)

    await wifi_status_signal


asyncio.run(main())
