# Catatan untuk Claude

## Pilih jenis video dari kalimat perintah pengguna
| Perintah pengguna | Jenis video | Cara membuat |
|---|---|---|
| "buatkan video **motion graphics** dari voice over ini" | Motion graphic edukasi/ilmu pengetahuan (ilustrasi datar, teks & ikon bergerak per kata, subtitle karaoke) | Panggil skill `anthropic-skills:flowmotion`, gaya acuan & cadangan: `animasi/motion-graphics/` (baca `README.md`-nya) |
| "buatkan video **cerita** dari voice over ini" | Animasi cerita 3D toon blocky (karakter, lokasi, layar ponsel, subtitle kapital + chip nama, BERSAMBUNG/SELESAI) | Mesin `animasi/engine/` lewat **jalur hemat**: naskah bertanda → `animasi/tools/naskah_ke_episode.py` (baca bagian "Jalur hemat" di `animasi/engine/README.md`) |

- Satu file voice-over = satu video terpisah. Transkrip VO dengan faster-whisper `medium`, `language="id"`, `word_timestamps=True`.
- Kalau perintahnya tidak jelas termasuk yang mana, tanyakan dulu sebelum mulai.
- Hemat token: jangan cek frame berulang-ulang; satu lembar cuplikan kecil per episode, perbaiki hanya shot yang rusak.
- **Tidak ada tokoh berkerudung/hijab di video animasi mana pun** (permintaan pengguna). Tokoh perempuan pakai rambut `panjang` (lihat `animasi/engine/lib/cast.js`); jangan pakai gaya rambut `hijab`, juga di avatar UI ponsel.
- **Tokoh tetap**: nama, jenis kelamin, kelas, dan bentuk tiap tokoh dikunci di `animasi/engine/TOKOH.md` + `lib/cast.js` (`TOKOH`). Selalu pakai kunci itu; jangan ubah desainnya tanpa permintaan pengguna. Tokoh baru → tambahkan ke daftar dulu.
- Aturan adegan otomatis (kamar & meja belajar, tidur di kasur, jam HP sesuai cerita, maju ke depan kelas, saling menatap, murid duduk di kelas, masuk lewat pintu, foto) ada di `animasi/engine/README.md`; pastikan naskah memicu aturan itu, jangan dimatikan.
- **Kata benda di narasi harus terlihat** (permintaan pengguna): bila narasi menyebut benda (buku, roti, berkas, bel, laptop, pintu, botol, dll.), tampilkan bendanya di shot itu, dan aksi pada benda (menutup buku, membuka bungkus roti, meletakkan berkas) diperagakan oleh tokoh yang benar dengan kamera ke tokoh tersebut. Lihat pose/kamera di `animasi/engine/README.md`.
- **Standar kualitas animasi** (arahan pengguna): ikuti bagian "Standar kualitas animasi cerita" di `animasi/engine/README.md` — tindakan terlihat & tepat waktu dengan VO, properti lengkap, kamera sesuai cerita, gerak bertahap, pendengar menoleh ke pembicara, cek render sebelum diserahkan.
- **Gaya visual Harita = karakter 2,5D di lingkungan 3D** (permintaan pengguna): ilustrasi kartun bervolume, bayangan sederhana, garis tinta; lihat bagian "Gaya karakter 2,5D" di `animasi/engine/README.md` dan `animasi/engine/lembar_tokoh_25d.jpg`. Jangan kembali ke gaya bata kecuali diminta.
- **SELALU model 2,5D** (permintaan pengguna, diulang beberapa kali): setiap naskah baru wajib diberi header `# gaya: 25d`; jangan pernah memakai gaya bata atau `# gaya: 2d` kecuali pengguna memintanya secara tegas untuk episode itu.
- **Opsi tokoh 2D** (permintaan pengguna, mulai "Harita Kembali"): header naskah `# gaya: 2d` → tokoh warna rata + garis tinta, latar tetap 2,5D. Lihat bagian "Gaya tokoh 2D" di `animasi/engine/README.md`.
- **ARAHAN SEASON BARU HARITA** (pengguna, berlaku untuk semua episode baru): tokoh 2,5D di lingkungan 3D (bentuk khas tiap tokoh dipertahankan; `# gaya: 2d` hanya bila diminta). Wajib:
  - **Bicara**: mulut & ekspresi sinkron dengan suara; gestur sesuai maksud kalimat (tanya/jelaskan/bercanda/menolak/marah), tangan hanya di kata penting, tidak mengulang ayunan yang sama tiap kalimat. Ketegasan suara ada di VO pengguna — sampaikan ke pengguna bila VO terdengar berbisik/mendayu.
  - **Berjalan**: pakai `langkahPose` (langkah berbasis jarak): kaki tumpu diam di lantai, mulai dari berdiri, berhenti jelas, siklus berhenti saat tiba; dilarang tubuh meluncur / jalan di tempat. Jangan pakai `walkPose(t)` untuk perpindahan.
  - **Pandangan**: menoleh hanya bila ada pemicu (dipanggil, suara, perhatian pindah), mata → kepala → bahu, tatapan ditahan; tidak ada geleng/tengok kanan-kiri sebagai animasi diam; tokoh boleh diam tenang.
  - **Aksi**: utuh dari persiapan sampai selesai (lihat → raih → genggam → badan ikut); duduk turun bertumpu ke kursi, berdiri condong lalu kaki mendorong; reaksi pendengar seperlunya.
  - **Cek sebelum render** dengan kamera diam: jalan tanpa meluncur (ukur slip kaki, lihat `episodes/uji_jalan.js`), langkah berhenti saat tubuh berhenti, tiap tolehan beralasan, kontak tangan–barang tepat, suara tegas & alami. Perbaiki dulu, baru tambahkan gerak kamera.
