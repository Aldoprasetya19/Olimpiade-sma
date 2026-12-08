// Sisipan close-up 2D (memenuhi layar) untuk seri "Cuma Sepuluh": lembar soal ASAS Matematika, lembar jawaban Aldo,
// jam dinding, coretan tanpa tinta, tempat pensil kosong. Kamera naskah: {soal:N} {jawab:X} {jam:HH.MM} {coretan} {pensil}.
export const SOAL = [
  'Diketahui fungsi f(x) = 3x − 5 dan g(x) = x² + 2x − 1. Tentukan: a. Rumus fungsi (2f − g)(x)  b. Nilai dari (g ∘ f)(2)',
  'Diberikan dua buah fungsi f(x) = √(x − 3) dan g(x) = (2x + 1)/(x − 4). a. Tentukan daerah asal alami (domain) dari masing-masing fungsi f(x) dan g(x)!  b. Tentukan daerah asal alami (domain) dari fungsi komposisi (f ∘ g)(x)!',
  'Diketahui fungsi rasional h(x) = (4x − 3)/(2x + 5) dengan x ≠ −5/2. a. Jelaskan secara matematis mengapa fungsi h(x) memiliki fungsi invers!  b. Tentukan rumus fungsi invers h⁻¹(x) beserta daerah asalnya!',
  'Diketahui fungsi komposisi (f ∘ g)(x) = 6x² − 12x + 11 dan fungsi g(x) = x − 1. a. Tentukan rumus fungsi f(x)!  b. Jika domain fungsi f(x) dibatasi pada x ≥ 0, tentukan rumus fungsi invers f⁻¹(x)!',
  'Sebuah pabrik kertas memproduksi kertas melalui dua tahap mesin. Mesin I mengolah bahan baku kayu (x ton) menjadi bahan setengah jadi (m ton) mengikuti fungsi m = f(x) = 0,8x − 2. Mesin II mengolah bahan setengah jadi menjadi kertas siap pakai (y ton) mengikuti fungsi y = g(m) = 0,9m − 1,5. a. Nyatakan fungsi jumlah kertas siap pakai terhadap bahan baku kayu awal!  b. Jika pabrik ingin menghasilkan 18,3 ton kertas siap pakai, berapa ton bahan baku kayu yang harus disediakan di awal? (Gunakan konsep fungsi invers)',
  'Sebuah lingkaran memiliki titik pusat di O dengan panjang jari-jari 21 cm. Titik A dan B terletak pada keliling lingkaran sehingga membentuk sudut pusat ∠AOB = 120°. Jika titik C terletak pada busur besar AB, tentukan: a. Besar sudut keliling ∠ACB!  b. Panjang busur kecil AB dan luas juring AOB! (Gunakan π = 22/7)',
  'Tentukan persamaan umum lingkaran yang berpusat di titik P(−3, 4) dan melalui titik Q(2, −8)!',
  'Diketahui persamaan lingkaran L ≡ x² + y² − 6x + 4y − 12 = 0 dan garis g ≡ x + y − k = 0. Tentukan batas-batas nilai k agar garis g memotong lingkaran L di dua titik yang berbeda!',
  'Tentukan persamaan garis singgung pada lingkaran L ≡ (x − 2)² + (y + 1)² = 20 yang tegak lurus dengan garis x + 2y − 7 = 0!',
  'Sebuah menara pemancar sinyal telekomunikasi dibangun pada koordinat M(4, −2) pada peta berskala 1 satuan = 1 km. Menara mampu memancarkan sinyal ke segala arah hingga radius 10 km. Sebuah jalan raya lurus direncanakan mengikuti garis 3x + 4y − 34 = 0. a. Tuliskan persamaan lingkaran batas jangkauan sinyal!  b. Apakah jalan raya melintasi wilayah jangkauan sinyal? Buktikan, dan tentukan jarak terdekat menara ke jalan raya!',
];
// jawaban tulisan tangan Aldo per nomor: [teks, coret?]
const JWB = {
  '1a': [['1. a) (2f − g)(x) = 2(3x − 5) − (x² + 2x − 1)'], ['        = −x² + 4x − 9']],
  '1b': [['    b) (g ∘ f)(2) = f(g(2)) = f(7) = 16', 1], ['    (g ∘ f)(2) = g(2) . f(2) = 7', 1], ['    (g ∘ f)(2) = g(f(2)) = g(1) = 2 ?']],
  '6': [['6. a) ∠ACB = ½ × ∠AOB = ½ × 120° = 60°'], ['    b) busur AB = 120/360 × 2 × 22/7 × 21 = 44 cm']],
  '3': [['3. a) h satu-satu (tiap y punya satu x) → punya invers'], ['    b) y(2x + 5) = 4x − 3  →  x = (5y + 3)/(4 − 2y)'], ['        h⁻¹(x) = (5x + 3)/(4 − 2x), x ≠ 2']],
  '2': [['2. a) Df = {x | x ≥ 3},  Dg = {x | x ≠ 4}'], ['    b) (2x + 1)/(x − 4) − 3 ≥ 0  →  (13 − x)/(x − 4) ≥ 0'], ['        D(f∘g) = {x | 4 < x ≤ 13}']],
  '45': [['4. f(x) = 6x² + 5 ;  f⁻¹(x) = √((x − 5)/6)'], ['5. (g ∘ f)(x) = 0,72x − 3,3  →  0,72x − 3,3 = 18,3'], ['        x = 30 ton']],
  '6c': [['    luas juring AOB = 120/360 × 22/7 × 21²'], ['        = ⅓ × 22/7 × 441 = ']],
};
const clamp = (x) => Math.max(0, Math.min(1, x));
function wrap(x, text, w) { const out = []; let line = ''; for (const wd of text.split(' ')) { const t = line ? line + ' ' + wd : wd; if (x.measureText(t).width > w && line) { out.push(line); line = wd; } else line = t; } if (line) out.push(line); return out; }
function kertas(x, lt, tilt = -0.02, bg = '#f8f5ec') {
  x.fillStyle = '#5b4a3a'; x.fillRect(0, 0, 720, 1280); // meja
  const s = 1 + Math.min(1, lt / 6) * 0.035; x.save(); x.translate(360, 560); x.scale(s, s); x.rotate(tilt);
  x.shadowColor = 'rgba(0,0,0,0.45)'; x.shadowBlur = 30; x.fillStyle = bg; x.fillRect(-320, -500, 640, 1000); x.shadowBlur = 0; return () => x.restore();
}
function header(x) {
  x.fillStyle = '#222'; x.textAlign = 'center'; x.font = '800 24px Nunito'; x.fillText('ASESMEN SUMATIF AKHIR SEMESTER GANJIL', 0, -455);
  x.font = '600 19px Nunito'; x.fillText('SMAN 1 NYUATAN  •  Mata Pelajaran: Matematika  •  Kelas/Fase: XI / F', 0, -425);
  x.fillRect(-290, -410, 580, 2); x.textAlign = 'left';
}
export function drawSisip(x, jenis, arg, lt, dur) {
  x.save(); x.textBaseline = 'alphabetic';
  if (jenis === 'soal') {
    const n = +arg || 0, done = kertas(x, lt); header(x);
    if (!n) { // seluruh lembar, 10 soal
      x.font = 'italic 600 19px Nunito'; x.fillStyle = '#333'; x.fillText('Cermati dan kerjakan soal berikut!', -290, -380);
      let y = -345; SOAL.forEach((q, i) => { x.font = '500 17px Nunito'; const ls = wrap(x, q, 530).slice(0, 3); x.fillStyle = '#222'; x.font = '800 17px Nunito'; x.fillText(`${i + 1}.`, -290, y); x.font = '500 17px Nunito'; ls.forEach((l, j) => x.fillText(l, -258, y + j * 22)); y += ls.length * 22 + 14; });
    } else {
      const q = SOAL[n - 1]; x.font = '500 30px Nunito'; const ls = wrap(x, q, 520); const y0 = -330;
      x.globalAlpha = 0.35; x.font = '500 22px Nunito'; x.fillStyle = '#333'; if (n > 1) wrap(x, SOAL[n - 2], 540).slice(-2).forEach((l, j) => x.fillText(l, -270, -385 + j * 26)); x.globalAlpha = 1;
      const hk = clamp((lt - 0.3) / 0.7); x.fillStyle = 'rgba(255,224,77,0.55)'; x.fillRect(-300, y0 - 34, 60 + 560 * hk, 46);
      x.fillStyle = '#111'; x.font = '900 34px Nunito'; x.fillText(`${n}.`, -295, y0); x.font = '500 30px Nunito'; ls.forEach((l, j) => x.fillText(l, -240, y0 + j * 42));
      x.globalAlpha = 0.35; x.font = '500 22px Nunito'; if (n < 10) wrap(x, SOAL[n], 540).slice(0, 3).forEach((l, j) => x.fillText(`${j ? '' : (n + 1) + '. '}${l}`, -270, y0 + ls.length * 42 + 50 + j * 26)); x.globalAlpha = 1;
    }
    done();
  } else if (jenis === 'jawab') {
    const done = kertas(x, lt, 0.015, '#fdfdf8'); x.strokeStyle = '#b9d3ea'; x.lineWidth = 2; for (let i = 0; i < 22; i++) { x.beginPath(); x.moveTo(-320, -420 + i * 44); x.lineTo(320, -420 + i * 44); x.stroke(); }
    x.strokeStyle = '#e9a3a3'; x.beginPath(); x.moveTo(-250, -500); x.lineTo(-250, 500); x.stroke();
    x.fillStyle = '#333'; x.font = '700 22px Nunito'; x.fillText('Nama: Aldo   Kelas: XI', -230, -440);
    if (arg === 'akhir') { // ringkasan lembar jawaban saat waktu habis
      const R = [['1', 'sebagian', '#e67e22'], ['2', 'selesai ✓', '#27ae60'], ['3', 'selesai ✓', '#27ae60'], ['4', 'selesai ✓', '#27ae60'], ['5', 'selesai ✓', '#27ae60'], ['6', 'sebagian', '#e67e22'], ['7', '—', '#999'], ['8', '—', '#999'], ['9', '—', '#999'], ['10', '—', '#999']];
      R.forEach(([no, st, c], i) => { const k = clamp((lt - i * 0.18) / 0.3); x.globalAlpha = k; x.fillStyle = '#1f3a93'; x.font = 'italic 700 34px Nunito'; x.fillText(`${no}.`, -230, -360 + i * 80); x.fillStyle = c; x.font = '800 32px Nunito'; x.fillText(st, -150, -360 + i * 80); }); x.globalAlpha = 1;
    } else {
      const keys = arg.split('+'); let rows = []; for (const k of keys) rows = rows.concat((JWB[k] || []).map(r => [r[0], r[1] === 1 ? 1 : 0, k]));
      const tinta = keys.includes('tinta'), cAnim = keys.includes('coret'), cDone = keys.includes('tercoret'); // coretan HANYA bila narasi menyebut mencoret
      const total = rows.reduce((a, r) => a + r[0].length, 0); let left = (cAnim || cDone) ? 1e9 : total * clamp(lt / Math.max(0.8, dur * 0.8)); let ci = 0; const nCoret = rows.filter(r => r[1]).length;
      rows.forEach(([tx, coret], i) => {
        const y = -376 + i * 88; const nch = Math.max(0, Math.min(tx.length, Math.floor(left))); left -= tx.length;
        x.fillStyle = '#1f3a93'; x.font = 'italic 600 26px Nunito';
        if (tinta && i === rows.length - 1) { for (let c = 0; c < nch; c++) { x.globalAlpha = Math.max(0.05, 1 - c / Math.max(1, nch) * 1.1); x.fillText(tx[c], -230 + x.measureText(tx.slice(0, c)).width, y); } x.globalAlpha = 1; }
        else x.fillText(tx.slice(0, nch), -230, y);
        const ck = coret ? (cDone ? 1 : cAnim ? clamp((lt - 0.3 - (ci++) * dur * 0.8 / Math.max(1, nCoret)) / 0.35) : 0) : 0;
        if (ck > 0 && nch >= tx.length) { const w = x.measureText(tx).width * ck; x.strokeStyle = '#1f3a93'; x.lineWidth = 4; x.beginPath(); x.moveTo(-235, y - 10); x.lineTo(-235 + w + 10, y - 8); x.stroke(); if (ck > 0.5) { x.beginPath(); x.moveTo(-235, y - 2); x.lineTo(-235 + w + 10, y - 16); x.stroke(); } }
      });
      if (keys.includes('tinta')) { x.strokeStyle = 'rgba(31,58,147,0.12)'; x.lineWidth = 3; x.beginPath(); for (let i = 0; i < 6; i++) { x.moveTo(-100 + i * 30, 330); x.lineTo(-60 + i * 30, 300); } x.stroke(); }
    }
    done();
  } else if (jenis === 'coretan') { // pulpen digoreskan di kertas coretan: tidak keluar tinta
    const done = kertas(x, lt, -0.03, '#fbf8ef'); x.fillStyle = '#1f3a93'; x.font = 'italic 600 26px Nunito'; x.fillText('√(x−3)   x ≠ 4   2x+1 ≥ 0', -250, -300); x.fillText('(13 − x)/(x − 4)', -250, -240);
    x.strokeStyle = 'rgba(80,80,90,0.18)'; x.lineWidth = 2.5; const k = clamp(lt / Math.max(0.6, dur * 0.8)); x.beginPath();
    for (let i = 0; i < 40 * k; i++) { const a = i * 0.9; x.lineTo(-120 + i * 6, 40 + Math.sin(a) * 50); } x.stroke(); done();
    // pulpen
    const px = 240 + 0 * lt, py = 600 + Math.sin(lt * 9) * 50; x.save(); x.translate(px - 120 + clamp(lt / dur) * 230, py); x.rotate(-0.7); x.fillStyle = '#2d7dd2'; x.fillRect(-12, -260, 24, 260); x.fillStyle = '#ddd'; x.fillRect(-12, 0, 24, 40); x.fillStyle = '#555'; x.beginPath(); x.moveTo(-12, 40); x.lineTo(12, 40); x.lineTo(0, 70); x.fill(); x.restore();
  } else if (jenis === 'pensil') { // tempat pensil dibuka: tidak ada pulpen cadangan
    x.fillStyle = '#5b4a3a'; x.fillRect(0, 0, 720, 1280); const op = clamp(lt / 0.8);
    x.save(); x.translate(360, 560); x.fillStyle = '#2c3e50'; x.beginPath(); x.roundRect(-280, -120, 560, 260, 40); x.fill();
    x.fillStyle = '#1b2631'; x.beginPath(); x.roundRect(-255, -95, 510, 210, 30); x.fill();
    [['#f1c40f', -200, 40, 300, 22, 'pensil'], ['#ecf0f1', -60, -40, 150, 50, 'penghapus'], ['#bdc3c7', -230, -60, 380, 26, 'penggaris']].forEach(([c, xx, yy, w, h]) => { x.fillStyle = c; x.fillRect(xx, yy, w, h); });
    x.fillStyle = '#c0392b'; x.save(); x.translate(0, -120); x.scale(1, 1 - op * 0.9); x.beginPath(); x.roundRect(-280, -200, 560, 200, 40); x.fill(); x.restore(); x.restore();
  } else if (jenis === 'struk') { // struk restoran: daftar pesanan, total disorot; arg 'rata' = bagi rata berempat
    x.fillStyle = '#3a2618'; x.fillRect(0, 0, 720, 1280); const s2 = 1 + Math.min(1, lt / 6) * 0.03; x.save(); x.translate(360, 540); x.scale(s2, s2); x.rotate(-0.015);
    x.shadowColor = 'rgba(0,0,0,0.5)'; x.shadowBlur = 25; x.fillStyle = '#fbfaf4'; x.fillRect(-220, -440, 440, 880); x.shadowBlur = 0;
    x.fillStyle = '#222'; x.textAlign = 'center'; x.font = '800 26px Nunito'; x.fillText('RUMAH MAKAN SENJA', 0, -395); x.font = '500 17px Nunito'; x.fillText('Meja 7  •  Sabtu malam', 0, -368); x.fillText('- - - - - - - - - - - - - - - - - - - - - -', 0, -345);
    const R = [['Nasi Goreng', '27.000'], ['Es Teh Manis', '8.000'], ['Nasi Goreng', '27.000'], ['Air Mineral', '8.000'], ['Mie Goreng Spesial', '25.000'], ['Es Jeruk', '10.000'], ['Tenderloin Steak B.Pepper', '175.000'], ['Chicken Steak (bungkus)', '117.000']];
    x.font = '600 21px "Courier New", monospace'; R.forEach(([a, b], i) => { x.textAlign = 'left'; x.fillText(a, -195, -305 + i * 40); x.textAlign = 'right'; x.fillText(b, 195, -305 + i * 40); });
    let y = -305 + R.length * 40; x.textAlign = 'center'; x.fillText('- - - - - - - - - - - - - - - - - - - - - -', 0, y); y += 36;
    [['Subtotal', '397.000'], ['Layanan 10%', '39.700'], ['Pajak 10%', '43.670']].forEach(([a, b]) => { x.textAlign = 'left'; x.fillText(a, -195, y); x.textAlign = 'right'; x.fillText(b, 195, y); y += 38; });
    const hk = clamp((lt - 0.4) / 0.6); x.fillStyle = `rgba(255,224,77,${0.6 * hk})`; x.fillRect(-205, y - 10, 410 * hk, 50); x.fillStyle = '#111'; x.font = '900 28px "Courier New", monospace'; x.textAlign = 'left'; x.fillText('TOTAL', -195, y + 25); x.textAlign = 'right'; x.fillText('480.370', 195, y + 25);
    if (arg === 'rata') { const k = clamp((lt - 1.0) / 0.5); x.globalAlpha = k; x.fillStyle = '#c0392b'; x.font = 'italic 800 34px Nunito'; x.textAlign = 'center'; x.fillText('÷ 4 = 120.000 / orang ?', 0, y + 100); x.globalAlpha = 1; }
    x.restore();
  } else if (jenis === 'kas') { // buku kas konter: baris pengeluaran ditulis rapi
    const done = kertas(x, lt, -0.012, '#fbf7ea'); x.strokeStyle = '#c9b9a0'; x.lineWidth = 2; for (let i = 0; i < 18; i++) { x.beginPath(); x.moveTo(-320, -380 + i * 50); x.lineTo(320, -380 + i * 50); x.stroke(); }
    for (const xx of [-220, 120]) { x.beginPath(); x.moveTo(xx, -440); x.lineTo(xx, 500); x.stroke(); }
    x.fillStyle = '#333'; x.font = '800 26px Nunito'; x.textAlign = 'center'; x.fillText('BUKU KAS — ALDO CELL', 0, -455); x.textAlign = 'left'; x.font = '700 20px Nunito'; x.fillText('Tgl', -300, -395); x.fillText('Keterangan', -200, -395); x.fillText('Jumlah', 140, -395);
    const L = [['8/12', 'Paket data 10 GB (Stefan)', '+ 65.000'], ['8/12', 'Token listrik 50 rb (Stefan)', '+ 52.500'], ['8/12', 'Pulsa 50 rb (Gelly)', '+ 52.000'], ['8/12', 'Salah kirim paket 10 GB', '− 60.000'], ['8/12', 'Kirim ulang ke nomor Stefan', '(dicek ulang ✓)']];
    const total = L.length, k = clamp(lt / Math.max(0.8, dur * 0.85)) * total;
    L.forEach(([a, b, cc], i) => { const y = -345 + i * 50; const f = Math.max(0, Math.min(1, k - i)); if (f <= 0) return; const red = cc.startsWith('−'); x.fillStyle = red ? '#c0392b' : '#1f3a93'; x.font = 'italic 600 22px Nunito';
      const sl = (t) => t.slice(0, Math.max(0, Math.round(t.length * Math.min(1, i < 3 ? 1 : f)))); x.fillText(i < 3 ? a : sl(a), -300, y); x.fillText(i < 3 ? b : sl(b), -200, y); x.fillText(i < 3 ? cc : sl(cc), 140, y); });
    done();
  } else if (jenis === 'jam') { // jam dinding
    const [hh, mm] = (arg || '08.25').split('.').map(Number); x.fillStyle = '#efe4c8'; x.fillRect(0, 0, 720, 1280);
    x.save(); x.translate(360, 540); x.scale(1 + lt * 0.01, 1 + lt * 0.01); x.fillStyle = '#fff'; x.strokeStyle = '#333'; x.lineWidth = 14; x.beginPath(); x.arc(0, 0, 260, 0, Math.PI * 2); x.fill(); x.stroke();
    x.fillStyle = '#222'; x.font = '800 40px Nunito'; x.textAlign = 'center'; x.textBaseline = 'middle'; for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI * 2; x.fillText(i, Math.sin(a) * 205, -Math.cos(a) * 205); }
    const mA = (mm + lt / 60) / 60 * Math.PI * 2, hA = ((hh % 12) + mm / 60) / 12 * Math.PI * 2, sA = ((lt * 6) % 60) / 60 * Math.PI * 2;
    x.lineCap = 'round'; x.lineWidth = 14; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.sin(hA) * 130, -Math.cos(hA) * 130); x.stroke(); x.lineWidth = 9; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.sin(mA) * 195, -Math.cos(mA) * 195); x.stroke();
    x.strokeStyle = '#c0392b'; x.lineWidth = 4; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.sin(sA) * 215, -Math.cos(sA) * 215); x.stroke(); x.fillStyle = '#333'; x.beginPath(); x.arc(0, 0, 14, 0, Math.PI * 2); x.fill(); x.restore();
  }
  x.restore();
}
