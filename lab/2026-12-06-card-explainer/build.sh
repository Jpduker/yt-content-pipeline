#!/bin/sh
# Card Explainer sample — rebuild from this folder (WSL or cloud). Needs: tools/lemo-opuscar set up (deps voice),
# pyloudnorm in its .venv, `npm i uisfx` here (CC0 UI sounds), the YT Audio Library track below.
#   sh build.sh [paper|night|toy] [--vo]
set -e
cd "$(dirname "$0")"; ROOT=$(cd ../.. && pwd); L=$ROOT/tools/lemo-opuscar; PY=$L/.venv/bin/python; TH=${1:-paper}
MUSIC="$ROOT/library/music/yt-audio-library/calm/Floating Lanterns - The Mini Vandals.mp3"
[ -d node_modules/uisfx ] || npm i -s uisfx
if [ "$2" = "--vo" ] || [ ! -f voices/dur.json ]; then $PY $L/core/tts/tts.py lines.json voices; $PY align.py lines.json voices; fi
python3 timeline.py
node $L/core/render/events.mjs film --size 1080x1920
$PY mix.py "$MUSIC" out/mix.wav organic
node $L/core/render/video.mjs film --fps 30 --workers 2 --size 1080x1920 --q theme=$TH --out out/v_$TH.mp4
mkdir -p final && ffmpeg -v error -y -i out/v_$TH.mp4 -i out/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart final/CX-sample-$TH.mp4
echo "built final/CX-sample-$TH.mp4"
