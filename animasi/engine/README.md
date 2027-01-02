# Mesin animasi 3D (Three.js, dirender headless)

Dipakai untuk membuat video dari voice-over **tanpa Blender**: semua aset dibuat dari kode
(karakter blocky, set, UI ponsel), dirender frame-per-frame di Chromium headless (SwiftShader),
lalu digabung dengan VO + subtitle oleh ffmpeg. Kecepatan ±0,3 detik/frame (720×1280).

## Struktur
| File | Isi |
|---|---|
| `lib/core.js` | renderer, material toon + outline, pass grading (preset `GRADES`: hangat, malam, tegang, rekaman, kenangan, pagi, sore, ancaman), lapisan HUD 2D |
| `lib/char.js` | kelas `Char` (kepala silinder, wajah canvas dengan ekspresi `PRESETS`, rambut: spiky/bowl/curly/sidepart/teacher/helmet/hijab), `POSES`, `walkPose`, `mixPose`, `addPose`, `idle` |
| `lib/cast.js` | desain pemeran tetap (Aldo, Dimas, Reno, Bagas, Ibu, Wali, Pekerja, siswa) |
| `lib/sets.js` | properti (ponsel, meja, kursi, roti, papan kelas, tangga lipat…) + lokasi `SETS`: rumah, sekolahTangga, belakangKantin, gerbang({sore}), kelas, ruangGuru, kosong |
| `lib/phoneui.js` | UI ponsel 540×1080: layar kunci, chat (grup/pribadi/gelap, bubble video & transfer), banner notifikasi, pemutar video |
| `lib/shots.js` | helper: `phoneInsert` (ponsel memenuhi layar, teks terbaca), `stairsSetup/stairsEvent` (kejadian papan jatuh), `footageView` (tampilan rekaman HP, `crop:true` = klip terpotong), `hudBubble`, `ring`, `talker`, `project` |
| `lib/main.js` | pemutar timeline (`window.renderFrame(t)`), transisi `flashIn/fadeIn/flashOut`, kartu akhir (`endcard:true`) |
| `episodes/epN.js` | daftar shot: `{t0, t1, build(S) → (lt, k, t, hud) => grade}` |
| `render.cjs` | `node render.cjs ep1 out.mp4` atau `node render.cjs ep1 --still 1,5,9 dir/` untuk cek frame |

## Alur kerja satu episode
1. Transkrip VO: faster-whisper `medium`, `language="id"`, `word_timestamps=True` → `produksi/epN_transkrip.json`
   (decode audio lewat ffmpeg ke numpy; versi PyAV terbaru error kalau diberi path langsung).
2. Tulis `produksi/epN_naskah.json` (teks terkoreksi 1:1 per segmen + pembicara) →
   `tools/naskah_ke_storyboard.py` → `tools/buat_subtitle.py` → `epN.ass`.
3. Tulis `episodes/epN.js`: potong shot di batas segmen VO (2–4 dtk), cek dengan `--still`, perbaiki, ulangi.
4. `produksi/buat_video.sh epN epN_vo.mp3 "Judul"` → `output/Judul.mp4`.

## Pelajaran penting (hemat waktu berikutnya)
- **Layar 9:16 itu sempit horizontal**: fov 40 vertikal ≈ 23° horizontal. Medium shot butuh fov 45–55 atau kamera jauh.
- **Over-the-shoulder**: kepala depan harus ≥0,6 unit dari garis kamera→subjek, dan kamera ≥3 unit dari kepala depan;
  kalau ragu, pakai *clean single* dari sudut 3/4 (±45° dari arah hadap subjek). Cek arah hadap: karakter menghadap +z lokal.
- Tinggi kepala (pusat) berdiri ≈ 1,98; duduk ≈ 1,73. Meja 0,92, kursi 0,42.
- Kamera di luar ruangan `room()` boleh (dinding depan satu sisi), lantai sudah diperpanjang 3×.
- Tangan di `phoneInsert` menggenggam dari belakang/tepi; jangan taruh jari atau jempol di depan layar (permintaan pengguna: tulisan notifikasi harus terbaca).
- Adegan ponsel paling aman lewat `phoneInsert` (bukan ponsel di tangan dari jauh).
- Debug posisi: render kamera dari atas (`cam.up=(0,0,-1)`, lihat ke bawah) untuk melihat tata letak.

## Jalur hemat (dipakai untuk "buatkan video cerita dari voice over ini")
Tidak perlu menulis shot satu per satu atau mengecek kamera berulang:
1. Tulis naskah bertanda (format lengkap di kepala `tools/naskah_ke_episode.py`; contoh:
   `produksi/contoh_naskah/teman_sebangku.txt`). Jika pengguna hanya memberi VO, transkrip dulu lalu beri tanda sendiri.
2. `python3 tools/naskah_ke_episode.py naskah.txt vo.mp3 --ep ep4` → transkrip Whisper (otomatis bila belum ada),
   penjajaran kata naskah↔rekaman, `engine/episodes/ep4.js`, subtitle `produksi/ep4.ass`.
3. Cek SATU lembar cuplikan kecil (titik tengah tiap shot, lebar 130 px), perbaiki hanya shot yang rusak
   dengan menambah `{cu:x}`/`{dua}`/`{lebar}` di naskah lalu jalankan ulang langkah 2.
4. `produksi/buat_video.sh ep4 vo.mp3 "Judul"`.

`lib/auto.js` berisi `LOKASI` (slot tokoh tiap lokasi, batas & penghalang kamera) dan penentu kamera otomatis:
`cu`/`mcu` (sudut 3/4 yang tidak terhalang kepala lain), `dua` (two-shot dari balik bahu), `lebar`, `hp*` (layar ponsel).
Tokoh: kunci di `lib/cast.js` (aturan pengguna: tanpa kerudung; perempuan pakai rambut `panjang`) (`dimas#perban` = varian). Lokasi baru = tambah set di `sets.js` + entri `LOKASI`.
Shot khusus (rekaman CCTV, kejadian fisik) tetap bisa ditambahkan manual ke file episode hasil generator.

### Aksi otomatis dari narasi
`naskah_ke_episode.py` membaca kata kerja di baris NARATOR dan menjalankannya tepat saat kata itu terdengar
(waktu dari transkrip): *berjalan/datang/tiba/maju/menghampiri* → jalan masuk, *mengendap-endap* → jalan jongkok,
*pergi/pulang/menjauh* → jalan keluar, *membuka tas* → tas muncul lalu kertas di tangan, *melihat/membuka kertas/surat/catatan*
dan *membaca* → membaca kertas, *menyerahkan/memberikan/menyodorkan* → barang (kertas/piala/cat/ponsel) pindah ke tokoh
penerima (nama sesudah kata kerja, atau tokoh lain di adegan), *menoleh, menunduk, mengangguk, menunjuk/menemukan,
mengintip, meraba*. Pelaku = nama tokoh terakhir yang disebut (daftar "A, B, dan C" ikut semua). Barang yang dipegang
terbawa ke shot berikutnya dalam adegan yang sama. Pose `(x:piala)`/`(x:cat)` di naskah = mulai memegang barang itu.

### Duduk di kelas, masuk lewat pintu, foto
- `[kelas]` dengan slot `p1..pN`: murid otomatis **duduk** di bangku; guru (eko, agus, wali) berdiri di depan.
  Pakai `[kelas berdiri]` untuk adegan berdiri (presentasi, berkumpul di depan kelas).
- Aksi *masuk/datang/berjalan*: tokoh berjalan dari **pintu** lokasi (pintu terbuka), kamera otomatis `masuk:<tokoh>`
  bila baris tidak diberi kamera, atau tulis `{masuk}`. Lokasi berpintu: kelas, rumah, ruang guru, lobi, gudang, koridor, kantin.
- Foto: `{foto} [Keterangan 1 | Keterangan 2]` menampilkan foto cetak bergambar (gambar menyesuaikan kata seperti
  kantin, lapangan, sampah, penuh, tidak ada); juga otomatis bila narasi berisi *memperlihatkan/menunjukkan/mengedarkan foto*.

### Aturan otomatis tambahan (revisi pengguna, berlaku untuk semua cerita)
- **Kamar & meja belajar**: adegan `[rumah]` yang barisnya menyebut laptop/menulis/mengetik/belajar/mengerjakan/esai/tugas
  otomatis pindah ke lokasi `kamar` (meja belajar + laptop). Kata *laptop/layar* → kamera `laptop` dari belakang-samping
  tokoh sehingga layar terlihat; isi layar mengikuti cerita (kosong / jawaban AI / tulisan sendiri).
- **Tidur**: kata *tidur/tertidur* → shot dipotong tepat di kata itu dan tokoh terlihat berbaring di kasur berselimut.
- **Jam & hari di HP**: diambil dari narasi (*pukul 11* + *malam* → 23.00; pagi/istirahat/siang/sore/malam; nama hari),
  bertambah 1 menit tiap layar HP. `Nama@23.47` di naskah tetap bisa memaksa jam tertentu.
- **Maju ke depan kelas**: murid yang duduk + *berjalan/maju ke depan* → berdiri dari kursi, bergeser ke lorong,
  berjalan ke depan, lalu berbalik menghadap kelas (kamera `kedepan` dari sisi kelas).
