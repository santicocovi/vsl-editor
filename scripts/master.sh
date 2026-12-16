#!/bin/zsh
# master.sh in.mp4 out.mp4 -> 1920x1080 30fps H.264 + AAC 48 kHz, two-pass loudnorm to -14 LUFS / -1 dBTP
in="$1"; out="$2"
j=$(ffmpeg -hide_banner -i "$in" -af loudnorm=I=-14:TP=-1:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
ii=$(echo $j | python3 -c "import json,sys;d=json.load(sys.stdin);print(d['input_i'],d['input_tp'],d['input_lra'],d['input_thresh'],d['target_offset'])")
read I TP LRA TH OFF <<< "$ii"
ffmpeg -y -hide_banner -loglevel error -i "$in" -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -r 30 -s 1920x1080 -profile:v high -movflags +faststart \
  -af "loudnorm=I=-14:TP=-1:LRA=11:measured_I=${I}:measured_TP=${TP}:measured_LRA=${LRA}:measured_thresh=${TH}:offset=${OFF}:linear=true,aresample=48000" \
  -c:a aac -b:a 256k -ar 48000 "$out"
