#!/usr/bin/env bash
# Render 3 bagian "Cuma Sepuluh" sekaligus (bisa dilanjutkan bila terputus). Jalankan dari animasi/produksi.
cd "$(dirname "$0")/.."
M=satu_lagu/musik_between_two_heartbeats.mp3
J=("" "Bagian 1 Cuma Sepuluh" "Bagian 2 Tinta Terakhir" "Bagian 3 Nomor Satu Bisa Menunggu")
for i in 1 2 3; do ./buat_video_resume.sh cs$i cuma_sepuluh/vo$i.mp3 "Cuma Sepuluh - ${J[$i]}" $M > tmp_cs$i.log 2>&1 & done; wait
echo SEMUA_SELESAI
