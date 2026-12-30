#!/usr/bin/env bash
set -eu
# Run from the site root. Intermediate geometry takes about 4.4 GB.
mkdir -p art/frames dist/views
g++ -ffast-math -O3 -march=native -fopenmp art/island.cpp -o art/island -l:libwebp.so.7
art/island 0 720 1 896 2 92
art/island 0 720 1 896 2 92 mid
art/island 720 725 1 960 2 90
node art/film.mjs
node art/stills.mjs