- **Menatap teman / saling pandang**: tokoh menoleh ke teman yang disebut, atau ke teman terdekat.
- **Masuk lewat pintu** hanya untuk *masuk/datang/tiba*; *berjalan/maju* biasa tidak memakai pintu.
- **Kaget**: kata *kaget/terkejut/tersentak/terperanjat* di narasi → ekspresi kaget untuk tokoh yang disebut (atau semua tokoh di adegan).
- **Ketiduran di meja**: *ketiduran/terlelap* atau *dahinya menyentuh meja* → kepala tertunduk di meja sampai ada kata *bangun*.
- **Muncul di pintu**: *muncul di pintu* → berjalan masuk dari pintu.
- **Negasi**: kata kerja yang didahului *tidak/nggak/gak/belum/jangan* tidak memicu aksi (mis. "tidak langsung pulang", "gak bisa tidur").
- **Jam HP**: dibaca dari narasi di luar kutipan; *jam 3 lewat 12* → 03.12; *sepulang sekolah* → 14.30; *tadi sore/besok pagi* diabaikan.
- **Game di HP**: kata *match/game/mabar/rank/carry* → mode game; HP dipegang dua tangan dan close-up HP **landscape**
  dengan layar game. *Match ... menang/kalah* → layar "MENANG!"/"KALAH".
- **Ucapan lewat HP**: dialog dari tokoh yang tidak ada di adegan (mis. teriakan di grup) → tampil tokoh yang bicara di
  kamarnya sambil memegang HP → layar pesan/notifikasi → tokoh yang mendengar kaget melihat HP.
- **Kelas penuh**: saat jam pelajaran semua bangku kosong diisi murid figuran yang duduk; kelas jadi sepi otomatis bila
  narasi menyebut *istirahat/sepulang/pulang/remedial/sepi* (atau `{sepi}` lewat kata itu).
- **Belajar bersama**: *belajar bersama/bareng/dengan/di ..., kerja kelompok* → adegan belajar bersama: *di rumah X* →
  meja rumah (tuan rumah berbaju rumah), selain itu di kelas yang sepi; tokoh yang disebut setelah *bersama* menjelaskan.
- **Mimik dari kata sifat**: menguap/mengantuk/lelah → ngantuk, tidak enak/sungkan/canggung → sungkan, malu, bingung/heran,
  gugup/cemas/khawatir/takut, sedih/murung/kusut, menangis, kecewa, marah/kesal, senang/gembira/bersorak, lega,
  menyesal, menelan ludah → cemas (ekspresi yang ditulis eksplisit di naskah tetap dipakai).
- Kursi meja belajar kamar menghadap meja (sandaran di belakang tokoh).

### Motor, jalan, hujan, gubuk, bengkel (seri "Urusan Gelly")
- Lokasi: `jalanAspal`, `jalanTanah` (kebun kelapa), `jalanBerhenti` (ban kempis), `jalanMendung` (hujan), `gubuk` (hujan,
  motor tua datang), `bengkel`, `bengkel5` (lima motor), `jalanBukit` (lima motor menuju bukit), kamar `pinggirKasur`.
- Slot motor: `motor1Depan/motor1Belakang/motor2Depan/motor2Belakang` (berboncengan). **Helm**: semua tokoh di lokasi `jalan*` (melaju, berhenti, hujan) otomatis memakai helm, `motor1Depan..motor5Depan`.
- Kamera: `{riding}` iring-iringan motor, `{ban}` close-up roda belakang, `{motorTua}` jok belakang motor tua, `{pengendara}` wajah
  pengendara motor tua. Flag `(oleng)` = motor oleng & berhenti. Pose: `datangMotor`, `lepasHelm`, `jongkok`, `perbaiki` (kunci pas),
  `teh` (minum teh), `pinggang` (sakit pinggang). Varian `gelly#jas` = jas hujan kuning.
- HP: `{hp-lokasi}` live location / peta (`[Peta | ...]` menampilkan titik bengkel), `{hp-status} [Baterai | 8%]` / `[Sinyal | 1]`.
- Telepon: setelah narasi *menelepon*, ucapan tokoh di seberang tampil dengan pose menelepon; flag `(tanpa)` = jangan tampilkan pembicara.
- Animasi yang memakai seluruh durasi kalimat (motor datang, lepas helm) tetap mulus meski shot dipecah.
- **Pakaian**: di lokasi sekolah (kelas, koridor, kantin, lobi, gudang, gerbang, lapangan, ruang guru) tokoh siswa berseragam;
  di lokasi lain (rumah, kamar, jalan, gubuk, bengkel, toko, kafe) otomatis **baju santai** dengan warna tetap per tokoh
  (`BAJU` di `lib/cast.js`), tanpa papan nama/lencana. Paksa seragam di luar sekolah dengan `nama#seragam`.
- **Suhu**: `{kertas} [34°C | keterangan]` tampil sebagai **termometer** (tabung, cairan merah naik, layar digital); angka/uang
  (`[100 | ...]`, `[200.000 | ...]`, `[Rp7.000 | ...]`) tampil besar merah di kertas.
- **Suara**: `(sfx=nama@kata+nama2)` di naskah menaruh efek suara pada kata tersebut (daftar nama di `tools/sfx.py`);
  `(ledakan@kata)` = kilat + asap di mesin boba. `produksi/buat_video.sh ep vo.mp3 Judul musik.mp3` mencampur VO, musik latar
  (dikecilkan & ducking saat ada suara) dan SFX.

## Teaser / video musik (contoh: `episodes/tz1.js`)
Dipakai jika pengguna memberi **lagu + panduan bagian (timestamp)**, bukan VO cerita. Episode ditulis tangan (bukan `autoEpisode`):
- Pembungkus `shot(t0, t1, grade, build, {fadeOut})` menambah **letterbox** (bar hitam 150 px) dan **kartu judul** (`KARTU`: teks Oswald di tengah, layar belakang digelapkan + blur) otomatis per waktu global.
- Set baru di `lib/sets.js`: `busDalam` (interior bus, kursi baris z=-5+1,6r, x ±1,0/±1,9, bangku belakang z=4,6, pohon lewat di grup `gerak` sumbu z), `bus()` (prop, pintu `pintuBus`), `gerbangBus`, `pantai` (ombak bergerak, sumber laut di -z), `kemah` (senja, air terjun bertekstur bergulir `airTerjun`, panggangan `grill`, tenda), `apiUnggun` (malam, `nyala`, `cahayaApi`, percikan `userData.percik`, bintang).
- Grade baru: `pantai`, `senja`, `unggun`. Pose baru: `lambai`, `tepukTangan`, `kipas`, `rangkul`.
- Tokoh ukuran ±2,3 m: untuk video vertikal, dua orang butuh jarak kamera ≥5 m (fov 40); spanduk 3–4 m butuh ≥10 m.
- Lirik: `produksi/teaser/lirik_tz1.py` → `produksi/tz1.ass` (waktu dari transkrip whisper lagu). Rakit: `produksi/teaser/buat_teaser.sh` (render 3 bagian paralel → concat → lagu + lirik); `--land` untuk versi landscape 1280x720.
- **Landscape**: `LAND=1 node render.cjs ...` (core.js membaca `?land=1` → W=1280,H=720). Di tz1, letterbox 88 px, fov kamera ×1,2, dan penumpang terdekat disembunyikan di close-up bus. Video musik/teaser dengan banyak tokoh lebih cocok landscape.

### Band, studio musik, panggung pentas (seri "Satu Lagu")
- Lokasi: `studio` (slot `vokal`, `gitaris`, `bassis`, `keyboardis`, `drummer` duduk, `sudut`, `depanSudut`; pintu di dinding kanan),
  `panggung` (malam, lampu warna-warni bergerak, penonton), `panggungSorot` (lampu redup + satu sorot di tengah), `panggungGelap`
  (sorot + beberapa senter), `panggungSenter` (lautan senter HP), slot penonton baris depan `d1..d12`, `sisiPanggung`;
  `belakangPanggung` (tirai hitam, jalan ke gerbang belakang; slot `tunggu`, `kiri`, `kanan`, `menuju`, `penahan`).
- Pose alat (bergerak otomatis, `ceria` = lebih cepat, `diam` = berhenti main): `gitarBerdiri` (gitar listrik), `bass`, `drum` (stik),
  `keyboard`, `vokal` (di mic stand), `micDua` (pegang mic), `gemetar` (lutut & tangan bergetar), `senter` (HP + lampu menyala).
  Pose statis: `angkat` (ampli), `sodorMic`, `ngeri`, `garuk`, `telinga`, `tunjukMata`, `jempol`, `peluk`, `usap`, `lehar` (pegang leher).
- Varian tokoh `nava#syal` = memakai syal. Barang `mikrofon` bisa disodorkan (aksi *menyodorkan*).
- Kamera: `{penonton}` (dari belakang kerumunan ke panggung), `{barisDepan}` (dari panggung ke penonton baris depan),
  `{sorot}` (penyanyi di bawah sorot), `{drummer:nama}`; lokasi bisa punya `lebarCam`/`masukCam` tetap. Tinggi panggung (slot ke-5)
  ikut dihitung untuk close-up.
