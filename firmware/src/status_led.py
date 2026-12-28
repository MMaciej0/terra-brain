import asyncio

from machine import Pin

LED_PIN = 23

_led = Pin(LED_PIN, Pin.OUT, value=0)


async def signal_wifi_status(wlan):
    """Steady on while Wi-Fi is connected, blinking while it isn't. Runs forever."""
    while True:
        if wlan.isconnected():
            _led.value(1)
        else:
            _led.value(not _led.value())

        await asyncio.sleep(1)
