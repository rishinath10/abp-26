#!/bin/bash
# Cut free Mixkit stock clips (Mixkit Stock Video Free License) into graded 1080x1920 segments.
# Usage: tiger_clips.sh <source dir>. Each line: name source start(s) duration(s) crop-centre(0-1 of width)
SRC=$1; OUT=public/tiger/clips
GRADE="eq=contrast=1.18:saturation=1.12:gamma=0.96,colorbalance=rs=0.04:gs=0.02:bs=-0.05:rh=0.03:bh=-0.04,vignette=PI/5"
while read -r name src start dur cx; do
  [ -z "$name" ] && continue
  ffmpeg -nostdin -v error -y -ss "$start" -t "$dur" -i "$SRC/$src.mp4" -an \
    -vf "crop=ih*9/16:ih:max(0\,min(iw-ih*9/16\,iw*$cx-ih*9/32)):0,scale=1080:1920:flags=lanczos,fps=30,$GRADE" \
    -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -movflags +faststart "$OUT/$name.mp4" && echo "ok $name"
done <<'LIST'
hook 40265 0.0 2.3 0.50
punch 40948 1.25 1.9 0.45
wheelie 43090 1.0 1.3 0.68
dunk 44455 4.1 1.3 0.55
spar 40974 1.4 0.8 0.5
kick 43491 11.4 0.8 0.40
rider 43101 0.3 0.8 0.20
bag 40265 2.8 0.8 0.46
pads 40948 6.9 0.8 0.45
LIST
