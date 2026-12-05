# terra-brain firmware commands. Run `make help` to list them.
# Run from the firmware/ folder. Recipe lines MUST be indented with a TAB.

# --- Settings (override on the command line, e.g. `make repl HOST=192.168.1.23`) ---
PORT    ?= /dev/ttyUSB0
HOST    ?= terra-brain.local
WEBREPL ?= $(HOME)/projects/tools/webrepl/webrepl_cli.py
BIN     := .venv/bin

# Prints the WebREPL password from src/credentials.py, or fails with a clear error.
# Recipes using it start with @ so Make never echoes the password.
GET_PASSWORD := python3 -I tools/webrepl_password.py

# Board files: everything in src/ except templates like credentials.example.py
SRC := $(filter-out %.example.py,$(wildcard src/*.py))

.PHONY: help deploy upload repl repl-usb deploy-usb monitor ping flash

help: ## List all commands
	@grep -E '^[a-z-]+:.*## ' $(MAKEFILE_LIST) | awk -F':.*## ' '{printf "  make %-12s %s\n", $$1, $$2}'

# --- Over Wi-Fi (WebREPL) ---

deploy: ## Upload all files from src/ over Wi-Fi
	@password=$$($(GET_PASSWORD)) || exit 1; \
	for f in $(SRC); do \
		echo "--> $$f"; \
		python3 $(WEBREPL) -p "$$password" $$f $(HOST):/$$(basename $$f) || exit 1; \
	done
	@echo "Done. Restart the board to run the new code: make repl, then machine.reset()"

upload: ## Upload one file over Wi-Fi: make upload FILE=main.py
	@test -n "$(FILE)" || { echo "Usage: make upload FILE=main.py"; exit 1; }
	@password=$$($(GET_PASSWORD)) || exit 1; \
	python3 $(WEBREPL) -p "$$password" src/$(FILE) $(HOST):/$(FILE)

repl: ## Open a REPL over Wi-Fi (exit with Ctrl+])
	@password=$$($(GET_PASSWORD)) || exit 1; \
	python3 $(WEBREPL) -p "$$password" $(HOST)

ping: ## Check the board is online
	ping -c 3 $(HOST)

# --- Over USB (CP2102 adapter) ---

repl-usb: ## Open a REPL over USB (exit with Ctrl+])
	$(BIN)/mpremote connect $(PORT)

deploy-usb: ## Upload all files from src/ over USB, then restart (recovery when Wi-Fi is down)
	@for f in $(SRC); do \
		$(BIN)/mpremote connect $(PORT) cp $$f :$$(basename $$f) || exit 1; \
	done
	$(BIN)/mpremote connect $(PORT) reset

monitor: ## Watch the board's serial output, e.g. boot log (exit with Ctrl+])
	$(BIN)/python -m serial.tools.miniterm $(PORT) 115200

flash: ## Erase and flash MicroPython: make flash FW=~/Downloads/ESP32_GENERIC-....bin
	@test -n "$(FW)" || { echo "Usage: make flash FW=path/to/firmware.bin"; exit 1; }
	@printf "Bootloader mode: hold IO0, tap EN, release IO0. Then press Enter... "; read _
	$(BIN)/esptool --chip esp32 --port $(PORT) --before no-reset erase-flash
	@printf "Bootloader mode again: hold IO0, tap EN, release IO0. Then press Enter... "; read _
	$(BIN)/esptool --chip esp32 --port $(PORT) --before no-reset --baud 460800 write-flash 0x1000 $(FW)
	@echo "Done. Tap EN (alone) to boot MicroPython, then: make deploy-usb"
