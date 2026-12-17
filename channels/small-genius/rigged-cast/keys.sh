# quick look: sh keys.sh [extra args for blender/film.py]
python film.py > shots/check.txt 2>&1 || tail -5 shots/check.txt
sh bl.sh -P blender/film.py -- out/keys24 --keys --again --pct 35 --spp 12 "$@" 2>&1 | grep -E "Error|File \"C|FRAME" | tail -8
python contact.py out/keys24 shots/k1.jpg 8 24 1-16; python contact.py out/keys24 shots/k2.jpg 8 24 17-32