- SFX baru: `dengung` (feedback pengeras suara), `simbal`. *masuk dengan ...* dan *musik terus berjalan* tidak memicu aksi berjalan.

### Seri panjang "Satu Lagu" 6 bagian (sv1–sv6) + potongan lagu diegetik
- `produksi/<ep>_lagu.json` → `mix_audio.py` menaruh potongan lagu tepat di detik VO (`at`) dari detik lagu `dari`–`sampai`,
  `hp: true` = suara dari speaker HP, ducking di bawah VO, musik latar otomatis senyap selama lagu. Dipakai untuk latihan band,
  rekaman di HP, gladi resik, dan pentas (intro → bait → reff, potong mendadak saat suara pecah/senar putus).
- Lokasi baru: `teras` (rumah malam, pintu, bangku teras; slot `tamu`, `ambang`, `bangku1/2`), `panggungSore` (gladi resik siang,
  slot `bibir1..5` duduk di pinggir panggung, `atasJongkok`, `depanBibir`), studio `ambang1/2` (berdiri di pintu),
  belakang panggung `sampingA/B` (rangkul samping), `tepukA/B`; penonton baris depan `d1..d16` (3 baris).
- Aksi: *keluar dari ...* / *pergi* di lokasi berpintu → berjalan keluar lewat pintu lalu hilang. Pose: `bawaGitar`, `akustikBerdiri`
  (gitar akustik pinjaman), `silau`, `rangkulKiri/Kanan`. SFX: `pecah` (suara pecah), `senar` (TENG senar putus), `ketuk`, `ceklek`.
- `produksi/satu_lagu6/buat_semua.sh` merender keenam bagian.

## Seri "Satu Tangkapan Layar" (st1–st4): media sosial, lorong, ruang BK, tangga belakang
- Layar HP baru (`lib/igui.js`), dipilih lewat kamera naskah:
  `{hp-story} [akun | teks tambahan... | #jepret]` story video (kilat tangkapan layar bila `#jepret`),
  `{hp-menfess} [akun | jumlahSuka | user: komentar ...]` unggahan akun menfess (suka naik, komentar muncul bergiliran),
  `{hp-profil} [akun | bio]` profil yang unggahannya hilang → "Belum Ada Postingan",
  `{hp-hitam} [akun | teks | >teks diketik | #kirim]` story latar hitam tanpa stiker,
  `{hp-video} [akun | >user: komentar diketik ^lanjutan | ~nama sedang mengetik]` unggahan video + komentar.
  `{hp-notif}` dengan beberapa pesan = beberapa notifikasi bertumpuk.
- Lokasi: `lorong10` (pengeras suara di dinding; kamera `{toa}` + gelombang suara), `tangga` (slot `bawah` = duduk memeluk
  lutut di anak tangga terbawah, `tengah` = berdiri di anak tangga tengah, `atasDua` = duduk dua anak tangga di atasnya;
  kamera `{tangga}`), `ruangBK` (Pak Eko di balik meja, siswa duduk di seberang; kamera `{mejaBK}` ke cetakan di meja,
  `{bkSiswa}` wajah siswa dari sisi guru).
- Kamar: pose `rebahHp` di slot `kasur` = berbaring memegang HP (cahaya layar), kamera `{rebah}`.
- Kursi kosong di kelas: `dudukKanan=kosong` → tidak diisi figuran. Slot boleh punya pose bawaan (elemen ke-6).
- Flag `(statis)` = kata kerja di baris itu tidak memicu aksi (mis. "menyodorkan HP-nya", "datang hanya untuk ...").
- Pose baru: pelukLutut, dudukTangga, bela (tangan membela diri), saku (tangan di saku), sodorHp, rebahHp.

## Teaser "Satu Tangkapan Layar" (tz3 + tz3k, landscape)
- `produksi/teaser3/buat_teaser3.py --render`: lagu disunting jadi 90 dtk (`POTONG`), lirik .ass, SFX, lalu **layar terbelah**
  22,2–32,3 dtk: kiri = bagian tengah tz3 (Nikita), kanan = bagian tengah tz3k (Kharan), digabung ffmpeg (crop 640 + overlay + garis).
- Lokasi kamar Nikita: `kamarNikita` (lampu hangat, lampu tumblr, kucing tidur, ponsel `hpRekam` bersandar di tumpukan buku),
  `kamarNikitaTutup` (tirai tertutup, ukulele di sudut), `kamarNikitaGelap` (lampu mati, tidur), `kamarNikitaBangun` (kucing bangun).
- Pose `ukulele` (duduk memetik), kamera `{hpRekam}` (layar ponsel merekam), `{kucing}`. Props `ukulele()`, `kucing({ bangun })` di `sets.js`.

## Benda yang disebut narasi harus terlihat (aturan pengguna)
- Pecah kalimat bila ada dua aksi dari dua tokoh (mis. "Pak Eko meletakkan berkas, | sementara Aldo membuka bungkus roti"), tiap bagian `{cu:pelaku}`.
- Pose benda: `bukuTerbuka` / `tutupBuku` (sampul menutup selama shot) / `bukuTutup` (buku di meja depan tokoh), `roti` / `rotiMakan` / `bukaRoti`
  (roti besar dengan bungkus merah yang terbuka), `botol`, `taruhBerkas` (berkas di tangan lalu muncul di bangku), `ketuk` (pintu lokasi terbuka),
  `kertas` (memegang berkas). Kamera `{bel}` = bel sekolah merah di dinding kelas bergetar. Kelas: `laptop=nama` = laptop di meja tokoh.
- Ruang guru: slot `pintuKetuk`, `dekatPintu1..3` untuk adegan mengetuk pintu.

## Gaya chibi 3D (UJI, header naskah `# gaya: chibi`, menunggu persetujuan pengguna)
Acuan kualitas: video "Kok Begini" (Martabak 3D, Seblak) — hanya pendekatan visual, desain tokoh tetap Harita.
- Tubuh (`lib/char.js`, `GC`): kepala bola besar (R 0,6, lebar 1,07), badan & tungkai pendek (`HIP` 0,58, langkah `L` 0,52), tangan mitten,
  hidung bulat kecil, material halus mengilap (MeshStandard, tanpa garis tinta), rambut satu cetakan mengilap (`rambutChibi`) dengan poni berjumput.
- Wajah `wajahChibi`: mata besar (putih, iris cokelat, pupil, 2 kilau, kelopak atas tebal), alis tebal, mulut kecil; semua preset ekspresi lama tetap dipakai.
- Ciri tokoh: Aldo jabrik runcing pendek, Dika/adik ikal bergumpal, Gelly kacamata bulat, Eki belah samping, rambut panjang/bob/kuncir untuk tokoh perempuan.
- Adegan uji: `episodes/ujichibi.js` (naskah `produksi/uji_chibi/uji.txt`, lokasi `tokoDspUji`, pose `masukUji`, `tunjukHp`, `raihHpDsp`, `pegangHpDsp`);
  lembar cek: `GAYA=chibi node render.cjs lembar_chibi --still 0.5,1.5,...` → `engine/lembar_chibi.jpg`.
- Kepala besar → kamera dua tokoh pakai tiga-perempat memihak satu tokoh (`dua`/`duaD`), bukan profil murni; cek framing close-up.
- Waktu di file .ass wajib 2 digit sentidetik (`0:00:11.90`, bukan `11.9` = 11,09 dtk).

## Arahan visual Harita (arahan pengguna, berlaku untuk semua video cerita)
Tujuannya: penonton paham **apa yang terjadi** dan **apa yang dirasakan tokoh** dari gambarnya, bukan hanya dari narasi.
1. **Pembuka (0–3 dtk) menampilkan masalah.** Shot pertama = bukti konflik yang terlihat: layar HP (pesan "batal", centang dua tanpa balasan,
   foto "Akhirnya lengkap"), daftar dengan nama dicoret, kursi kosong, dsb. Wide pengenal tempat menyusul sesudahnya. Bila naskah dimulai
   dengan narasi suasana, sisipkan insert masalah di baris pertama (`{hp}`, `{kertas}`, `{meja}`) lalu baru `{lebar}`.
2. **Konsistensi dunia.** Tokoh memakai kunci `TOKOH`/`CAST` (wajah, rambut, pakaian santai/seragam per lokasi, skala); gaya 2,5D; lokasi
   tetap (Toko Sembako Barokah, SMAN 1 NYUATAN, kamar Aldo, angkringan) memakai set yang sama dengan grade/suasana berbeda.
3. **Gerak mengikuti tindakan.** Perpindahan selalu lewat `jalur` + `lp()` (kaki menapak, berhenti jelas); meraih benda = lihat → raih →
   genggam → badan ikut (benda muncul di tangan saat genggam); tolehan hanya bila ada pemicu (dipanggil, suara, giliran bicara).
