#!/usr/bin/env bash
# Puts the recorded parts together into one MP4: English (played 1.1× faster), the phone part, then Arabic.
#   ./make.sh <en.webm> <phone.webm> <ar.webm> <outdir>      (needs ffmpeg; run phone-bg.js <outdir> first)
set -euo pipefail
EN=$1 PH=$2 AR=$3 OUT=$4
len() { ffprobe -v error -show_entries format=duration -of csv=p=0 "$1"; }
e=$(echo "$(len "$EN") / 1.1 - 0.3" | bc -l); p=$(echo "$(len "$PH") - 0.1" | bc -l); a=$(echo "$(len "$AR") - 0.1" | bc -l)
ffmpeg -v error -y -loop 1 -framerate 30 -i "$OUT/phone-bg.png" -i "$PH" -loop 1 -framerate 30 -i "$OUT/phone-frame.png" -filter_complex \
  "[1:v]fps=30,scale=332:718:flags=lanczos,setsar=1[ph];[0:v][ph]overlay=840:41:shortest=1[a];[a][2:v]overlay=0:0:shortest=1,format=yuv420p" \
  -t "$p" -c:v libx264 -preset slow -crf 18 "$OUT/phone-raw.mp4"
ffmpeg -v error -y -i "$EN" -vf "setpts=PTS/1.1,fps=30,fade=t=in:st=0:d=0.6,fade=t=out:st=$(echo "$e - 0.45" | bc -l):d=0.45,format=yuv420p" -t "$e" -c:v libx264 -preset slow -crf 19 -an "$OUT/seg1.mp4"
ffmpeg -v error -y -i "$OUT/phone-raw.mp4" -vf "fade=t=in:st=0:d=0.4,fade=t=out:st=$(echo "$p - 0.45" | bc -l):d=0.45,format=yuv420p" -c:v libx264 -preset slow -crf 19 -an "$OUT/seg2.mp4"
ffmpeg -v error -y -i "$AR" -vf "fps=30,fade=t=in:st=0:d=0.45,fade=t=out:st=$(echo "$a - 0.85" | bc -l):d=0.85,format=yuv420p" -t "$a" -c:v libx264 -preset slow -crf 19 -an "$OUT/seg3.mp4"
printf "file 'seg1.mp4'\nfile 'seg2.mp4'\nfile 'seg3.mp4'\n" > "$OUT/list.txt"
ffmpeg -v error -y -f concat -safe 0 -i "$OUT/list.txt" -c copy -movflags +faststart "$OUT/spicymeal-new-look-tour.mp4"
echo "$OUT/spicymeal-new-look-tour.mp4"