- **ARAHAN VISUAL HARITA** (pengguna, berlaku untuk semua video cerita): animasi harus membantu penonton memahami kejadian & perasaan tokoh, bukan sekadar bergerak saat narator bicara. Rinciannya di bagian "Arahan visual Harita" di `animasi/engine/README.md`:
  - **Detik pertama = masalahnya terlihat** (mis. nama dicoret dari daftar, pesan tak dibalas, foto "lengkap" tanpa Aldo) — shot pembuka berupa layar/benda/kejadian, bukan sekadar wide tempat.
  - **Dunia Harita konsisten**: wajah, pakaian, cara bergerak tiap tokoh dikunci (`TOKOH.md`, `cast.js`); suasana lokasi boleh beda.
  - **Gerak = tindakan cerita**: jalan benar-benar berpindah (`langkahPose`/`jalur`), ambil ponsel → tangan & pandangan ikut; tanpa jalan di tempat, tolehan tanpa alasan, atau tubuh meluncur.
  - **Ruang untuk reaksi penting**: jeda membaca pesan, perubahan ekspresi setelah kabar, tatapan sebelum menjawab; perjelas dengan ganti sudut & jarak kamera, bukan zoom terus-menerus.
  - **Akhir bagian**: bagian 1 & 2 berakhir pada gambar yang menunjukkan perubahan situasi, lalu jeda singkat (±1,5 dtk, `# akhir_setelah: 1.5`) sebelum "Bersambung"; bagian terakhir punya penutup visual yang terasa selesai.
  - Boleh belajar cara animasi cerita lain menjaga penonton tetap mengikuti, tetapi bentuk gerak, desain tokoh, suasana, dan pilihan gambar tetap identitas Harita sendiri.
- **Kamera & tatapan** (arahan pengguna): jangan terlalu banyak close-up — utamakan two-shot/medium (mis. `duaSamping` profil dua tokoh berhadapan, `mcu:*`), close-up hanya untuk momen penting. Dua tokoh yang saling berhadapan dan sedang bicara berdua tidak menoleh ke tokoh ketiga (lokasi: `tanpaTatapUntuk: ['eki', 'lara']`).
- **Usaha keluarga Aldo = toko kelontong/sembako**, bukan konter pulsa (lihat `animasi/engine/TOKOH.md`).
- **Thumbnail otomatis** (permintaan pengguna): setiap selesai video cerita baru, langsung buatkan thumbnail 1080x1920 tanpa diminta, lalu kirim bersama videonya. Pakai `animasi/tools/buat_thumbnail.py` dengan `produksi/<folder>/thumbnail.json` (contoh: `produksi/utang_lama/thumbnail.json`): latar = still render adegan kunci, judul putih + kuning, grafis kait (notif/sertifikat/teks), kutipan, inset wajah berbingkai kuning, 2 baris kait, label BERSAMBUNG/TAMAT. Hasil di `animasi/output/thumbnail_<nama>.jpg`.
- Nama sekolah di semua video: **SMAN 1 NYUATAN** (papan gerbang, dsb.).
- Jangan analisis ulang video referensi; semua yang perlu sudah tercatat di file-file di atas.

## Animasi cerita pendek vertikal (jalur "video cerita")
Baca dulu:
- `animasi/PANDUAN_ANIMASI.md` – style bible, kamera, teks, struktur cerita, pipeline, checklist
- `animasi/referensi/breakdown_bagian1.md` – bedah shot-per-shot video referensi
- `animasi/contoh_storyboard.json` – format storyboard (input generator subtitle)
- `animasi/tools/buat_subtitle.py` + `animasi/tools/README.md` – subtitle .ass & resep ffmpeg yang sudah diuji
- `animasi/engine/README.md` – mesin 3D, alur kerja per episode, pelajaran kamera

Pakai brand, karakter, dan naskah milik pengguna, bukan milik channel referensi.
