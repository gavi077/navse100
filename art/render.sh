#!/usr/bin/env bash
set -eu
# Run from the project root. Node 24, libzstd-dev, ffmpeg, ImageMagick.
# Zstd depth keyframes cover one full turn. No runtime 3D dependencies.
mkdir -p art/frames dist/views
g++ -ffast-math -O3 -march=native -fopenmp art/island.cpp -o art/island -lzstd
art/island 1440 1445 1 960 2
art/island 0 1440 1 960 2
node art/stills.mjs
node art/film.mjs
