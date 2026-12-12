import asyncio
import time

import webrepl
from machine import Pin

import credentials
import wifi


async def signal_wifi_status(wlan, led):
    while True:
        if wlan.isconnected():
            led.value(1)
        else:
            led.value(not led.value())

        await asyncio.sleep(1)


HOSTNAME = "terra-brain"
LED_PIN = 23

led = Pin(LED_PIN, Pin.OUT)
led.value(0)

wlan = None

while wlan is None:
    wlan = wifi.connect(
        credentials.WIFI_SSID,
        credentials.WIFI_PASSWORD,
        hostname=HOSTNAME,
    )
    if wlan is None:
        time.sleep(5)

webrepl.start(password=credentials.WEBREPL_PASSWORD)

asyncio.run(signal_wifi_status(wlan, led))