4. **Jeda reaksi.** Momen penting diberi 0,6–1,5 dtk tanpa ucapan (atur jeda di VO / baris narasi pendek dengan `(statis)`):
   baca pesan → tahan pada layar → potong ke wajah yang berubah (`expr` berganti); sebelum menjawab, tatapan dua arah (`duaSamping`/`dua`)
   lalu baru dialog. Ganti sudut/jarak (wide → medium → close-up singkat) untuk menekankan, bukan zoom berkelanjutan.
5. **Akhir bagian.** Bagian 1 & 2: shot terakhir menunjukkan perubahan situasi (mis. kembalian diletakkan, pintu tertutup, pesan terkirim),
   ditahan, lalu `# akhir_setelah: 1.5` agar kartu "BERSAMBUNG" muncul setelah jeda. Bagian terakhir: penutup visual yang selesai
   (wide tenang, tokoh tersenyum/bersama, lampu toko dimatikan, dsb.) sebelum "THE END".
6. **Cek di lembar cuplikan**: frame 1–3 dtk memperlihatkan masalah? tiap reaksi penting punya jeda? frame terakhir sebelum kartu akhir
   memperlihatkan perubahan/penutup?

## Standar kualitas animasi cerita (arahan pengguna, berlaku untuk semua video)
Dengarkan VO sampai selesai sebelum menyusun adegan, lalu periksa hasil render sebelum diserahkan.
1. **Naskah & VO**: urutan, dialog dan VO asli dipertahankan; waktu tindakan mengikuti ucapan/jeda; narasi diterjemahkan jadi tindakan
   terlihat (mis. "ingin mengubah slide lalu berhenti" = tangan mendekati laptop, berhenti, ditarik kembali → pose `tanganKeLaptop>tanganMeja`).
2. **Properti & lingkungan**: benda yang disebut/dibutuhkan ada di jangkauan tokoh dan dipakai dengan benar (buku, roti, botol, berkas, laptop, HP);
   isi layar/jam/slide sesuai cerita & terbaca; kesinambungan barang/pakaian antar-shot.
3. **Kamera**: wide untuk mengenalkan tempat, medium untuk interaksi, close-up untuk ekspresi penting, insert untuk layar/tangan/barang,
   OTS bila perlu sudut pandang tokoh; reaksi pendengar ditampilkan bila lebih penting; hindari zoom terus-menerus & potongan terlalu cepat;
   wajah/tindakan penting tidak tertutup.
4. **Gerak alami**: persiapan → gerak utama → penyelesaian (pose bertahap `A>B`, dihitung dari waktu kalimat, mis. `duduk>berdiri`,
   `jam>tegak`, `botolMinum>botolTurun`, `roti>taruhRoti`, `hela>tegak`); tokoh yang mendengar **otomatis menoleh ke pembicara** dengan jeda
   reaksi berbeda tiap tokoh, pembicara menoleh ke lawan bicara terakhir; jangan semua tokoh bergerak bersamaan atau gestur berulang.
5. **Ekspresi & interaksi**: mata, alis, mulut, kepala, postur; sebab-akibat (mendengar → paham → bereaksi → menjawab); beri ruang diam.
6. **Cahaya, teks, audio**: wajah terbaca; VO asli tanpa diubah; SFX sesuai tindakan di bawah dialog; musik tidak menutupi ucapan;
   subtitle pendek di area aman, tidak menutupi wajah/tangan/layar HP.
7. **Periksa**: satu lembar cuplikan + frame sebelum/sesudah tiap aksi bertahap; perbaiki shot kaku, objek hilang, tubuh menembus benda.

## Seri "Cuma Sepuluh" (cs1–cs3): ujian di kelas
- Header kelas `ujian=semua` → lembar soal + lembar jawaban di meja tiap tokoh siswa; close-up `cu/mcu` diambil dari lorong bangku
  (tidak terhalang kepala murid), `{dua}` = Aldo & Gelly dari depan, `{lebar}` = sudut depan kelas.
- Slot kelas: `tengahKiri`, `tengahKanan` (baris kedua), `depanKiri` (bangku tepat di depan), `belakangA/G/S` (berdiri di belakang kelas).
- Sisipan 2D penuh layar (`lib/sisip.js`): `{soal:N}` lembar soal nomor N disorot (`soal:0` = seluruh lembar, teks dari foto soal pengguna),
  `{jawab:1a+1b}` tulisan tangan bertahap (baris dicoret), `{jawab:2+tinta}` tinta memudar, `{jawab:akhir}` ringkasan, `{jam:08.25}`,
  `{coretan}` pulpen tanpa tinta, `{pensil}` tempat pensil kosong.
- Pose: `tulis`, `coret`, `tintaHabis` (dengan pulpen), `balikHalaman`, `lihatJam`, `isak`, `usapMata`, `serahPulpen`; kata *pulpen* = barang yang bisa disodorkan.
- Flag `(batin)` pada dialog = bicara dalam hati (mulut tidak bergerak); tulis "(dalam hati)" di awal teks subtitle.

## "Satu Nama di Daftar Penonton" (sn): kamar hujan, Instagram, kilas balik
- Lokasi `kamarHujan` (tetesan & garis hujan mengalir di kaca jendela, cahaya layar HP di wajah) dan `kamarReda` (tetesan diam memantulkan lampu,
  HP tergeletak di meja belajar). Kamera `{jendela}`, `{panJendela}` (geser pelan dari meja ke jendela), `{mejaKamar}`. SFX `hujan` (12,5 dtk).
- Pose `kunciHp`: layar HP padam di tengah kalimat. Tokoh `misteri` = siswi tanpa nama (kilas balik koridor, `[lorong11 grade=senja]`).
- Layar HP: `{hp-unggah} [akun | kutipan]` unggah foto senja, `{hp-storyLagu} [akun | judul lagu | keterangan | teks]`,
  `{hp-penonton} [akun | dari | sampai | nama...]` daftar penonton story yang disegarkan berulang (angka naik, tanpa tangan menutupi layar).
- Negasi kata kerja juga untuk "tidak pernah/kunjung/juga ..." (mis. "tidak pernah datang" tidak memicu jalan).
- Jendela kamar (`kamarHujan`/`kamarReda`) berupa daun jendela berengsel: pose `bukaJendela` (slot `diJendela`) = tangan meraih gagang, daun
  jendela terayun ±35° ke dalam kamar, lalu tangan turun; kamera `{bukaJendela}` dari samping dinding. `kamarRedaBuka` = jendela sudah terbuka.

## Seri "Berteduh" (bt1–bt3): warung beratap seng saat hujan
- Lokasi `warung` (hujan deras, tirai tetesan dari tepi atap seng, jalan basah & lalu lintas pelan, lampu bohlam kuning, etalase kerupuk,
  kopi saset tergantung, papan "WARUNG BU SRI"), `warungK` (+ kantong belanja di bangku), `warungReda` (langit senja, matahari, tetesan sisa).
- Slot: `dudukKiri/Kanan` (bangku), `pintu`, `dekatMotor`, `dekatMotorS/S2`, `motorAldo/motorStefan` (naik motor, pakai helm otomatis).
- Kamera: `{motorLebar}`, `{motorCu}`, `{stefanMotor}`, `{etalase}`, `{jalanDepan}`, `{langit}`, `{pisah}` (dua motor melaju berlawanan arah).
- Pose: `lepasHelm`/`pakaiHelm`, `berhelm`, `tepukJaket`, `ritsleting`, `duaGelas` & `tehPegang` (gelas teh beruap), `bawaKantong`, `melaju`.
- Bagian 1: pose `datang1` (motor Aldo melaju di jalan) lalu `datang2` (berbelok masuk parkiran warung); kamera `{jalanTiba}`, `{parkir}`.
- Lalu lintas di jalan memakai mobil (`mobilJalan`), bukan motor kosong.
- Berjalan: tokoh yang sedang duduk tidak pernah "jalan di tempat"; langkah kaki mengikuti kecepatan geser; kata *berjalan* yang subjeknya
  lalu lintas/kendaraan ("lalu lintas ... berjalan pelan") tidak memicu tokoh berjalan.

## Seri "Patungan Rata" (pr1–pr3): restoran
- Lokasi `restoran` (meja sudut berempat, lampu gantung, jendela ke kota malam, papan "RUMAH MAKAN SENJA", kasir), `restoranMakan`
  (piring nasi goreng/mie/steak, gelas, kotak styrofoam), `restoranKosong` (piring kosong), `restoranStruk` (+ map struk di tengah meja).
- Slot: `dudukKiri/Kanan` (baris dekat), `seberangKiri/Kanan` (baris jauh), `pelayan`. Close-up di meja otomatis dari balik bahu teman di seberang.
- Tokoh `pelayan` (kemeja hitam tanpa papan nama). Pose: `menu`, `catat`, `dompet`, `bukaStruk`, `lambai`, `botolMinum`.
- Kamera `{mejaMakan}`, `{styrofoam}`, sisipan `{struk}` / `{struk:rata}` (struk lengkap: subtotal 397.000, layanan & pajak 10%, total 480.370).

