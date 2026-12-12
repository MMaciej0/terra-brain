import asyncio
import time

import webrepl
from machine import Pin

import credentials
import wifi


async def blink_led(pin):
    while True:
        pin.value(not pin.value())
        await asyncio.sleep(0.5)


HOSTNAME = "terra-brain"
LED_PIN = 23

led = Pin(LED_PIN, Pin.OUT)
led.value(0)

wlan = None

while wlan is None:
    led.value(0)
    wlan = wifi.connect(
        credentials.WIFI_SSID,
        credentials.WIFI_PASSWORD,
        hostname=HOSTNAME,
    )
    if wlan is None:
        time.sleep(5)

webrepl.start(password=credentials.WEBREPL_PASSWORD)

# led.value(1)
asyncio.run(blink_led(led))
