# Daftar tokoh tetap (SMAN 1 NYUATAN)

Desain tiap tokoh dikunci di `lib/cast.js` (`TOKOH`). **Jangan ubah jenis kelamin, kelas, atau bentuk tokoh
kecuali pengguna memintanya.** Kunci naskah = nama huruf kecil (mis. `[kelas] p1=aldo p2=misel`).
Di luar sekolah tiap tokoh memakai baju santai dengan warna tetap (`BAJU` di `lib/cast.js`). Lencana dada (seragam) menunjukkan kelas: **10 hijau, 11 biru, 12 merah**. Semua tokoh perempuan tanpa kerudung.

| Kunci | Nama | JK | Kelas | Ciri |
|---|---|---|---|---|
| aldo | Aldo (tokoh utama) | L | 11 | rambut jabrik hitam |
| aldos | Aldo S. | L | 11 | rambut mangkuk |
| gelly | Gelly | L | 11 | rambut pendek, kacamata |
| stefan | Stefan | L | 11 | rambut ikal cokelat, kulit terang |
| febri | Febri | L | 11 | rambut mangkuk hitam, gelang hijau |
| gabriel | Gabriel | L | 11 | rambut jabrik cokelat, jaket biru tua |
| nava | Nava | L | 11 | rambut pendek, kulit sawo gelap |
| kharan | Kharan | L | 10 | rambut mangkuk, gelang oranye |
| justin | Justin | L | 10 | rambut jabrik, gelang biru |
| eki | Eki | L | 10 | rambut belah samping cokelat tua, baju santai biru muda (pacar Lara) |
| rialdi | Rialdi | L | 12 | belah samping, jaket merah marun |
| dika | Dika | L | 12 | rambut ikal |
| palsya | Palsya | L | 12 | belah samping, kacamata |
| hissari | Hissari | P | 11 | rambut panjang cokelat tua |
| jillian | Jillian | P | 11 | rambut panjang cokelat muda (lebih terang dari Hissari), kulit terang hangat |
| misel | Misel | P | 11 | rambut dikuncir |
| aulia | Aulia | P | 11 | rambut bob |
| dayinta | Dayinta | P | 11 | rambut panjang, kacamata |
| elisabeth | Elisabeth | P | 11 | rambut bob cokelat muda, kulit terang |
| manohara | Manohara | P | 11 | rambut panjang hitam |
| septi | Septi | P | 11 | rambut dikuncir, kacamata |
| nikita | Nikita | P | 10 | rambut dikuncir cokelat |
| naura | Naura | P | 10 | rambut bob |
| sisil | Sisil | P | 10 | rambut panjang cokelat muda |
| lara | Lara | P | 10 | rambut panjang cokelat, baju santai merah muda (pacar Eki) |
| mila | Mila | P | 12 | rambut panjang, kacamata |
| sera | Sera | P | 12 | rambut bob hitam |
| rifky | Rifky | L | 11 | kulit sawo gelap, rambut belah samping hitam, baju santai kuning mustard (Sebelah Kamu: teman Aldo, suka memotret) |
| zahra | Zahra | P | 11 | rambut panjang hitam, kulit terang hangat, baju santai ungu muda (Sebelah Kamu) |
| eko | Pak Eko (guru) | L | – | kemeja biru, kumis |
| agus | Pak Agus (guru) | L | – | kemeja ungu, kacamata |
| almis | Pak Almis (guru Matematika) | L | – | kemeja merah marun, kacamata, kumis |
| pakgelly | Bapak Gelly (pemilik bengkel) | L | – | kemeja hijau zaitun, celemek bengkel, rambut abu-abu, kumis |
| crispin | Pak Crispin (guru Bahasa Indonesia) | L | – | kemeja hijau, rambut belah samping abu-abu |

**Latar keluarga Aldo (permintaan pengguna):** usaha keluarga Aldo adalah **toko kelontong/sembako** (ada etalase, gudang belakang, buku rekap stok, lampu teras toko), **bukan konter pulsa**.

Tokoh lama di luar daftar (dimas, reno, bagas, ibu, wali, pekerja) tetap ada untuk seri sebelumnya.
Figuran tetap: `fotografer` = fotografer sekolah (pria dewasa, kemeja gelap + rompi hijau zaitun, membawa kamera DSLR; pose `potretDslr`).
Figuran tetap: `bapakjillian` = bapak Jillian (pria dewasa, kemeja biru, kumis). `ibuhissari` = ibu Hissari (perempuan dewasa, rambut panjang, baju merah muda). `guru` = Pak Agus (dipakai bila naskah menulis GURU). `ibu` di lokasi sekolah tampil tanpa celemek.
Figuran tetap: `adik` = adik laki-laki Dika (anak SMP, lebih kecil — skala 0,8, rambut ikal seperti Dika, kaos oranye). Chip nama: ADIK. Dipakai di "Datang Sebagai Pembeli".

Nama yang tidak ada di daftar akan jadi figuran laki-laki generik; tambahkan dulu ke `TOKOH` bila tokoh itu penting.