## Seri "Salah Nomor" (nm1–nm3): konter pulsa
- **Kode episode harus unik**: cek `engine/episodes/` sebelum memakai kode baru (sl1–3 milik seri "Satu Lagu").
- Lokasi `konter` (teras konter "ALDO CELL": etalase kaca, rak voucher, spanduk, bangku plastik, pagar & gerbang depan, jalan desa sore,
  lampu teras pengisi wajah), `konterHp` (HP Stefan di etalase bergetar dengan notifikasi paket aktif). Slot: `dudukKiri` (Aldo di balik etalase),
  `bangku` (Stefan), `depanEtalase` (Gelly), `berdiriStefan`. Kamera `{bukuKas}`, `{hpEtalase}`, `{masuk}` ke arah gerbang.
- Layar HP: `{hp-transaksi} [app | nomor | produk | ketik/salah/pelan]` (mode `salah` = digit akhir 8 → 9 lalu "Transaksi Sukses"),
  `{hp-riwayat} [judul | nomor terkirim | nomor kontak]` (digit akhir berbeda dilingkari). Sisipan `{kas}` = buku kas ditulis.
- Flag pose `(nama:masuk)` / `(nama:keluar)` = berjalan masuk / keluar lewat pintu/gerbang lokasi (pakai bersama `statis`).

## Seri "Katanya Lagi Sibuk" (kl1–kl3)
- Lokasi: `kamarBuku` (sore, dua buku catatan + buku "STOK TOKO" terbuka di meja belajar; kamera `{mejaBuku}`), `kamarMalam`,
  `minimarket` (rak, rak "CAMILAN", kulkas minuman, meja kasir dengan dua kotak bohlam & roti, pintu kaca; slot `kasir`, `penjaga`, `belakang`,
  `rakCamilan`; kamera `{kasirMeja}`), `warungKopi` (malam, "WARKOP MANG ADI", meja sudut, gelas kopi, air mineral, piring pisang goreng;
  slot `aldo/gelly/stefan`; kamera `{kantongKursi}`, `{piring}`).
- Pose `duaBotol`, `pisang`, `geserPiring` (piring bergeser ke tengah meja). Flag `(masuk:nama)` / `(keluar:nama)` bisa dipakai bersama pose tokoh itu.

## Seri "Yang Selalu Memotret" (ym1–ym3)
- Lokasi `taman` (taman kota sore: kolam, bangku batu, deretan lampu taman, bangunan tua, jembatan kayu; slot `bangkuBatu`, `fotoBerdiri`,
  `fotoJongkok`, `nava/febri/gabriel`), `terasToko` / `terasTokoMotor` (teras "TOKO SEMBAKO BAROKAH" keluarga Aldo saat senja: etalase toples,
  rak sembako, pintu, kursi kayu, meja teh, jalan; slot `bangkuToko`, `kursiPintu`, `nava`, `gabriel`; varian motor parkir di tepi jalan).
- Pose `potret` (memotret dengan HP dua tangan), `fotoJongkok`, `sandarKursi`.
- Layar HP: `{hp-kamera} [judul | nama...]` jendela bidik + jepret, `{hp-galeri} [judul | pilih/cari/bulanLalu]` (kisi foto teman; `cari` = gulir,
  "Aldo: 0"; `bulanLalu` = Aldo kecil buram di pojok), `{hp-fotoKirim} [pengirim | teks]` foto Aldo di bawah senja di chat pribadi.

## Seri Harita "Ikut Libur" (hl1)
- Lokasi `kamarHarita` (kamar sore, jendela jingga; slot `dudukKiri` di kursi meja belajar, `depanMeja` berdiri) dan `kamarHaritaHadap` (kursi diputar menghadap kamar, setOpts `kursiBalik`).
- Pose `hadapKamera`: tokoh bicara langsung ke penonton, tidak menoleh otomatis ke lawan bicara.
- Kamera khusus: cu/mcu Aldo di meja dari samping meja (wajah 3/4), `dua` samping; `masukDulu` di LOKASI memaksa `masukCam` untuk shot tokoh masuk.
- Layar ponsel `{hp-akun}`: profil Instagram kokbegini.verse lalu bergeser ke hmmyukcaritau (logo asli `engine/aset/logo_*.png`, jumlah postingan/pengikut, bio, tombol Ikuti, grid video).
- **hl2 = versi akhir** (ending diganti): VO lama dipotong di 74,6 dtk (setelah "...cuma cerita Harita.") + VO baru `produksi/harita_libur2/vo.mp3` → `vo_gabung.mp3`; transkrip gabungan `produksi/hl2_transkrip.json`. Naskah `produksi/harita_libur2/hl2.txt`.
- Lokasi `panggungSekolah` (set `sets.panggungSekolah`): aula, 3 tingkat risers merah, spanduk "SELAMAT LIBURAN" + "SMAN 1 NYUATAN • SELAMAT NATAL & TAHUN BARU 2027", pohon Natal, angka 2027, balon. Slot `b<baris>_<1..7>` (baris 1 depan → 4 belakang; jarak 1,1 m, tiap baris naik 0,62 m). Aldo `b1_4`, Gelly `b1_5`, guru di baris 4.
- Kamera panggung: `lebar` = semua 28 orang + spanduk dalam satu frame, `baris` = geser kiri→kanan menyusuri baris, `dua` = Aldo & Gelly di depan, cu/mcu dari depan (baris belakang jadi latar). Shot `lebar`/`baris` di lokasi ini tidak dipecah otomatis.
- `tanpaTatap` di LOKASI: semua tokoh (termasuk Aldo & Gelly) tetap menatap kamera, tidak saling menoleh (arahan pengguna). Flag naskah `(lirik)` membolehkan Aldo & Gelly saling menoleh di baris itu saja (dipakai pada pertanyaan Gelly soal buku). Ekspresi bawaan kerumunan `senyum`.
- Pembicara `SEMUA`: semua tokoh bicara bersama + melambai di depan dada (fase acak per tokoh). Lambaian di atas kepala tidak terlihat pada tokoh 2,5D (lengan pendek, kepala besar), jadi pakai lambaian setinggi dagu.
- Header naskah `# akhir_setelah: 0.8` = kartu akhir muncul 0,8 dtk setelah VO selesai tanpa baris `{akhir}`, supaya adegan terakhir (semua melambai) tetap terlihat.

## Gaya karakter 2,5D (default sejak "Ikut Libur")
Arahan pengguna: tokoh Harita = **karakter 2,5D di dalam lingkungan 3D**. Identitas tokoh (TOKOH di `lib/cast.js`) tidak berubah; yang berubah gaya gambarnya (`lib/char.js`, `GAYA = '25d'`):
- Material tokoh `cel()`: bayangan sederhana 2 nada + sedikit emisif, garis tinta tebal (lebih tebal dari lingkungan); tokoh tidak menerima bayangan jatuh agar wajah bersih seperti ilustrasi. Lingkungan & properti tetap 3D toon biasa.
- Kepala tabung pendek bersudut lebih bulat + telinga kecil; wajah: mata kecil, alis tebal ekspresif, hidung kecil, mulut sederhana yang bergerak saat bicara.
- Badan lonjong membulat, lengan/kaki kapsul dengan bola sendi di bahu, siku, pinggul, lutut (menekuk halus); tangan = telapak + ibu jari; sepatu membulat.
- Rambut bongkah besar yang lebih membulat (bentuk rambut per tokoh tetap). Rok tokoh perempuan selutut, betis & sepatu terlihat.
- Lembar tampilan: `episodes/lembar_tokoh.js` → `LAND=1 node render.cjs lembar_tokoh --still 0.5,1.5,2.5,3.5,4.5,5.5,6.5 <dir>`; hasil `engine/lembar_tokoh_25d.jpg`. Pakai desain ini konsisten di semua adegan.
- Gaya bata lama masih bisa dipanggil dengan `?gaya=blok` di URL halaman render (untuk merender ulang video lama apa adanya).

## Animasi luwes (prioritas utama, arahan pengguna)
Jangan hanya menggeser tokoh / memutar tangan / menggerakkan mulut sementara tubuh membeku. Alat di `lib/luwes.js`:
- `track([[t, pose, ease], ...])`: keyframe per bagian tubuh (badan, kepala, mata, lengan kiri/kanan) dengan easing `out` (reaktif), `in` (dorongan), `io`, `back` (melewati sedikit lalu kembali = follow-through). Jalur terpisah per bagian → gerak bertumpuk (overlap): mata dulu, lalu kepala, lalu bahu.
- `denyut(t, t0, naik, turun)`: impuls cepat-naik pelan-turun; `gesturBicara(t, ketukan)` (angguk di kata bertekanan, tangan terangkat sebelum kata lalu turun, alis/kepala miring di akhir pertanyaan); `gesturDengar(t, ujungFrasa)` (angguk pelan).
- Rig 2,5D baru (`applyPose`): `hipsXp` (pindah tumpuan), `bahu`/`bahuR`/`bahuL` (bahu naik/turun), `stretch` (badan memanjang/memendek ringan), `gripR`/`gripL` (jari menggenggam 0..1). Mata: `act(..., { look, lookY })`; kedip tak beraturan otomatis + `blink: true` saat menoleh.
- Mulut ikut volume audio: set `char.amp` (0..1, amplop RMS 30 fps dari VO) saat bicara.
- Idle 2,5D hanya napas pelan (tanpa goyang terus-menerus).
- Adegan uji: `episodes/uji_luwes.js` (kamera diam) → `output/Uji Luwes - Aldo Gelly (kamera diam).mp4`.

