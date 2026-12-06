import credentials
import webrepl
import wifi
from machine import Pin

HOSTNAME = "terra-brain"
LED_PIN = 23

led = Pin(LED_PIN, Pin.OUT)
led.value(0)

wlan = wifi.connect(
    credentials.WIFI_SSID,
    credentials.WIFI_PASSWORD,
    hostname=HOSTNAME,
)

if wlan is not None:
    webrepl.start(password=credentials.WEBREPL_PASSWORD)
    led.value(1)
