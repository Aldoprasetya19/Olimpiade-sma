#!/usr/bin/env bash
# Render 3 bagian "Salah Ucap di Depan Lab" sekaligus (bisa dilanjutkan bila terputus). Jalankan dari animasi/produksi.
cd "$(dirname "$0")/.."
M=market/musik_noon_at_the_fairground.mp3
J=("" "Bagian 1 Katanya Sebentar" "Bagian 2 Pertanyaan Sejarah" "Bagian 3 Semakin Dijelaskan")
for i in 1 2 3; do ./buat_video_resume.sh su$i salah_ucap/vo$i.mp3 "Salah Ucap di Depan Lab - ${J[$i]}" $M > tmp_su$i.log 2>&1 & done; wait
echo SEMUA_SELESAI