## Gaya tokoh 2D + latar 2,5D (sejak "Harita Kembali", hk)
- Header naskah `# gaya: 2d` → parser menulis `// @gaya 2d` di episode, `render.cjs` membuka halaman dengan `&gaya=2d` (bisa juga `GAYA=2d node render.cjs ...`).
- Mode 2d memakai rig & gerak luwes yang sama dengan 2,5D, tetapi material tokoh warna rata tanpa bayangan (MeshBasic) + garis tinta lebih tebal; lingkungan tetap 2,5D/3D.
- Tanpa header `gaya` episode tetap 2,5D (gaya bawaan).

## Seri Harita "Kembali" (hk)
- Lokasi `kamarKembali`: kamar sore + rak buku kecil di ujung kiri meja (buku catatan biru `bukuRak`), ponsel di tripod mini di meja (`kameraMeja`, kamera rekam Harita), kursi tamu Gelly (`kursiTamu`). Slot `dudukKiri` (Aldo) dan `tamu` (Gelly duduk di samping meja).
- Pose khusus (`aksiKembali` di auto.js): `ambilBuku` (lihat rak → raih → genggam → bawa ke meja → buka sampul), `kursiJauh`/`geserKursi` (Gelly + kursinya bergeser mendekat), `rapikanKamera` (tangan kanan merapikan ponsel di tripod lalu menatap ke depan), `balikSatu` (satu halaman dibalik). Buku terbuka tampil untuk `bukuTerbuka`, `tulis`, `hadapKamera`, `balikSatu`.
- Meja menghadap dinding, jadi kamera wajah (cu/mcu Aldo, cu Gelly, `dua`) ditaruh di atas meja dekat dinding dengan lensa lebar; `lebar` dari belakang-kiri memperlihatkan rak.

## Season baru Harita: jalan, pandangan, gestur (arahan pengguna)
- **Langkah berbasis jarak** `langkahPose(s, D, {A, skala})` (char.js): pose kaki dihitung dari jarak tempuh `s` dari total `D`. Kaki tumpu lurus dan diam di lantai (pinggul bergerak L·(sin a − sin θ) di atas kaki), langkah pertama & terakhir setengah langkah dari/ke posisi berdiri, jumlah langkah menyesuaikan jarak. Pinggul tidak diputar/digeser agar kaki tidak tergelincir; badan atas yang mengimbangi. Di auto.js semua cabang jalan (`jalan`, `endap`, masuk/keluar pintu, `pergi`, `kedepan`) memakai `jalur()`/`diJalur()`/`arahJalur()` + profil kecepatan `trap()` (percepat–tetap–perlambat) + `lp(c, s, D)`.
- Hasil ukur `episodes/uji_jalan.js` (kamera diam, `globalThis.CEK_KAKI=true` untuk log posisi sepatu): slip kaki tumpu median 0,3 mm/frame (sebelumnya ±37 mm/frame karena siklus jalan berbasis jam).
- Duduk/berdiri (`kedepan`, uji_jalan): condong ke depan dulu, pinggul turun/naik bertumpu, tangan sedikit ke depan sebagai penyeimbang.
- **Gestur sesuai maksud kalimat** (parser → `ketukan[].g`): `tanya` (telapak menengadah + kepala miring), `jelas` (telapak terbuka), `canda` (santai + bahu naik), `tolak` (telapak ke depan + geleng singkat), `marah` (menekan/menunjuk, angguk lebih kuat). Maksimal satu gerak tangan per kalimat, di kata terpenting (berakhiran !/? atau terpanjang); angguk kecil di kata bertekanan.


### Tambahan "TIGA | NAMA" (tn1)
- Kelas: slot `kursiKiriLuar`/`kursiKananLuar` (bangku kolom samping baris depan), `depanA/B/C` (tiga murid berdiri di depan kelas
  menghadap murid; `depanC` = titik akhir `kedepan` dari kanan), `salamH`+`salamA1` dan `salamA2`+`salamJ` (pasangan salaman berjarak ±1 m, badan
  sedikit serong, wajah tetap ke arah kelas: jangan saling menghadap dekat — permintaan pengguna, terlihat seperti berciuman),
  `tibaKanan` (titik akhir `kedepan` dari kanan), `guruSamping` (guru minggir saat murid berdiri di depan). Tiga murid berjarak 1,5 m.
  Pose `salam`: lengan kanan terjulur, tangan bertemu (cek jarak tangan < 10 cm). Meja/kursi kelas kini bernama `meja_c_r` / `kursi_c_r_L|R`.
- Pose kelas (`aksiTiga` di `lib/auto.js`): `hpMeja` (ponsel tergeletak di meja), `taruhHp` (ponsel dari tangan → meja → duduk lebih
  tegak), `raihHp` (lihat → raih → genggam → angkat), `tepukHp`/`tepukTangan` (tepuk tangan bergerak; figuran ikut bertepuk),
  `berdiriCepat` (bangkit tergesa, lutut membentur meja: meja bergetar, kursi terdorong, tangan memegang lutut; sfx `bentur`),
  `berdiriTahan` (tetap berdiri sambil mengusap lutut), `rapor` (guru memeluk tumpukan rapor).
- *maju* (tanpa "ke depan") di kelas juga memicu aksi `kedepan`.
- Kamera kelas: guru di depan dari lorong murid; `lebar` dengan guru = dari belakang kiri; tiga murid di depan & salaman dari bangku.
- Sertifikat (tn1): pose `sertifikatN` (dipegang dua tangan di depan dada, tulisan "SERTIFIKAT / PERINGKAT N / SMAN 1 NYUATAN",
  sisi belakang polos), `salamN` (salaman sambil memegang sertifikat di tangan kiri), `beriSert` (guru menyerahkan, tetap
  memeluk rapor) + `terimaSertN` (murid berputar ke guru, menerima, kembali menghadap kelas). Tangan pemberi–penerima bertemu ±13 cm.
- Foto: figuran `fotografer` (fotografer sekolah, DSLR; pose `potretDslr`), slot `fotografer`, `fotoA/B/C`.
  Kamera `{mcu:fotografer}` dari sisi kanannya (DSLR terlihat), lalu `{lebar}` sudut pandang kamera + `(flash)` + sfx `jepret`.
- tn2 (IBU | SATU KELAS): pose `datangRapor` (berjalan dari belakang kelas lewat lorong ±1,6 ke slot `sampingAldo`/`sampingGelly`,
  memegang satu rapor), `raporSatu`, `ulurTangan`/`jabatDuduk` (salaman dua teman sebangku; tangan bertemu di atas meja),
  `dorongKursi`/`kursiRapi` (kursi penghalang didorong ke samping, slot `kursiStefan`), Gelly memotret dengan ponsel di slot `fotoPonsel`.
- Pelajaran kamera 2,5D: kepala tokoh ±1 m lebarnya, jadi kamera setinggi bahu di kelas hampir selalu tertutup kepala murid
  yang duduk. Pakai kamera tinggi (y ≈ 2,9–4) yang melihat dari atas kepala, atau jarak ≥ 4 m untuk two-shot vertikal.
  Teman yang berdiri di `depanMeja` menutupi kamera depan; pindahkan ia (mis. `berdiriKanan`) bila adegan butuh kamera depan.

### TINGGAL | SATU NAMA (tl1): lokasi aula
- `luarAula` (set `aulaLuar`): halaman depan aula siang, murid menunggu (kerumunan otomatis menghadap pintu), papan "AULA • SMAN 1 NYUATAN",
  spanduk "PEMBAGIAN RAPOR", pengeras suara `toa`, pintu ganda `pintuAulaL/R`. Slot `kiri`/`kanan` (berjarak 1,7 m, wajah 3/4 ke kamera).
  Pose: `keAula` (berbalik → jalan `lp` ke pintu → berhenti → tangan mendorong daun pintu kanan), `tetapTunggu` (mata/kepala mengikuti Aldo pergi),
  `tunjukAula` (menunjuk ke pintu aula). Kamera tetap per lokasi lewat `L.kam` (`lebar`, `dua`, `cu:/mcu:aldo`, `cu:/mcu:gelly`).
- `aulaDalam` (set `aulaRapor`): panggung rendah + spanduk rapor, mimbar ber-mikrofon (slot `mimbar`, pose `mimbar`), meja tumpukan rapor,
  24 kursi orang tua/wali (terisi figuran dewasa otomatis; `ibu:tepukTangan` → semua bertepuk), slot `kursiIbu`, barisan depan `depan1..4`
  (menghadap hadirin) + `depan5/6`; pose `masukDepan`→`masukDepanB` (dua kalimat berurutan): masuk dari pintu samping kanan ke barisan depan, kamera `masukJ`. `tanpaTatap` aktif. Kamera `dua` = barisan depan dari lorong kursi bila ada, kalau tidak wajah orang tua dari depan.
- `L.kam` (peta nama kamera → {pos, look, fov}) kini didahulukan di rantai kamera auto.js untuk lokasi mana pun.

