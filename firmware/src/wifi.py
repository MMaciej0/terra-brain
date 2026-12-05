import time

import network


def connect(ssid, password, hostname, max_attempts=10):
    """Connect to Wi-Fi as a station. Return the WLAN object, or None on timeout."""
    network.hostname(hostname)
    wlan = network.WLAN(network.STA_IF)
    wlan.active(True)

    if wlan.isconnected():
        print(f"Already connected to Wi-Fi. IP: {_ip_address(wlan)}")
        return wlan

    wlan.connect(ssid, password)

    attempt = 1
    while not wlan.isconnected() and attempt <= max_attempts:
        print(f"Connecting to Wi-Fi, attempt {attempt} of {max_attempts}")
        attempt += 1
        time.sleep(1)

    if wlan.isconnected():
        print(f"Connected to Wi-Fi. IP: {_ip_address(wlan)}")
        return wlan

    print(f"Wi-Fi connection timed out. Status: {wlan.status()}")
    wlan.disconnect()
    return None


def _ip_address(wlan):
    return wlan.ipconfig("addr4")[0]
