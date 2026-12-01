#!/bin/sh
# Download Ricks Clips' 15 most viewed Shorts + 1 fps frames for the v4 study. Run from the repo root in WSL:
#   sh pipeline/get-ricks-top15.sh
# Installs yt-dlp for you if it is missing. Videos stay local (.gitignore keeps *.mp4 out of git).
cd "$(dirname "$0")/.." || exit 1   # always work from the repo root, wherever the script is started
if [ -d pipeline/references/videos/ricks-clips/top15 ]; then mkdir -p references/videos/ricks-clips/top15 && cp -rn pipeline/references/videos/ricks-clips/top15/. references/videos/ricks-clips/top15/ && rm -rf pipeline/references && echo "moved earlier downloads to references/videos/ricks-clips/top15"; fi
if python3 -m yt_dlp --version >/dev/null 2>&1; then :; else
  echo "installing yt-dlp ..."
  python3 -m pip install --user -U yt-dlp 2>/dev/null || python3 -m pip install --user --break-system-packages -U yt-dlp || { echo "pip failed: run  sudo apt install -y python3-pip  then try again"; exit 1; }
fi
command -v ffmpeg >/dev/null || { echo "ffmpeg missing: run  sudo apt install -y ffmpeg  then try again"; exit 1; }
D=references/videos/ricks-clips/top15; mkdir -p "$D"
for id in VS1Z_Q-Klt8 7xS87iActkU 0m6G8pDtzNs Mz72MuPgnGY PL-Yro2meY4 eQR3pgMiUF0 GM9UKnZ6JFw QlDPMzGmYac aD73kaL_PtY HxqtHI62otM VKsamN3Fk4U nzbkkEZFM8g i4hYq1oSXTg WbRdDyaPuAU ZDy3xXA2iHk; do
  [ -f "$D/$id.mp4" ] || python3 -m yt_dlp -f "bv*[height<=1920]+ba/b" --merge-output-format mp4 --write-info-json -o "$D/%(id)s.%(ext)s" "https://www.youtube.com/shorts/$id" || echo "FAILED $id (run again later)"
  if [ -f "$D/$id.mp4" ] && [ ! -f "$D/frames/$id/f001.jpg" ]; then mkdir -p "$D/frames/$id"; ffmpeg -loglevel error -i "$D/$id.mp4" -vf "fps=1,scale=540:-2" -q:v 3 "$D/frames/$id/f%03d.jpg"; fi
done
echo "done: $(ls "$D"/*.mp4 2>/dev/null | wc -l) of 15 videos, frames in $D/frames"
