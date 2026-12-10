#!/usr/bin/env bash
# Render 3 bagian "Yang Selalu Memotret" (episode ym1-ym3) sekaligus (bisa dilanjutkan bila terputus). Jalankan dari animasi/produksi.
cd "$(dirname "$0")/.."
M=satu_lagu/musik_between_two_heartbeats.mp3
J=("" "Bagian 1 Di Balik Layar Kamera" "Bagian 2 Galeri yang Sunyi" "Bagian 3 Satu Jepretan di Teras Toko")
for i in 1 2 3; do ./buat_video_resume.sh ym$i memotret/vo$i.mp3 "Yang Selalu Memotret - ${J[$i]}" $M > tmp_ym$i.log 2>&1 & done; wait
echo SEMUA_SELESAI
