#!/usr/bin/env bash
# Render 4 bagian "Satu Tangkapan Layar" sekaligus (bisa dilanjutkan bila terputus). Jalankan dari animasi/produksi.
cd "$(dirname "$0")/.."
M=satu_lagu/musik_between_two_heartbeats.mp3
J=("" "Bagian 1 Candaan Malam" "Bagian 2 Jejak Digital" "Bagian 3 Ruang BK" "Bagian 4 Penonton Kedua")
for i in 1 2 3 4; do ./buat_video_resume.sh st$i satu_tangkapan/vo$i.mp3 "Satu Tangkapan Layar - ${J[$i]}" $M > tmp_st$i.log 2>&1 & done; wait
echo SEMUA_SELESAI
