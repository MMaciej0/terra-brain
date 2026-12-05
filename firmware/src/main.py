import credentials
import webrepl
import wifi

HOSTNAME = "terra-brain"

wlan = wifi.connect(
    credentials.WIFI_SSID,
    credentials.WIFI_PASSWORD,
    hostname=HOSTNAME,
)

if wlan is not None:
    webrepl.start(password=credentials.WEBREPL_PASSWORD)
