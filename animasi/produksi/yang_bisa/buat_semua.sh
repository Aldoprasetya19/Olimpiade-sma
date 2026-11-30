#!/usr/bin/env bash
# Render 3 bagian "Yang Selalu Bilang Bisa" sekaligus (bisa dilanjutkan bila terputus). Jalankan dari animasi/produksi.
cd "$(dirname "$0")/.."
M=satu_lagu/musik_between_two_heartbeats.mp3
J=("" "Bagian 1 Aku Saja" "Bagian 2 Disuruh Menunggu" "Bagian 3 Bagiannya Siapa")
for i in 1 2 3; do ./buat_video_resume.sh yb$i yang_bisa/vo$i.mp3 "Yang Selalu Bilang Bisa - ${J[$i]}" $M > tmp_yb$i.log 2>&1 & done; wait
echo SEMUA_SELESAI
