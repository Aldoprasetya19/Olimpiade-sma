#!/usr/bin/env bash
# Render bagian "Patungan Rata" yang VO-nya sudah ada (bisa dilanjutkan bila terputus). Jalankan dari animasi/produksi.
cd "$(dirname "$0")/.."
M=satu_lagu/musik_between_two_heartbeats.mp3
J=("" "Bagian 1 Pesanan di Meja Sudut" "Bagian 2 Struk di Atas Meja" "Bagian 3 Bayar Sesuai Porsi")
for i in 1 2 3; do [ -f patungan/vo$i.mp3 ] && ./buat_video_resume.sh pr$i patungan/vo$i.mp3 "Patungan Rata - ${J[$i]}" $M > tmp_pr$i.log 2>&1 & done; wait
echo SEMUA_SELESAI
