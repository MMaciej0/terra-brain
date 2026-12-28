import asyncio
import json

from machine import I2C, Pin

# Top probe. SDA/SCL follow the soldering, the reverse of the first plan (docs/hardware.md).
SDA_PIN = 22
SCL_PIN = 21
ADDRESS = 0x44
# Single shot, high repeatability, no clock stretching (SHT30 datasheet, table 9).
MEASURE = b"\x24\x00"

TOPIC = "terra/climate/top"
INTERVAL_S = 60

_i2c = I2C(0, sda=Pin(SDA_PIN), scl=Pin(SCL_PIN), freq=100_000)
# Reused for every reading, so a reading doesn't create a new bytes object.
_buffer = bytearray(6)


def _crc_ok(data, expected):
    """Checks that data arrived intact: computes the checksum (CRC) the sensor
    computed before sending, and compares it with the one it sent (expected).

    The recipe is fixed by the SHT30 datasheet: CRC-8, polynomial 0x31, start 0xFF.
    """
    # Start value from the datasheet.
    crc = 0xFF

    for byte in data:
        # ^ is XOR: mixes the next data byte into the checksum, bit by bit.
        crc ^= byte

        # Process the byte one bit at a time, 8 bits in a byte.
        for _ in range(8):
            # 0x80 is 1000 0000: true when the highest bit of crc is 1.
            top_bit_set = crc & 0x80

            # << 1 shifts all bits one place left (same as multiplying by 2).
            crc = crc << 1

            # The bit that falls off the top decides whether the polynomial gets mixed in.
            if top_bit_set:
                crc = crc ^ 0x31

            # Shifting can make the number grow past 8 bits (Python numbers have no limit).
            # & 0xFF keeps only the lowest 8 bits, so crc stays one byte (0-255).
            crc = crc & 0xFF

    return crc == expected


async def read_sht30():
    """Measures once and returns (temperature in °C, humidity in %).

    Raises OSError if the probe doesn't answer, ValueError if the data got corrupted.
    """
    _i2c.writeto(ADDRESS, MEASURE)
    # The measurement takes up to 15 ms. await lets MQTT and the LED run meanwhile.
    await asyncio.sleep_ms(20)
    _i2c.readfrom_into(ADDRESS, _buffer)

    # Bytes: [temp high, temp low, temp CRC, humidity high, humidity low, humidity CRC].
    # memoryview slices point into _buffer instead of copying it.
    data = memoryview(_buffer)
    if not _crc_ok(data[0:2], _buffer[2]) or not _crc_ok(data[3:5], _buffer[5]):
        raise ValueError("SHT30 CRC mismatch")

    # Two bytes make one 16-bit number from 0 to 65535: high * 256 + low.
    raw_temperature = (_buffer[0] << 8) | _buffer[1]
    raw_humidity = (_buffer[3] << 8) | _buffer[4]

    # The datasheet maps 0..65535 onto -45..130 °C and 0..100 %.
    temperature = -45 + 175 * raw_temperature / 65535
    humidity = 100 * raw_humidity / 65535

    return round(temperature, 1), round(humidity, 1)


async def publish_forever(client):
    """Reads the probe and publishes the reading every INTERVAL_S. Runs forever."""
    while True:
        # Offline, publish would wait for the broker and then send this reading late,
        # and the server would take it as fresh. Checking every second instead also
        # sends a fresh reading right after a (re)connection.
        if not client.isconnected():
            await asyncio.sleep(1)
            continue

        try:
            temperature, humidity = await read_sht30()
            payload = json.dumps({"temperature": temperature, "humidity": humidity})
            await client.publish(TOPIC, payload, retain=False, qos=0)
        # OSError: the probe doesn't answer. ValueError: the reading got corrupted (CRC).
        # Caught so one bad reading skips a minute instead of restarting the board.
        except (OSError, ValueError) as error:
            print("Climate reading failed:", error)

        await asyncio.sleep(INTERVAL_S)
