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
hook 49638 0.5 2.1 0.5
kick 49628 0.8 1.1 0.5
spin 49631 1.8 1.1 0.5
LIST
