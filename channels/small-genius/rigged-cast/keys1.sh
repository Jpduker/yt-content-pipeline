# kit 1 key frames: sh keys1.sh [frames]
rm -f out/keys30/*.png; mkdir -p out; O="$(cygpath -m "$PWD")/out/keys30"; (cd ../pipeline-compare/winklore && node shorts/pink-cell/stills.mjs "$O" 0.35 $1 2>&1 | tail -${2:-4})
python contact.py out/keys30 shots/w1.jpg 8 30 1-16; python contact.py out/keys30 shots/w2.jpg 8 30 17-32
