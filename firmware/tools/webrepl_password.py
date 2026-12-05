"""Print WEBREPL_PASSWORD from src/credentials.py, or exit with an error.

Used by the Makefile so WebREPL commands don't ask for the password.
Runs on the PC, not on the board. Run it from the firmware/ folder.
"""

import sys

sys.path.insert(0, "src")

try:
    import credentials
except ImportError:
    sys.exit(
        "error: src/credentials.py not found. "
        "Copy src/credentials.example.py to src/credentials.py and fill it in."
    )

password = getattr(credentials, "WEBREPL_PASSWORD", None)

if not password:
    sys.exit("error: WEBREPL_PASSWORD is missing in src/credentials.py")

if not 4 <= len(password) <= 9:
    sys.exit("error: WEBREPL_PASSWORD in src/credentials.py must be 4-9 characters")

print(password)
