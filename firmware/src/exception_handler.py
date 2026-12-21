import sys
import time

import machine

RESTART_DELAY_S = 60


def restart_after(error):
    sys.print_exception(error)
    print(f"Restarting in {RESTART_DELAY_S} s")
    # The wait keeps a permanent error from becoming a restart loop that clicks the
    # relay and floods the broker, and leaves time to read the error over USB.
    time.sleep(RESTART_DELAY_S)
    machine.reset()


def handle_exception(_loop, context):
    restart_after(context["exception"])
