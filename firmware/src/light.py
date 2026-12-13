from machine import Pin

LIGHT_PIN = 16
_relay = Pin(LIGHT_PIN, Pin.OUT, value=0)


def on():
    _relay.value(1)


def off():
    _relay.value(0)


def is_on():
    return _relay.value() == 1
