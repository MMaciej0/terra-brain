# Template for credentials.py, which holds the real values and is gitignored.
# Copy this file to credentials.py and fill in your values. Never commit credentials.py.

# ESP32 supports 2.4 GHz Wi-Fi only.
WIFI_SSID = "your-wifi-name"
WIFI_PASSWORD = "your-wifi-password"

# Used to upload code over Wi-Fi. Must be 4-9 characters.
WEBREPL_PASSWORD = "secret12"

# MQTT broker. Pick one setup:
# - development: the laptop's address (`hostname -I`), no TLS, no login
# - production: "terra.loopra.cc", TLS on, the board's login (MQTT_USER = "board")
MQTT_HOST = "192.168.1.100"
MQTT_TLS = False
MQTT_USER = ""
MQTT_PASSWORD = ""