### PULANG DENGAN | ANGKA EMPAT (pd1)
- `luarAula` slot `tengah`/`sampingTengah` (Gelly + bapaknya); kamera `dua` di `L.kam` boleh berupa fungsi `heads => cam` (dipusatkan ke tokoh).
- `aulaDalam` slot `sertS1..3` (murid di depan) + `walS1..3` (pendamping di belakang-kanan), `guruSert` (Agus menyerahkan sertifikat ke `sertS3`
  dengan `beriSert`/`terimaSert3`), `fotoAula` (fotografer), kamera `serah`, `fotoPOV`, `aldoIbu`. Pose `tunjukkanSert` (Aldo berbalik ke ibunya), `tatapAldo`.
- `aulaKosong` = aula tanpa orang tua (grade sore), slot `mejaGuru`; pose `periksaRapor` (membaca rapor, kepala terangkat di akhir kalimat),
  `ambilTelepon` (tangan ke saku → ponsel ke telinga; rapor diletakkan di meja), `teleponAgus`. Kamera `cu/mcu:agus` dari balik meja rapor.
- Pose rapor/sertifikat/foto/tepuk dari aksiTiga kini juga berlaku di lokasi aula. `pakgelly` & `ibu` di lokasi sekolah tanpa celemek.
- Kamera close-up barisan depan aula tetap di depan kursi baris pertama (z ≤ 0,15) agar tidak tertutup kepala orang tua.

### PERINGKAT TIGA | ADA DUA (pt1)
- `rumahGelly` = set `teras` opsi `siang` (langit sore, papan "BENGKEL", lampu mati), grade pagi, `tanpaTatap`; slot `kiri` (tamu) / `kanan` (Gelly)
  serong 0,5 rad ke kamera. Pose: `antarSert` (berjalan dari halaman kiri membawa sertifikat), `serahkanSert` + `terimaSertG` (badan berputar
  ke lawan, tangan bertemu, sertifikat pindah tangan), `bacaSert` (kepala menunduk), `pegangSert`.
- Sisipan kertas baru: `{kertas} [NILAI | Nama: nilai | ...]` (nilai sama dilingkari merah + tanda "="),
  `{kertas} [SERTIFIKAT | NAMA | n]` (sertifikat dari dekat, peringkat dilingkari emas). Waktu animasi kertas memakai waktu kalimat (shot dipecah tetap bersambung).
- Parser: `(statis)` kini juga tidak meninggalkan properti (mis. kertas dari kata "melihat sertifikat") di tangan tokoh pada baris berikutnya.

### UTANG | LAMA (ul1)
- `depanToko` = set `terasToko` (`kursiTeh`: kursi kedua di samping meja kecil; `teh: N` = N gelas teh di meja), grade senja.
  `depanTokoTeh` = sama dengan 2 gelas teh. Slot `bangkuToko` (Aldo duduk), `kursiMeja` (Stefan duduk), `sampingAldo` (berdiri serong ke kamera),
  `nava`, `gabriel` (berdiri di depan teras, serong ke kamera).
- Kamera: `lebar`, `dua` (fungsi, tengah kepala), `cu/mcu:aldo`, `cu/mcu:stefan`, `datang` (dari jalan, z 9,8 — teman tampak berjalan datang),
  `cu:nava` (dari sisi toko, karena Nava menatap Aldo), `cu:gabriel` (`kamDepan(h, dr)` = kamera di depan wajah tokoh, diputar dr rad).
- Pose `aksiToko`: `keToko` (duduk → berdiri di 1,3 dtk terakhir), `bawaTeh` (berjalan membawa dua gelas, langkah berbasis jarak),
  `datangJalan` (masuk dari jalan di depan toko), `hpSimpan` (ponsel diturunkan → bergetar → diangkat lagi).

### JANJI | SETELAH UJIAN (js1)
- Tokoh baru: `eki` (L, kelas 10) dan `lara` (P, kelas 10, rambut panjang) — pasangan; lihat TOKOH.md.
- `kantinSekolah` = set baru kantin SMAN 1 NYUATAN (empat kios bernama, papan "KANTIN • SMAN 1 NYUATAN", meja panjang + dua bangku,
  meja latar & murid siluet). Slot `dudukKiri`/`dudukKanan` (bangku belakang meja), `kananJauh` (sesudah bergeser), `depanMeja` (berdiri di ujung meja).
- `kamarLara` (set `kamar` opsi `lara`: lampu hias, poster, karpet, buku tugas matematika; kursi diputar menghadap kamera),
  `kamarLaraCamilan` (camilan sudah di meja), `kamarEki` (opsi `lemari`: lemari di dinding kiri + celengan ayam di atasnya;
  slot `kasur`, `pinggirKasur`, `berdiri`, `depanLemari`).
- Pose `aksiJanji`: `geserJauh` (bergeser menjauh di bangku), `tanganSaku`, `taruhCamilan` (keripik di tangan → muncul di meja),
  `bangkitKasur`, `ambilCelengan` (lihat ke atas → raih → turunkan sambil berbalik → goyangkan; sfx `receh`).
- Chat HP: pesan `!cincin keterangan` / `!buku keterangan` = gelembung foto (cincin / buku tugas); `>` di depannya = pesan sendiri.
- Thumbnail: `tools/buat_thumbnail.py produksi/<folder>/thumbnail.json` (dibuat otomatis tiap cerita baru).

### KATANYA | SEBENTAR (ksb1)
- `dalamToko` = set `toko` (opsi `nama: 'TOKO SEMBAKO BAROKAH'`, `buku`: buku catatan terbuka di meja kasir; `buku: 'nanti'` = muncul saat diletakkan),
  `dalamTokoCari`. Slot `kasir` (Aldo di balik meja). Kamera `cu/mcu:aldo`, `buku`.
- `depanToko` tambahan: slot `berdiriBangku`, `pintuLuar`; kamera `pintu` (pintu toko + jalur masuk), `bangku` (bangku kosong),
  `teh` (gelas teh di meja kecil), `aldoBerdiri`, `aldoPintu`, `cu:nava2`. Pintu toko bernama `pintuToko` (daunnya membuka).
- Pose `aksiToko`: `bangkit` (duduk → berdiri cepat), `masukToko` / `keluarToko` (berjalan lewat pintu, langkah berbasis jarak),
  `hpCari` (membungkuk ambil buku → letakkan → memotret), `hpPotret`.
- Chat: `!taman` = foto bertiga di taman (Stefan, Nava, Gabriel).
- Parser: ekspresi yang tidak dikenal mesin (mis. "terburu-buru") kini jadi `netral` (+ alias baru) — sebelumnya bisa membuat tokoh hilang.
  **Pelajaran:** slot baru harus ditambahkan ke entri LOKASI yang benar; slot yang tidak ada membuat tokoh tidak muncul tanpa pesan galat.

### MASUK KE | DALAM FOTO (mdf1)
- `tamanKota` = set `taman` opsi `tripod` (tripod ponsel di depan barisan; `tripod: 'pasang'` = ponsel sudah terpasang, lampu timer berkedip),
  `tamanKotaFoto`. Slot barisan foto `stefan`, `aldo` → `aldoRapat`, `nava`, `gabriel`; slot menunggu `tungguS/N/G`, `datang`, `telepon`.
  Kamera `kamTripod` (sudut pandang ponsel di tripod), `datang` (dari balik teman, Aldo berjalan mendekat), `cu/mcu:<tokoh>` (`kamTaman`), `cu:gabrielT`.
  **Jangan beri nama kamera `foto`** — kata itu dipakai parser untuk sisipan foto cetak.
- Pose `aksiTaman`: `datangTaman`, `pasangHp` (jalan ke tripod → pasang ponsel → kembali), `getarSaku` (saku bergetar, dibiarkan, lalu merapat), `gayaFoto` (tangan V).
- Chat: `!berempat` = foto berempat (Aldo di sebelah Stefan). Telepon: pose `telepon` di dua lokasi bergantian (Aldo di depan toko, Gabriel di taman).

### SALDO | KEBERANIAN (sk1)
- VO tanpa naskah → transkrip Whisper dulu, lalu naskah bertanda ditulis sendiri (`produksi/saldo_keberanian/sk1.txt`).
- Varian kantin (semua masuk daftar `SEKOLAH` → seragam): `kantinPagi`, `kantinHp` (ponsel Eki di sisi Justin), `kantinHpEki`,
  `kantinKursi` (kursi Lara masih terselip), `kantinDuduk`, `kantinUang` (amplop di meja), `kantinAmplop` (amplop terbuka + uang 15 ribu).
  **Varian lokasi sekolah baru wajib ditambahkan ke `SEKOLAH`**, kalau tidak tokoh memakai baju santai.
- Slot baru: `ujungMeja`, `depanMeja` (di belakang ujung meja, serong ke kamera), `kursiDepan`, `belakangKursi`.
  Kamera: `datangK`, `meja`, `mejaS` (meja dari samping), `ekiLara`, `cu:laraD`, `cu:ekiD`.
- Pose `aksiJanji`: `datangMeja`, `sodorHpMeja`, `tarikHpBalik`, `tarikKursi`, `ambilAmplop`, `taruhUang`.

