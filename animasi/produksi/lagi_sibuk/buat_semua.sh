#!/usr/bin/env bash
# Render 3 bagian "Katanya Lagi Sibuk" (episode kl1-kl3) sekaligus (bisa dilanjutkan bila terputus). Jalankan dari animasi/produksi.
cd "$(dirname "$0")/.."
M=satu_lagu/musik_between_two_heartbeats.mp3
J=("" "Bagian 1 Pesan di Grup Nongkrong" "Bagian 2 Bertemu di Kasir" "Bagian 3 Sepuluh Menit di Meja Sudut")
for i in 1 2 3; do ./buat_video_resume.sh kl$i lagi_sibuk/vo$i.mp3 "Katanya Lagi Sibuk - ${J[$i]}" $M > tmp_kl$i.log 2>&1 & done; wait
echo SEMUA_SELESAI
