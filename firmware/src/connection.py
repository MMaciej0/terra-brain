import asyncio

import ntptime

import credentials

WIFI_TIMEOUT_S = 20
RETRY_DELAY_S = 5


async def _wifi_up(wlan):
    wlan.connect(credentials.WIFI_SSID, credentials.WIFI_PASSWORD)

    for _ in range(WIFI_TIMEOUT_S):
        if wlan.isconnected():
            return
        await asyncio.sleep(1)
    raise OSError("Wi-Fi connect timed out")


async def connect(client, wlan):
    """Joins Wi-Fi and the broker, retrying until both work.

    Only the first connection is done here; later mqtt_as reconnects by itself.
    """
    while True:
        try:
            # Joined here, not by mqtt_as: the clock must be set between Wi-Fi and TLS,
            # or TLS rejects the certificate as "not yet valid" (the clock says 2000).
            await _wifi_up(wlan)
            if credentials.MQTT_TLS:
                ntptime.settime()
            await client.connect()
            return
        # ValueError: the broker's TLS certificate was rejected.
        except (OSError, ValueError) as error:
            print(f"Connection failed: {error}")
            wlan.disconnect()
            await asyncio.sleep(RETRY_DELAY_S)
