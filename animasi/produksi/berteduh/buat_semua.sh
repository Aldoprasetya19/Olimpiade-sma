#!/usr/bin/env bash
# Render 3 bagian "Berteduh" sekaligus (bisa dilanjutkan bila terputus). Jalankan dari animasi/produksi.
cd "$(dirname "$0")/.."
M=satu_lagu/musik_between_two_heartbeats.mp3
J=("" "Bagian 1 Hujan di Depan Warung" "Bagian 2 Obrolan di Bawah Atap Seng" "Bagian 3 Langit Setelah Hujan")
for i in 1 2 3; do ./buat_video_resume.sh bt$i berteduh/vo$i.mp3 "Berteduh - ${J[$i]}" $M > tmp_bt$i.log 2>&1 & done; wait
echo SEMUA_SELESAI
