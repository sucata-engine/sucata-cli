#!/usr/bin/env bash

set -e

echo "Building Sucata CLI for Unix..."

echo "Building sucata CLI..."
if [ -n "$SUCATA_LINKER_FLAGS" ]; then
  odin build src/ -out:sucata -o:speed -extra-linker-flags:"$SUCATA_LINKER_FLAGS"
else
  odin build src/ -out:sucata -o:speed
fi

echo "Done!"
