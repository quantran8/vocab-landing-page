#!/bin/sh
# Web copies of the product film: assets/film.mp4, film-720.mp4 (phones) and film-poster.jpg. Then run `npm run build`.
# sh scripts/film.sh <film.mp4> [poster time in seconds: pick a frame whose middle is clear for the play button]
# The sound is copied: encoding it again at a lower rate clips the opening beat.
set -eu
cd "$(dirname "$0")/.."
web() { ffmpeg -v error -y -i "$1" -vf "scale=$2:-2" -c:v libx264 -preset slow -crf "$3" -pix_fmt yuv420p -c:a copy -map_metadata -1 -movflags +faststart "$4"; }
web "$1" 1920 24 assets/film.mp4
web "$1" 1280 26 assets/film-720.mp4
ffmpeg -v error -y -ss "${2:-24}" -i "$1" -frames:v 1 -vf scale=1600:-2 -q:v 4 assets/film-poster.jpg
