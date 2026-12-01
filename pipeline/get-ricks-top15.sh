#!/bin/sh
# Download Ricks Clips' 15 most viewed Shorts + 1 fps frames for the v4 study (run in WSL from the repo root):
#   sh references/videos/ricks-clips/get-top15.sh
# Needs yt-dlp (pip install --user yt-dlp) and ffmpeg. Videos stay local (.gitignore keeps *.mp4 out of git).
set -e
D=references/videos/ricks-clips/top15; mkdir -p $D
for id in VS1Z_Q-Klt8 7xS87iActkU 0m6G8pDtzNs Mz72MuPgnGY PL-Yro2meY4 eQR3pgMiUF0 GM9UKnZ6JFw QlDPMzGmYac aD73kaL_PtY HxqtHI62otM VKsamN3Fk4U nzbkkEZFM8g i4hYq1oSXTg WbRdDyaPuAU ZDy3xXA2iHk; do
  [ -f $D/$id.mp4 ] || yt-dlp -f "bv*[height<=1920]+ba/b" --merge-output-format mp4 --write-info-json -o "$D/%(id)s.%(ext)s" "https://www.youtube.com/shorts/$id"
  mkdir -p $D/frames/$id; [ -f $D/frames/$id/f001.jpg ] || ffmpeg -loglevel error -i $D/$id.mp4 -vf "fps=1,scale=540:-2" -q:v 3 $D/frames/$id/f%03d.jpg
done
echo "done: $(ls $D/*.mp4 | wc -l) videos, frames in $D/frames"
