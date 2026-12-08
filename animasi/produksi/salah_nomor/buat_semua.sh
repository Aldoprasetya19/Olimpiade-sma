#!/usr/bin/env bash
# Render 3 bagian "Salah Nomor" (episode nm1-nm3) sekaligus (bisa dilanjutkan bila terputus). Jalankan dari animasi/produksi.
cd "$(dirname "$0")/.."
M=satu_lagu/musik_between_two_heartbeats.mp3
J=("" "Bagian 1 Pesanan Sore di Konter" "Bagian 2 Notifikasi yang Tidak Kunjung Masuk" "Bagian 3 Tanggung Jawab di Balik Etalase")
for i in 1 2 3; do ./buat_video_resume.sh nm$i salah_nomor/vo$i.mp3 "Salah Nomor - ${J[$i]}" $M > tmp_nm$i.log 2>&1 & done; wait
echo SEMUA_SELESAI
