#!/bin/zsh
# strip.sh <video> <start_sec> <nframes> <step_frames> <out.jpg> [width]
v="$1"; t="$2"; n="$3"; st="$4"; o="$5"; w="${6:-480}"
ffmpeg -v error -y -ss "$t" -i "$v" -vf "select='not(mod(n\,$st))*lt(n\,$((n*st)))',scale=$w:-1,tile=${n}x1" -frames:v 1 -fps_mode vfr "$o"