### SALDO | CINTA (sc1)
- Versi lain adegan kantin sk1; teks & pembicara mengikuti naskah pengguna persis.
- Lokasi baru `kantinTebal` (amplop tertutup + uang di meja). Kamera `cu:laraS` (Lara duduk dari kanan, tidak tertutup kepala Justin/Eki).
- Pose `aksiJanji`: `bukaDompet` (dompet dari saku → dibuka, isi 15 ribu), `tutupDompet`, `lipatTangan`, `tatapAmplop`.
- **Lipat tangan (`silang`, `lipatTangan`)** — arahan pengguna: lengan bawah bersilang mendatar di dada, tangan terselip di lengan atas
  (bahu diputar Y ±1,2 + `bahuIn`/`bahuMaju` menggeser sendi bahu ke dalam/depan). Lengan dikunci: gestur bicara & sikap ekspresi tidak menggesernya.
  Catatan: kunci pose yang diawali `sh` dianggap larik oleh `mixPose` — parameter skalar jangan diberi awalan `sh`.

### SEBENTAR | BU (sbu1)
- Kamar Aldo siang: `kamarAldo` (Aldo di `pinggirKasur`, kamera cu/mcu dijauhkan ±3 m — kepala 2,5D lebar, cu di bawah 2,5 m memenuhi layar).
- Toko sembako dengan Ibu: set `toko` opsi `ibu` ('buka'|'ganjal'|'tutup': pintu di dinding kiri, kursi pengganjal), `kantong` (0/1/2 kantong belanja), `kursiIbu`, `hpKasir`, `gelasAir`.
  Lokasi `tokoIbuPintu`, `tokoIbu`, `tokoIbuSatu` (Ibu digeser menjauh dari rak Aldo), `tokoIbuSore`; kamera `ibuPintu`, `pintu`, `kantong`, `gula`, `rak`, `dua` (per lokasi), `cu:aldoRak`, `kasir`, `cu:aldoK`, `cu:ibuD`, `kasirIbu`.
  Layar vertikal sempit (±18° ke kiri/kanan): two-shot hanya bila kedua tokoh segaris dari kamera.
- Pose `aksiIbu`: `masukDalam`, `bawaDuaKantong`, `susunRak`, `ambilGula`, `periksaDaftar`, `angkatKantong` (jongkok → angkat → jalan lp ke rak), `susunBawah`, `letakHp`, `simpanHp`, `tatapHp`.
- Layar ponsel `hp-storyIbu`: judul berisi "Draf" = layar edit (tulisan bergeser ke tengah, tombol Bagikan); lainnya = unggah (tombol → Terunggah ✓). Opsi ke-2: `senja` (foto lain) / `berdua` (Aldo + Ibu).

### SAYANG | TAPI BOKEK (stb1)
- Kantin varian `kantinBalik`, `kantinStruk`, `kantinBukuTaruh`, `kantinBuku`, `kantinBukuTengah` (opsi set `struk` = 10 ribu + tumpukan struk, `buku` = buku matematika Eki/Lara/Justin; 'tengah' = buku Eki di tengah meja). Semua masuk `SEKOLAH`.
- Justin di `kananJauh` agar kamera `cu:laraT` (Lara di kursi depan) lewat celah antara kepala Eki dan Justin; `cu:justinT`; `dua` khusus varian ini dari depan-kanan.
- Pose: `balikAmplop`, `tunjukStruk`, `geserMendekat`, `taruhBuku`, `putarBuku`, `sodorBuku`, `bacaLirik`.
- **Bicara serempak**: tulis `EKI DAN LARA (kompak): ...` → mulut keduanya bergerak, chip subtitle "EKI & LARA".
- Revisi (arahan pengguna): Eki & Lara berhadapan → `tanpaTatapUntuk: ['eki', 'lara']` (hanya Justin yang menoleh ke pembicara).
  Kamera set `KSB`: `duaSamping` (profil berdua dari samping, jauh, fov 46), `mcu:ekiD`, `mcu:laraT`, `mcu:justinT`; `cu:eki/lara/justin` dialihkan ke versi medium agar siklus shot panjang tidak jadi close-up. Close-up hanya 1× (momen dramatis).

### JANGAN | DIKIRIM (jdk1)
- Malam, dua kamar bergantian (bicara lewat telepon): `kamarAldoMalam` (Aldo `pinggirKasur`) dan `kamarGelly` (Gelly `pinggirKasur`, pose `telepon`). Kamera utama `mcu:*`, close-up hanya momen kaget/kesal.
- Chat: pesan suara `~0.23` (tampil 0:23; pakai titik karena ':' memisah nama di grup), `>~0.02` = pesan suara sendiri; stiker `!kucing`; `#Pak Agus sedang mengetik…` = baris sistem.
- Pose (`aksiIbu`, berlaku juga di kamarGelly): `tegakBadan`, `tahanNapas`, `hembusNapas`, `rekamVn` (ponsel didekatkan ke mulut), `gulirHp`.

### MASIH | DIJUAL? (mdj1)
- Lokasi `tokoDijual*` (toko sembako, sore/pagi/malam/pintu): Aldo `kasirAldo` (kursi di balik meja kasir), Gelly `depanMeja`, Stefan `stefanDepan`; adegan foto: Gelly `dekatPintu`, Stefan `stefanPintu`. Kamera disetel manual (sudut otomatis tertabrak kepala/meja): `dua` = samping meja, `mcu:*`, `kantong`, `pintu`, `mcu:gellyP`, `mcu:stefanP`.
- Pose `aksiDijual`: `bawaKantong`, `angkatKantong`, `keluarkanKamera` (kamera keluar dari kantong + tali), `pegangKamera`, `cobaKamera`/`potretKamera` (kilat), `turunKamera`, `tunjukHasil`, `lihatHasil`, `rapikanRambut`, `jalanPintu` (langkah berbasis jarak), `gayaFoto`.
- Chat: foto `!kamera` = unggahan status kamera dijual.

### AKU | TALANGIN (atl1)
- Lokasi `angkringan*` (angkringan / angkringanDuduk / angkringanDulu = grade kenangan), set `angkringan` siang (terpal, gerobak ANGKRINGAN + figuran `penjual` di slot `penjualA`), jam HP `# jam: 14.43`; tata letak meja sama dengan kantin: Aldo `aldoB` & Stefan `stefanB` di bangku, Gelly `gellyBerdiri` lalu `gellyUjung` (kursi kosong di ujung meja, `setOpts.kursiUjung`, tas Aldo `tas: 'kursi'|'bangku'`, `gelasMeja`).
- Pose `aksiTalang`: `pegangGelas`, `adukGelas`, `angkatGelas`, `geserTas`, `dudukUjung` (jalan → berbalik → duduk), `cariDompet`, `sodorUang`, `angguk`, `pergiPenjual` (berdiri → jalan ke kios), `bangkit`.
- Layar baru: `{hp-transfer} [Transfer | Penerima | 12.000]`, `{hp-pengingat} [Pengingat | judul]`; chat: `%teks` = draf diketik lalu dihapus, stiker `!jempol`.
- Catatan parser: jenis layar baru harus ditambahkan ke DUA daftar di baris `d['phone']` (next(...) dan any(...)).

### DATANG | SEBAGAI PEMBELI (dsp1–dsp3)
- Ketiga VO dibuat dengan ElevenLabs (`eleven_v4`), satu file per kalimat, lalu digabung (`loudnorm`, jeda 0,45 s). Suaranya: narator *Dito*, Aldo *Yanto*, Dika *HK – Friendly*, adik *Afri* + tag `[childlike voice]`.
- Lokasi `tokoDsp*` (set `toko`, malam): `setOpts.dsp` menentukan isi meja kasir di awal shot. Ada rak kecil di samping kasir, mesin kasir di ujung kiri, dan pintu terbuka (`tanpaGanjal`, `luar` gelap). Variannya: `tokoDsp` (meja kosong), `tokoDspBarang` (gula + mi), `tokoDspKantong`, `tokoDspUang`, `tokoDspKembali`, dan `tokoDspSepi` (= kosong).
- Slot: `kasirAldo`, `depanMeja` (Dika), `adikDepan` [0.4, 1.35], `pintuAdik` [-4.95, -1.1] (melongok dari teras).
- Kamera: `dua` [5.3, 2.4, -0.2] memberi profil Aldo–Dika dari sisi jendela (jarak jauh supaya keduanya masuk bingkai vertikal). Ada juga `mcu:dika`, `mcu:adik` (dari kanan, tidak terhalang kantong), `rak`, `meja`, `pintu`, dan `mcu:adikP`.
- Pose `aksiDsp`: hitungUang, hitungKembalian (tangan berhenti), taruhKembalian, ambilRak (badan berputar ke rak → raih → taruh), masukKantong, sodorUang (uang tegak), tarikLengan, serahKantong/terimaKantong, masukToko (adik mengekor 0,8 s), keluarToko (menghilang di luar pintu), rogohDompet/pegangDompet/simpanDompet, geleng, tarikNapas, longok.
- Figuran baru `adik` (cast.js, skala 0,8, rambut ikal seperti Dika). Foto status `!kafe` = empat orang di meja kafe.
