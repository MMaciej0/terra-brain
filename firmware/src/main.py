import asyncio

import network
import webrepl

import climate
import connection
import credentials
import exception_handler
import light  # noqa: F401  (switches the relay off at startup)
import mqtt
import status_led

HOSTNAME = "terra-brain"


async def main():
    # Background tasks (like mqtt_as reconnecting) would otherwise die silently.
    asyncio.get_event_loop().set_exception_handler(exception_handler.handle_exception)

    network.hostname(HOSTNAME)  # must be set before Wi-Fi is switched on
    client = mqtt.create_client()  # also switches Wi-Fi on
    wlan = network.WLAN(network.STA_IF)

    # Start before connecting, so uploads work even when the broker is down.
    webrepl.start(password=credentials.WEBREPL_PASSWORD)

    wifi_status_signal = asyncio.create_task(status_led.signal_wifi_status(wlan))
    asyncio.create_task(mqtt.on_connect(client))
    asyncio.create_task(mqtt.handle_messages(client))
    asyncio.create_task(climate.publish_forever(client))

    await connection.connect(client, wlan)
    await wifi_status_signal  # never finishes, keeps the program running


try:
    asyncio.run(main())
except Exception as error:  # noqa: BLE001  (last resort: restart on any crash)
    exception_handler.restart_after(error)
