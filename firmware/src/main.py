import credentials
import wifi

HOSTNAME = "terra-brain"

wlan = wifi.connect(
    credentials.WIFI_SSID,
    credentials.WIFI_PASSWORD,
    hostname=HOSTNAME,
)
