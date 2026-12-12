import asyncio


async def signal_wifi_status(wlan, led):
    while True:
        if wlan.isconnected():
            led.value(1)
        else:
            led.value(not led.value())

        await asyncio.sleep(1)
