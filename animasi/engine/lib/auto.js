// Penyusun shot otomatis: lokasi + slot tokoh + sudut kamera yang dihitung (bebas tabrakan kepala).
// Dipakai oleh episode hasil tools/naskah_ke_episode.py. Lihat engine/README.md bagian "Jalur hemat".
import * as THREE from 'three';
import { CAST, santai, TOKOH } from './cast.js';
import { SETS, esGelas, celengan, camilan, box, chair, ukulele, roti, botol, pulpen, phone, piala, kalengCat, helm, glass, gitar, mikrofon, pasangGitar, gitarListrik, stik, ampli, syal } from './sets.js';
import { hud as HUD } from './core.js';
import { POSES, combine, addPose, idle, mixPose, walkPose, langkahPose, GAYA } from './char.js';
import { gesturBicara, gesturDengar, denyut, tambah, E as EZ } from './luwes.js';
import { ease, lerp, GRADES as GRADES_REF } from './core.js';
import { drawChat, drawLock, drawBanner, avatar, statusBar } from './phoneui.js';
import { phoneInsert } from './shots.js';
import { drawIG } from './igui.js';
import { drawSisip } from './sisip.js';

// ---------- lokasi: slot tokoh [x, z, rotY, duduk?], batas kamera, grade bawaan
const MOTOR_SLOT = { motor1Depan: { motor: 'motor1', lx: 0.05, ly: 0.5, pose: 'naik' }, motor1Belakang: { motor: 'motor1', lx: -0.5, ly: 0.55, pose: 'bonceng' },
  motor2Depan: { motor: 'motor2', lx: 0.05, ly: 0.5, pose: 'naik' }, motor2Belakang: { motor: 'motor2', lx: -0.5, ly: 0.55, pose: 'bonceng' } };
export const LOKASI = {
  rumah: { set: 'rumah', grade: 'malam', bounds: [-5.6, 5.6, -5.1, 5.1],
    slot: { meja: [0, 1.0, Math.PI, true], dudukKiri: [0, 1.0, Math.PI, true], kiriMeja: [-1.25, 0, Math.PI / 2, true], kananMeja: [1.25, 0, -Math.PI / 2, true], seberang: [0, -1.0, 0, true], dapur: [2.0, -4.1, Math.PI * 0.1, false], dekatMeja: [1.6, 0.2, -Math.PI / 2, false] } },
  kelas: { set: 'kelas', grade: 'pagi', bounds: [-6.1, 6.1, -5.6, 5.6], center: [0, -4.4], seats: [[-0.47, -1.45], [0.47, -1.45], [-0.47, 0.85], [0.47, 0.85], [2.73, -1.45], [3.67, -1.45], [-3.67, -1.45], [-2.73, -1.45], [2.73, 0.85], [3.67, 0.85], [-3.67, 0.85], [-2.73, 0.85], [-0.47, 3.15], [0.47, 3.15], [2.73, 3.15], [3.67, 3.15], [-3.67, 3.15], [-2.73, 3.15]],
    slot: { dudukKiri: [-0.47, -1.45, Math.PI, true], dudukKanan: [0.47, -1.45, Math.PI, true], depanMeja: [-0.2, -3.4, 0, false], depanMejaKiri: [-0.47, -2.75, 0, false], depanSamping: [-1.7, -2.5, 0.85, false], tengahKiri: [-0.47, 0.85, Math.PI, true], tengahKanan: [0.47, 0.85, Math.PI, true], depanKiri: [-0.47, -1.45, Math.PI, true], belakangA: [0, 4.75, Math.PI - 0.15, false], belakangG: [-0.95, 4.4, Math.PI / 2 + 0.25, false], belakangS: [0.95, 4.4, -Math.PI / 2 - 0.25, false], berdiriKanan: [0.5, -0.85, Math.PI - 0.35, false], ambang1: [5.2, -4.3, -Math.PI / 2 - 0.5, false], ambang2: [5.4, -3.3, -Math.PI / 2 - 0.3, false], guruDepan: [1.7, -4.3, -0.35, false], kursiKiriLuar: [-2.73, -1.45, Math.PI, true], kursiKananLuar: [2.73, -1.45, Math.PI, true], depanA: [-1.6, -3.8, 0, false], depanB: [-0.1, -3.8, 0, false], depanC: [1.4, -3.8, 0, false], sampingGelly: [1.6, -1.95, -1.35, false], sampingAldo: [-1.65, -2.15, 1.25, false], kursiStefan: [0.45, -3.0, Math.PI / 2, false], fotoPonsel: [-0.1, -2.3, Math.PI, false], fotografer: [-0.1, -2.5, Math.PI, false], fotoA: [-1.1, -3.8, 0.12, false], fotoB: [-0.1, -3.8, 0.12, false], fotoC: [0.9, -3.8, 0.12, false], tibaKanan: [0.88, -4.0, 0, false], salamH: [-1.1, -3.7, 0.5, false], salamA1: [-0.1, -3.8, -0.5, false], salamA2: [-0.1, -3.7, 0.5, false], salamJ: [0.9, -3.8, -0.5, false], guruSamping: [2.75, -4.5, -0.55, false], lorong: [1.6, -1.45, -Math.PI / 2, false] } },
  kamar: { set: 'kamar', grade: 'malam', bounds: [-4.1, 4.1, -3.6, 3.6], slot: { mejaBelajar: [-1.5, -2.45, Math.PI, true], kasur: [2.4, -0.2, Math.PI, false], pinggirKasur: [1.5, -1.3, -Math.PI / 2, true, 0.12] } },
  jalanAspal: { set: 'jalan', setOpts: { speed: 9, motors: [[0, 1.2, '#c0392b', 'motor1'], [0, -1.2, '#2980b9', 'motor2']] }, grade: 'pagi', bounds: [-30, 30, -20, 20], slot: MOTOR_SLOT },
  jalanTanah: { set: 'jalan', setOpts: { speed: 5, tanah: true, kelapa: true, motors: [[0, 1.2, '#c0392b', 'motor1'], [0, -1.2, '#2980b9', 'motor2']] }, grade: 'pagi', bounds: [-30, 30, -20, 20], slot: MOTOR_SLOT },
  jalanBerhenti: { set: 'jalan', setOpts: { speed: 0, tanah: true, kelapa: true, motors: [[0, 1.2, '#c0392b', 'motor1'], [0, -1.2, '#2980b9', 'motor2']] }, grade: 'pagi', bounds: [-30, 30, -20, 20], kempis: true,
    slot: { ...MOTOR_SLOT, jongkokBan: [-0.75, 2.05, Math.PI, false], dekat1: [1.4, 2.4, -Math.PI * 0.8, false], dekat2: [-1.8, 2.6, Math.PI * 0.8, false], dekat3: [0.4, 3.2, Math.PI, false] } },
  jalanMendung: { set: 'jalan', setOpts: { speed: 0, tanah: true, kelapa: true, hujan: true, motors: [[0, 1.2, '#c0392b', 'motor1'], [0, -1.2, '#2980b9', 'motor2']] }, grade: 'hujan', bounds: [-30, 30, -20, 20], kempis: true,
    slot: { dekat1: [1.4, 2.4, -Math.PI * 0.8, false], dekat2: [-1.8, 2.6, Math.PI * 0.8, false], dekat3: [0.4, 3.2, Math.PI, false], dekat4: [-0.6, 3.0, Math.PI, false] } },
  gubuk: { set: 'jalan', setOpts: { speed: 0, tanah: true, kelapa: true, hujan: true, gubuk: true, motorTua: true, motors: [[4.5, 2.6, '#c0392b', 'motor1'], [6.5, 2.6, '#2980b9', 'motor2']] }, grade: 'hujan', bounds: [-12, 14, -0.8, 12], center: [0, -3.0], kempis: true,
    slot: { motorDatang: { motor: 'motorTua', lx: 0.05, ly: 0.5, pose: 'naik' }, dekatMotor: [1.6, 0.4, -Math.PI / 2, false], jongkokBan: [3.75, 3.35, Math.PI, false] } },
  bengkel: { set: 'bengkel', grade: 'hangat', bounds: [-12, 12, -3.2, 14], center: [0, -1.25], slot: { pemilik: [2.6, -1.2, -Math.PI * 0.3, false] } },
  bengkel5: { set: 'bengkel', setOpts: { motor5: true, pagi: true }, grade: 'pagi', bounds: [-14, 14, -3.2, 16], center: [0, 0.2], slot: {} },
  jalanBukit: { set: 'jalan', setOpts: { speed: 9, bukit: true, motors: [[3, 1.4, '#c0392b', 'motor1'], [0.6, -0.2, '#2980b9', 'motor2'], [-1.8, 1.4, '#27ae60', 'motor3'], [-4.2, -0.2, '#f39c12', 'motor4'], [-6.6, 1.4, '#4a5a3a', 'motor5']] }, grade: 'pagi', bounds: [-40, 40, -20, 25],
    slot: Object.fromEntries([1, 2, 3, 4, 5].map(i => ['motor' + i + 'Depan', { motor: 'motor' + i, lx: 0.05, ly: 0.5, pose: 'naik' }])) },
  bazar: { set: 'bazar', setOpts: { antre: 12, antreDi: 12 }, grade: 'panas', bounds: [-14, 14, -8, 14], center: [-2.6, -2.15],
    slot: { stan12a: [2.0, -2.15, 0, false], stan12b: [3.2, -2.15, 0, false], depan11a: [-3.4, 1.0, Math.PI * 0.85, false], depan11b: [-2.0, 1.1, -Math.PI * 0.85, false], pemusik: [-5.0, 0.4, Math.PI / 2, true], lari: [-1.0, 1.4, -Math.PI / 2, false] } },
  bazarSepi: { set: 'bazar', setOpts: { antre: 0 }, grade: 'panas', bounds: [-14, 14, -8, 14], center: [-2.6, -2.15],
    slot: { pemusik: [-5.0, 0.4, Math.PI / 2, true], depan11a: [-3.4, 1.0, Math.PI * 0.85, false], depan11b: [-2.0, 1.1, -Math.PI * 0.85, false], lari: [-1.0, 1.4, -Math.PI / 2, false] } },
  bazarGabung: { set: 'bazar', setOpts: { antre: 14, antreDi: 0, gabung: true }, grade: 'pagi', bounds: [-14, 14, -8, 14], center: [0, -2.15],
    slot: { pemusik: [-5.0, 0.4, Math.PI / 2, true], pemusik2: [-5.0, 1.6, Math.PI / 2, true], penyanyi: [-3.8, 1.0, Math.PI / 2, false], perekam1: [-6.4, 2.6, -Math.PI * 0.75, false], perekam2: [-5.6, 2.9, -Math.PI * 0.85, false], depan11a: [-1.0, 1.0, Math.PI * 0.9, false], depan11b: [0.6, 1.0, -Math.PI * 0.9, false] } },
  bazarMotor: { set: 'bazar', setOpts: { antre: 0, gabung: true, motorEs: true }, grade: 'pagi', bounds: [-14, 14, -8, 14], center: [0, -2.15],
    slot: { tiba1: [-6.6, 2.4, Math.PI * 0.8, false], tiba2: [-5.4, 2.5, -Math.PI * 0.9, false], tulis1: [-0.9, 1.0, 0.2, false], tulis2: [0.3, 1.0, -0.2, false] } },
  bazarPanggung: { set: 'bazar', setOpts: { antre: 0, gabung: true, panggung: true }, grade: 'pagi', bounds: [-14, 14, -5, 14], center: [0, -2.8],
    slot: { panggung: [0, -6.4, 0, false, 0.8] } },
  parkiran12: { set: 'parkiran12', grade: 'pagi', bounds: [-12, 12, -3.4, 12], center: [-3.0, 2.6],
    slot: { angkat1: [1.4, 0.4, Math.PI / 2, false], angkat2: [2.4, 0.9, -Math.PI / 2, false], spanduk1: [-2.0, -1.55, 0, false], spanduk2: [1.4, -1.55, 0, false], pintu: [-1.5, -3.1, 0.3, false] } },
  kantin: { set: 'belakangKantin', grade: 'pagi', bounds: [-9, 9, -2.4, 12],
    slot: { kiri: [-0.9, -0.6, Math.PI / 2, false], kanan: [0.9, -0.6, -Math.PI / 2, false], dudukKiri: [-0.55, -2.05, 0, true], dudukKanan: [0.55, -2.05, 0, true] } },
  toko: { set: 'toko', grade: 'sore', bounds: [-5.1, 5.1, -4.6, 4.6], slot: { dudukKiri: [0, -1.3, 0, true], dudukKanan: [1.0, -1.3, 0, true] } },
  kafe: { set: 'kafe', grade: 'hangat', bounds: [-5.6, 5.6, -5.1, 5.1], slot: { dudukKiri: [-1.15, 0, Math.PI / 2, true], dudukKanan: [1.15, 0, -Math.PI / 2, true], depanMeja: [0, -1.15, 0, true], belakang: [0, 1.15, Math.PI, true] } },
  gerbang: { set: 'gerbang', grade: 'pagi', bounds: [-6.5, 6.5, 1.6, 12], blocks: [[7.0, 9.0, 1.0, 3.0], [-9.0, -7.0, 2.0, 4.0], [-3.3, -1.9, -0.7, 0.7], [1.9, 3.3, -0.7, 0.7], [-9.5, -3.0, -0.4, 0.4], [3.0, 9.5, -0.4, 0.4]],
    slot: { kiri: [-0.75, 1.0, Math.PI / 2, false], kanan: [0.75, 1.0, -Math.PI / 2, false], belakang1: [2.3, 2.0, -Math.PI * 0.3, false], belakang2: [1.5, 2.9, -Math.PI * 0.2, false], intip: [-3.2, 1.0, Math.PI * 0.7, false] } },
  gerbangSore: { set: 'gerbang', setOpts: { sore: true }, grade: 'sore', bounds: [-6.5, 6.5, 1.6, 12], blocks: [[7.0, 9.0, 1.0, 3.0], [-9.0, -7.0, 2.0, 4.0], [-3.3, -1.9, -0.7, 0.7], [1.9, 3.3, -0.7, 0.7], [-9.5, -3.0, -0.4, 0.4], [3.0, 9.5, -0.4, 0.4]],
    slot: { kiri: [-0.75, 1.0, Math.PI / 2, false], kanan: [0.75, 1.0, -Math.PI / 2, false], belakang1: [2.3, 2.0, -Math.PI * 0.3, false], belakang2: [1.5, 2.9, -Math.PI * 0.2, false], intip: [-3.2, 1.0, Math.PI * 0.7, false] } },
  ruangGuru: { set: 'ruangGuru', grade: 'pagi', bounds: [-5.6, 5.6, -5.1, 5.1],
    slot: { pintuKetuk: [4.9, 1.7, -Math.PI / 2 - 0.45, false], dekatPintu1: [5.0, 2.8, -Math.PI / 2 - 0.3, false], dekatPintu2: [5.3, 0.6, -Math.PI / 2 - 0.6, false], dekatPintu3: [4.4, 3.1, -Math.PI / 2 - 0.4, false], guru: [0, -2.6, 0, true], siswa1: [-1.3, -0.1, Math.PI, false], siswa2: [0, -0.05, Math.PI, false], siswa3: [1.3, -0.15, Math.PI, false], siswa4: [2.4, 0.1, Math.PI + 0.3, false] } },
  lobi: { set: 'lobi', grade: 'pagi', bounds: [-6.6, 6.6, -5.6, 5.6], center: [0, -2.6], slot: { kiri: [-0.9, -1.0, Math.PI / 2, false], kanan: [0.9, -1.0, -Math.PI / 2, false] } },
  lobiPiala: { set: 'lobi', setOpts: { adaPiala: true }, grade: 'kenangan', bounds: [-6.6, 6.6, -5.6, 5.6], center: [0, -2.6], slot: {} },
  gudang: { set: 'gudang', grade: 'hangat', bounds: [-4.6, 4.6, -4.1, 4.1], center: [0, -1.6], slot: { kiri: [-0.9, 0.6, Math.PI / 2, false], kanan: [0.9, 0.6, -Math.PI / 2, false] } },
  gudangKejutan: { set: 'gudang', setOpts: { spanduk: true }, grade: 'hangat', bounds: [-4.6, 4.6, -4.1, 4.1], center: [0, -2.0], slot: {} },
  lapangan: { set: 'lapangan', setOpts: { spanduk: true }, grade: 'pagi', bounds: [-12, 12, -6, 12], center: [0, -1.5], kerumunan: true, slot: { kiri: [-0.9, 1.2, Math.PI / 2, false], kanan: [0.9, 1.2, -Math.PI / 2, false] } },
  koridor: { set: 'sekolahTangga', grade: 'pagi', bounds: [-7.6, 7.6, -5.6, 5.6],
    slot: { kiri: [-0.2, 1.6, Math.PI / 2, false], kanan: [1.6, 1.6, -Math.PI / 2, false], belakang1: [0.2, 0.1, 0.15, false], belakang2: [1.3, 0.0, -0.15, false] } },
  // seri Satu Tangkapan Layar: lorong kelas 10 (pengeras suara di dinding kanan), tangga belakang, ruang BK
  lorong10: { set: 'sekolahTangga', setOpts: { signText: 'X IPA 1' }, grade: 'pagi', bounds: [-7.6, 7.6, -5.6, 5.6],
    slot: { kiri: [-0.15, 1.5, 1.15, false], kanan: [1.45, 1.5, -1.15, false], samping: [2.5, 1.15, -1.0, false], dinding: [1.0, -5.2, 0.15, false] }, lebarCam: { pos: [1.1, 2.4, 6.8], look: [1.1, 1.5, 1.2], fov: 46 } },
  tangga: { set: 'sekolahTangga', setOpts: { signText: 'X IPA 1', buku: true }, grade: 'sore', bounds: [-7.6, 7.6, -5.6, 5.6], lebarCam: { pos: [-1.6, 2.6, 2.6], look: [-4.6, 1.1, -2.6], fov: 46 },
    slot: { bawah: [-4.0, -1.45, 0, true, 0, 'pelukLutut'], tengah: [-5.0, -3.5, 0, false, 1.5], atasDua: [-5.05, -2.5, 0, true, 0.6, 'dudukTangga'], lorong: [-3.0, -0.2, -Math.PI / 2, false] } },
  restoran: { set: 'restoran', grade: 'hangat', bounds: [-5.6, 5.6, -4.6, 4.6], lebarCam: { pos: [2.3, 3.9, -3.0], look: [-0.9, 0.9, -3.0], fov: 52 },
    slot: { dudukKiri: [-1.25, -2.25, Math.PI, true], dudukKanan: [0.05, -2.25, Math.PI, true], seberangKiri: [-1.25, -3.75, 0, true], seberangKanan: [0.05, -3.75, 0, true], pelayan: [0.95, -1.75, -2.5, false] } },
  restoranMakan: { set: 'restoran', setOpts: { makanan: true }, grade: 'hangat', bounds: [-5.6, 5.6, -4.6, 4.6], lebarCam: { pos: [2.3, 3.9, -3.0], look: [-0.9, 0.9, -3.0], fov: 52 },
    slot: { dudukKiri: [-1.25, -2.25, Math.PI, true], dudukKanan: [0.05, -2.25, Math.PI, true], seberangKiri: [-1.25, -3.75, 0, true], seberangKanan: [0.05, -3.75, 0, true], pelayan: [0.95, -1.75, -2.5, false] } },
  restoranStruk: { set: 'restoran', setOpts: { kosong: true, struk: true }, grade: 'hangat', bounds: [-5.6, 5.6, -4.6, 4.6], lebarCam: { pos: [2.3, 3.9, -3.0], look: [-0.9, 0.9, -3.0], fov: 52 },
    slot: { dudukKiri: [-1.25, -2.25, Math.PI, true], dudukKanan: [0.05, -2.25, Math.PI, true], seberangKiri: [-1.25, -3.75, 0, true], seberangKanan: [0.05, -3.75, 0, true], pelayan: [0.95, -1.75, -2.5, false] } },
  konter: { set: 'konter', grade: 'sore', bounds: [-8, 8, -3.0, 12], lebarCam: { pos: [2.6, 2.1, 2.6], look: [-0.3, 1.1, -1.3], fov: 50 }, masukCam: { pos: [-1.6, 2.0, 0.9], look: [1.6, 1.3, 4.0], fov: 54 },
    slot: { dudukKiri: [-0.2, -1.95, 0, true], bangku: [0.25, 0.05, Math.PI, true], depanEtalase: [-0.85, -0.35, Math.PI, false], berdiriStefan: [0.25, 0.0, Math.PI, false] } },
  konterHp: { set: 'konter', setOpts: { hpEtalase: true }, grade: 'sore', bounds: [-8, 8, -3.0, 12], lebarCam: { pos: [2.6, 2.1, 2.6], look: [-0.3, 1.1, -1.3], fov: 50 },
    slot: { dudukKiri: [-0.2, -1.95, 0, true], bangku: [0.25, 0.05, Math.PI, true], berdiriStefan: [0.25, 0.0, Math.PI, false] } },
  taman: { set: 'taman', grade: 'sore', bounds: [-12, 12, -8, 10], lebarCam: { pos: [3.2, 2.2, 4.4], look: [-0.2, 1.3, -1.2], fov: 54 },
    slot: { bangkuBatu: [0, 1.25, Math.PI, true, 0.0], fotoBerdiri: [0.1, 1.9, Math.PI, false], fotoJongkok: [0.9, 1.4, Math.PI - 0.35, false], nava: [-1.0, -2.0, 0.15, false], febri: [0.05, -2.25, 0, false], gabriel: [1.1, -2.0, -0.15, false],
      febriJembatan: [-3.6, -1.6, 0.6, false], gabrielLampu: [1.2, -2.8, -0.2, false] } },
  terasToko: { set: 'terasToko', grade: 'senja', bounds: [-8, 8, -2.4, 10], lebarCam: { pos: [1.9, 2.0, 3.0], look: [0.2, 1.1, -0.8], fov: 56 },
    slot: { bangkuToko: [-0.8, -1.6, 0, true], kursiPintu: [2.2, -1.6, 0, true], nava: [0.5, 1.1, Math.PI - 0.2, false], gabriel: [1.6, 1.3, Math.PI + 0.3, false] } },
  terasTokoMotor: { set: 'terasToko', setOpts: { motor: true }, grade: 'senja', bounds: [-8, 8, -2.4, 10], lebarCam: { pos: [3.6, 2.3, 5.6], look: [-0.2, 1.0, -0.6], fov: 56 },
    slot: { bangkuToko: [-0.8, -1.6, 0, true], kursiPintu: [2.2, -1.6, 0, true], nava: [0.6, 2.6, Math.PI - 0.4, false], gabriel: [2.2, 2.7, Math.PI + 0.3, false] } },
  kamarHarita: { set: 'kamar', setOpts: { sore: true }, grade: 'sore', bounds: [-4.1, 4.1, -3.6, 3.6], lebarCam: { pos: [1.6, 2.3, 1.6], look: [-1.3, 1.1, -2.6], fov: 56 }, masukCam: { pos: [-2.6, 2.2, -2.2], look: [1.8, 1.2, 0.0], fov: 66 }, masukDulu: true, slot: { dudukKiri: [-1.5, -2.45, Math.PI, true], depanMeja: [-0.25, -1.95, -Math.PI / 2 - 0.5, false] } },
  panggungSekolah: { set: 'panggungSekolah', grade: 'pagi', bounds: [-8, 8, -2.4, 24], lebarCam: { pos: [0, 3.2, 21.5], look: [0, 2.75, -0.5], fov: 42 }, tanpaTatap: true, // 4 baris bertingkat x 7 orang (lihat sets.panggungSekolah)
    slot: Object.fromEntries([0, 1, 2, 3].flatMap(r => [0, 1, 2, 3, 4, 5, 6].map(i => ['b' + (r + 1) + '_' + (i + 1), [(i - 3) * 1.1 + (r % 2 ? 0 : -0.55), 1.3 - r * 0.8, 0, false, r * 0.62]]))) },
  kamarKembali: { set: 'kamar', setOpts: { sore: true, rakMeja: true, kameraMeja: true, kursiTamu: true }, grade: 'sore', bounds: [-4.1, 4.1, -3.6, 3.6], lebarCam: { pos: [-3.6, 2.1, -1.0], look: [-1.6, 1.15, -3.1], fov: 54 }, slot: { dudukKiri: [-1.5, -2.45, Math.PI, true], tamu: [-0.72, -2.55, Math.PI + 0.85, true] } },
  kamarHaritaHadap: { set: 'kamar', setOpts: { sore: true, kursiBalik: true }, grade: 'sore', bounds: [-4.1, 4.1, -3.6, 3.6], lebarCam: { pos: [1.6, 2.3, 1.6], look: [-1.3, 1.1, -2.2], fov: 56 }, slot: { dudukKiri: [-1.5, -2.2, 0, true], depanMeja: [0.2, -1.0, -Math.PI / 2 - 0.3, false] } },
  kamarBuku: { set: 'kamar', setOpts: { buku: true, reda: true }, grade: 'sore', bounds: [-4.1, 4.1, -3.6, 3.6], slot: { pinggirKasur: [1.5, -1.3, -Math.PI / 2, true, 0.12], tengahKamar: [1.2, 0.2, Math.PI / 2 + 0.6, false], mejaBelajar: [-1.5, -2.45, Math.PI, true] } },
  kamarMalam: { set: 'kamar', setOpts: { reda: true }, grade: 'malam', bounds: [-4.1, 4.1, -3.6, 3.6], slot: { pinggirKasur: [1.5, -1.3, -Math.PI / 2, true, 0.12] } },
  minimarket: { set: 'minimarket', setOpts: { belanja: true }, grade: 'pagi', bounds: [-5.6, 5.6, -4.6, 4.6], lebarCam: { pos: [-0.6, 2.4, 3.6], look: [2.2, 1.2, -0.6], fov: 54 }, masukCam: { pos: [0.6, 2.0, 0.6], look: [4.6, 1.4, 3.0], fov: 56 },
    slot: { kasir: [2.35, 0.55, Math.PI, false], penjaga: [2.8, -1.25, 0, false], belakang: [1.5, 1.35, Math.PI * 0.85, false], rakCamilan: [-2.4, 0.75, Math.PI / 2 + 0.5, false] } },
  warungKopi: { set: 'warungKopi', setOpts: { airMineral: true, kantong: true }, grade: 'malam', bounds: [-6, 6, -4, 6], lebarCam: { pos: [0.6, 2.3, 0.9], look: [-1.6, 1.0, -2.4], fov: 52 },
    slot: { aldo: [-2.15, -1.65, Math.PI, true], gelly: [-1.05, -1.65, Math.PI, true], stefan: [-1.05, -3.15, 0, true] } },
  warungKopiAwal: { set: 'warungKopi', setOpts: { airMineral: false, kantong: false }, grade: 'malam', bounds: [-6, 6, -4, 6], lebarCam: { pos: [0.6, 2.3, 0.9], look: [-1.6, 1.0, -2.4], fov: 52 },
    slot: { aldo: [-2.15, -1.65, Math.PI, true], gelly: [-1.05, -1.65, Math.PI, true], stefan: [-1.05, -3.15, 0, true], kursiKosong: [-2.15, -3.15, 0, true] } },
  restoranUang: { set: 'restoran', setOpts: { kosong: true, uang: true }, grade: 'hangat', bounds: [-5.6, 5.6, -4.6, 4.6], lebarCam: { pos: [2.3, 3.9, -3.0], look: [-0.9, 0.9, -3.0], fov: 52 },
    slot: { dudukKiri: [-1.25, -2.25, Math.PI, true], dudukKanan: [0.05, -2.25, Math.PI, true], seberangKiri: [-1.25, -3.75, 0, true], seberangKanan: [0.05, -3.75, 0, true] } },
  restoranPulang: { set: 'restoran', setOpts: { kosong: true }, grade: 'hangat', bounds: [-5.6, 5.6, -4.6, 4.6], lebarCam: { pos: [-2.2, 2.6, 3.6], look: [3.0, 1.4, -0.4], fov: 54 },
    slot: { berdiri1: [1.0, -1.4, 1.2, false], berdiri2: [1.9, -1.9, 1.3, false], berdiri3: [1.4, -0.6, 1.3, false], berdiri4: [2.4, -1.0, 1.4, false], pelayan: [-0.6, -1.7, Math.PI, false] } },
  restoranKosong: { set: 'restoran', setOpts: { kosong: true }, grade: 'hangat', bounds: [-5.6, 5.6, -4.6, 4.6], lebarCam: { pos: [2.3, 3.9, -3.0], look: [-0.9, 0.9, -3.0], fov: 52 },
    slot: { dudukKiri: [-1.25, -2.25, Math.PI, true], dudukKanan: [0.05, -2.25, Math.PI, true], seberangKiri: [-1.25, -3.75, 0, true], seberangKanan: [0.05, -3.75, 0, true], pelayan: [0.95, -1.75, -2.5, false] } },
  warung: { set: 'warung', grade: 'hujan', bounds: [-9, 9, -0.6, 9], lebarCam: { pos: [0.6, 2.2, 6.6], look: [-0.2, 1.3, -1.0], fov: 52 },
    slot: { dudukKiri: [-1.15, -0.85, 0, true], dudukKanan: [-0.05, -0.85, -0.12, true], pintu: [2.6, -1.05, -0.35, false], dekatMotor: [2.6, 0.0, 0.5, false], dekatMotorS: [-4.2, 0.6, -Math.PI / 2, false],
      motorAldo: { motor: 'motorAldo', lx: 0.05, ly: 0.5, pose: 'naik' }, motorStefan: { motor: 'motorStefan', lx: 0.05, ly: 0.5, pose: 'naik' } } },
  warungK: { set: 'warung', setOpts: { kantong: true }, grade: 'hujan', bounds: [-9, 9, -0.6, 9], lebarCam: { pos: [0.6, 2.2, 6.6], look: [-0.2, 1.3, -1.0], fov: 52 },
    slot: { dudukKiri: [-1.15, -0.85, 0, true], dudukKanan: [-0.05, -0.85, -0.12, true] } },
  warungReda: { set: 'warung', setOpts: { reda: true, kantong: true }, grade: 'senja', bounds: [-9, 9, -0.6, 9], lebarCam: { pos: [0.6, 2.2, 6.6], look: [-0.2, 1.3, -1.0], fov: 52 },
    slot: { dekatMotor: [2.6, 0.0, 0.5, false], dekatMotorS2: [-4.1, 0.55, Math.PI / 2 + 0.45, false], dudukKiri: [-1.15, -0.85, 0, true], dudukKanan: [-0.05, -0.85, -0.12, true], berdiriKiri: [-1.15, -0.35, 0.15, false], berdiriKanan: [-0.05, -0.35, -0.15, false], dekatMotorS: [-4.2, 0.6, -Math.PI / 2, false],
      motorAldo: { motor: 'motorAldo', lx: 0.05, ly: 0.5, pose: 'naik' }, motorStefan: { motor: 'motorStefan', lx: 0.05, ly: 0.5, pose: 'naik' } } },
  balkon: { set: 'balkon', grade: 'senja', bounds: [-7, 7, -1.2, 2.4], lebarCam: { pos: [1.6, 1.9, 2.2], look: [-0.3, 1.6, -3], fov: 50 }, slot: { tepi: [0, -0.7, Math.PI, false] } },
  kamarHujan: { set: 'kamar', setOpts: { hujan: true }, grade: 'malam', bounds: [-4.1, 4.1, -3.6, 3.6], slot: { pinggirKasur: [1.5, -1.3, -Math.PI / 2, true, 0.12], kasur: [2.4, -0.2, Math.PI, false] } },
  kamarRedaBuka: { set: 'kamar', setOpts: { reda: true, hpMeja: true, terbuka: true }, grade: 'malam', bounds: [-4.1, 4.1, -3.6, 3.6], slot: { pinggirKasur: [1.5, -1.3, -Math.PI / 2, true, 0.12], diJendela: [-3.55, -0.95, -Math.PI / 2, false] } },
  kamarReda: { set: 'kamar', setOpts: { reda: true, hpMeja: true }, grade: 'malam', bounds: [-4.1, 4.1, -3.6, 3.6], slot: { pinggirKasur: [1.5, -1.3, -Math.PI / 2, true, 0.12], diJendela: [-3.55, -0.95, -Math.PI / 2, false] } },
  kamarNikita: { set: 'kamar', setOpts: { nikita: true }, grade: 'hangat', bounds: [-4.1, 4.1, -3.6, 3.6], slot: { kasur: [2.4, -0.2, Math.PI, false], pinggirKasur: [1.5, -1.3, -Math.PI / 2, true, 0.12] } },
  kamarNikitaTutup: { set: 'kamar', setOpts: { nikita: true, tirai: true, ukuleleSudut: true, tanpaHp: true }, grade: 'malam', bounds: [-4.1, 4.1, -3.6, 3.6], slot: { pinggirKasur: [1.5, -1.3, -Math.PI / 2, true, 0.12] } },
  kamarNikitaGelap: { set: 'kamar', setOpts: { nikita: true, gelap: true, tanpaHp: true }, grade: 'malam', bounds: [-4.1, 4.1, -3.6, 3.6], slot: { kasur: [2.4, -0.2, Math.PI, false], pinggirKasur: [1.5, -1.3, -Math.PI / 2, true, 0.12] } },
  kamarNikitaBangun: { set: 'kamar', setOpts: { nikita: true, kucingBangun: true }, grade: 'hangat', bounds: [-4.1, 4.1, -3.6, 3.6], slot: { pinggirKasur: [1.5, -1.3, -Math.PI / 2, true, 0.12] } },
  terasLab: { set: 'terasLab', grade: 'pagi', bounds: [-8, 8, -1.3, 12], center: [0, 0.9], lebarCam: { pos: [0.2, 2.2, 5.4], look: [0.2, 1.1, -0.6], fov: 52 },
    slot: { bangku1: [-2.15, -0.6, 0.12, true], bangku2: [-1.08, -0.6, 0.05, true], bangku3: [0, -0.6, 0.35, true], bangku4: [1.08, -0.6, -0.35, true], bangku5: [2.25, -0.6, -0.15, true],
      lewat1: [-3.6, 2.6, Math.PI / 2 + 0.6, false], lewat2: [-4.4, 3.0, Math.PI / 2 + 0.6, false] } },
  lorong11: { set: 'sekolahTangga', setOpts: { signText: 'XI IPA 1' }, grade: 'pagi', bounds: [-7.6, 7.6, -5.6, 5.6], lebarCam: { pos: [1.1, 2.4, 6.8], look: [1.1, 1.5, 1.2], fov: 46 },
    slot: { kiri: [-0.15, 1.5, 1.15, false], kanan: [1.45, 1.5, -1.15, false], samping: [2.5, 1.15, -1.0, false] } },
  ruangBK: { set: 'ruangGuru', setOpts: { bk: true }, grade: 'pagi', bounds: [-5.6, 5.6, -5.1, 5.1], lebarCam: { pos: [3.2, 2.9, 2.6], look: [0, 1.2, -1.3], fov: 50 },
    slot: { guru: [0, -2.6, 0, true], siswaDuduk: [0, 0.1, Math.PI, true] } },
  studio: { set: 'studio', grade: 'hangat', bounds: [-4.6, 4.6, -4.6, 4.6], center: [0, -1.0],
    lebarCam: { pos: [0.6, 2.7, 4.5], look: [-0.2, 1.3, -1.6], fov: 64 }, masukCam: { pos: [-1.2, 2.3, 4.3], look: [3.2, 1.5, 0.6], fov: 54 },
    slot: { vokal: [0, -0.35, 0, false], gitaris: [-1.7, -1.2, 0.3, false], bassis: [1.3, -1.4, -0.25, false], keyboardis: [2.85, -2.78, -0.25, false], drummer: [0, -3.75, 0, true],
      sudut: [-3.3, 2.0, 2.31, false], depanSudut: [-2.2, 1.0, -0.8, false], dekatSudut: [-1.9, 2.4, -1.9, false], ambang1: [4.2, 2.0, -Math.PI / 2, false], ambang2: [4.35, 3.05, -Math.PI / 2, false] } },
  panggung: { set: 'panggung', grade: 'panggung', bounds: [-12, 12, -8.8, 14], center: [0, -4.6],
    lebarCam: { pos: [0.8, 3.8, 3.6], look: [0, 2.2, -5.0], fov: 50 },
    slot: { vokal: [0, -4.25, 0, false, 1.0], gitaris: [-2.6, -5.0, 0.25, false, 1.0], bassis: [2.0, -5.2, -0.2, false, 1.0], keyboardis: [3.58, -6.17, -0.3, false, 1.0], drummer: [0, -7.85, 0, true, 1.0],
      sisiPanggung: [-6.2, -4.0, Math.PI / 2, false, 1.0], ...Object.fromEntries([...Array(16)].map((_, i) => ['d' + (i + 1), [-3.3 + (i % 6) * 1.3 + (Math.floor(i / 6) % 2 ? 0.6 : 0), 0.9 + Math.floor(i / 6) * 1.0, Math.PI, false]])),
      ...Object.fromEntries([...Array(5)].map((_, i) => ['bibir' + (i + 1), [-2.4 + i * 1.2, -2.85, 0, true, 0.5]])), atasJongkok: [-1.6, -3.9, 0.4, false, 1.0], depanBibir: [3.4, -1.0, -2.1, false] } },
};
LOKASI.panggungSore = { ...LOKASI.panggung, setOpts: { sore: true, penonton: false }, grade: 'sore' };
LOKASI.teras = { set: 'teras', grade: 'malam', bounds: [-4.4, 4.4, -0.7, 4.2], center: [0.6, 0.6], lebarCam: { pos: [0.4, 2.0, 5.0], look: [0.6, 1.3, -0.4], fov: 50 },
  slot: { tamu: [1.0, 0.55, -1.75, false], ambang: [-0.55, 0.15, 1.4, false], bangku1: [1.0, 0.2, 0, true], bangku2: [1.9, 0.2, 0, true] } };
LOKASI.panggungSorot = { ...LOKASI.panggung, setOpts: { sorot: true }, grade: 'sorot' };
LOKASI.luarAula = { set: 'aulaLuar', grade: 'pagi', bounds: [-12, 12, -4.6, 12], center: [0, 0.6], kerumunanAula: true, // halaman depan aula: murid menunggu pengumuman (TINGGAL | SATU NAMA)
  slot: { kiri: [-0.85, 0.6, Math.PI / 2 - 0.35, false], kanan: [0.85, 0.6, -Math.PI / 2 + 0.35, false], tengah: [0.6, 0.6, 0.35, false], sampingTengah: [1.95, 0.1, -1.1, false] },
  lebarCam: { pos: [0, 2.8, 7.4], look: [0, 2.1, -3.5], fov: 62 },
  kam: { dua: H => { const xs = Object.values(H).map(h => h.x), cx = (Math.min(...xs) + Math.max(...xs)) / 2; return { pos: [cx, 2.45, 5.6], look: [cx, 1.6, 0.0], fov: 58 }; }, lebar: { pos: [0, 2.8, 7.4], look: [0, 2.1, -3.5], fov: 62 },
    'cu:gelly': { pos: [-1.1, 2.35, 3.7], look: [0.85, 1.85, 0.6], fov: 48 }, 'mcu:gelly': { pos: [-1.5, 2.45, 4.5], look: [0.85, 1.55, 0.6], fov: 56 },
    'cu:aldo': { pos: [1.1, 2.35, 3.7], look: [-0.85, 1.85, 0.6], fov: 48 }, 'mcu:aldo': { pos: [1.5, 2.45, 4.5], look: [-0.85, 1.55, 0.6], fov: 56 } } };
LOKASI.aulaDalam = { set: 'aulaRapor', grade: 'pagi', bounds: [-8, 8, -6.5, 10], center: [0, -2.3], tanpaTatap: true, // dalam aula: guru di mimbar, orang tua/wali duduk menghadap -z
  ortuDuduk: [0.6, 1.9, 3.2, 4.5].flatMap(z => [-4.1, -3.0, -1.9, 1.9, 3.0, 4.1].map(x => [x, z])),
  slot: { mimbar: [-2.4, -4.15, 0.15, false], kursiIbu: [1.9, 0.6, Math.PI, true], depan1: [-1.5, -2.3, 0.12, false], depan2: [-0.45, -2.3, 0.05, false], depan3: [0.6, -2.3, -0.05, false], depan4: [1.65, -2.3, -0.12, false], depan5: [2.75, -2.3, -0.15, false], depan6: [3.8, -2.3, -0.2, false],
    sertS1: [-1.5, -2.0, 0.08, false], sertS2: [0.4, -2.0, 0, false], sertS3: [2.3, -2.0, -0.08, false], walS1: [-0.65, -2.85, 0, false], walS2: [1.25, -2.85, 0, false], walS3: [3.15, -2.85, -0.1, false],
    guruSert: [4.17, -2.5, -0.55, false], fotoAula: [-2.4, -0.1, Math.PI - 0.45, false], mejaGuru: [2.6, -2.85, Math.PI, false] },
  lebarCam: { pos: [3.0, 3.8, 8.2], look: [-0.3, 1.5, -3.6], fov: 56 },
  kam: { lebar: { pos: [3.0, 3.8, 8.2], look: [-0.3, 1.5, -3.6], fov: 56 }, 
    'cu:guru': { pos: [-3.7, 2.5, -1.9], look: [-2.4, 1.8, -4.15], fov: 54 }, 'mcu:guru': { pos: [-4.0, 2.6, -1.1], look: [-2.4, 1.55, -4.15], fov: 54 },
    masukJ: { pos: [-2.5, 3.3, 0.0], look: [4.6, 1.3, -1.9], fov: 70 },
    aldoIbu: { pos: [3.0, 2.5, -0.2], look: [0.8, 1.7, -2.45], fov: 56 }, serah: { pos: [5.6, 2.6, -0.6], look: [3.2, 1.5, -2.3], fov: 62 }, fotoPOV: { pos: [0.2, 4.6, 3.6], look: [0.3, 1.4, -2.4], fov: 76 },
    'cu:agus': { pos: [2.0, 2.3, -5.6], look: [2.6, 1.8, -2.85], fov: 48 }, 'mcu:agus': { pos: [1.6, 2.5, -6.2], look: [2.6, 1.5, -2.85], fov: 56 }, // Jillian & bapaknya masuk dari pintu samping kanan
    'cu:ibu': { pos: [1.2, 2.1, -2.3], look: [1.9, 1.45, 0.6], fov: 56 }, 'mcu:ibu': { pos: [0.95, 2.25, -2.9], look: [1.9, 1.25, 0.6], fov: 56 } } };
LOKASI.aulaKosong = { ...LOKASI.aulaDalam, ortuDuduk: null, grade: 'sore' }; // aula setelah semua pulang
LOKASI.rumahGelly = { set: 'teras', setOpts: { siang: true }, grade: 'pagi', bounds: [-4.4, 4.4, -0.7, 4.2], center: [0.1, 1.4], tanpaTatap: true, // rumah Gelly (dekat bengkel keluarganya), sore
  slot: { kiri: [-0.65, 1.45, Math.PI / 2 - 0.5, false], kanan: [0.8, 1.45, -Math.PI / 2 + 0.5, false] },
  lebarCam: { pos: [0.0, 3.2, 7.5], look: [-0.8, 1.3, 1.8], fov: 60 },
  kam: { lebar: { pos: [0.0, 3.2, 7.5], look: [-0.8, 1.3, 1.8], fov: 60 }, dua: { pos: [0.1, 2.35, 5.4], look: [0.1, 1.6, 1.4], fov: 54 },
    'cu:gelly': { pos: [-0.25, 2.3, 4.3], look: [0.8, 1.8, 1.45], fov: 46 }, 'mcu:gelly': { pos: [-0.5, 2.4, 4.9], look: [0.8, 1.5, 1.45], fov: 54 },
    'cu:agus': { pos: [0.4, 2.3, 4.3], look: [-0.65, 1.8, 1.45], fov: 46 }, 'mcu:agus': { pos: [0.65, 2.4, 4.9], look: [-0.65, 1.5, 1.45], fov: 54 },
    sertGelly: { pos: [-0.2, 2.15, 3.3], look: [0.8, 1.55, 1.45], fov: 44 } } };
LOKASI.depanToko = { set: 'terasToko', setOpts: { kursiTeh: true, teh: 0 }, grade: 'senja', bounds: [-8, 8, -2.4, 10], center: [-0.8, -1.0], // UTANG | LAMA: teras toko, meja kecil di antara dua kursi
  slot: { berdiriBangku: [-0.5, -1.15, 0.25, false], pintuLuar: [0.9, -1.5, 0.3, false], bangkuToko: [-0.8, -1.6, 0, true], kursiMeja: [-2.4, -1.6, 0, true], sampingAldo: [0.75, -1.0, -1.15, false], nava: [0.6, 0.4, -1.3, false], gabriel: [1.85, 0.8, -1.5, false] },
  lebarCam: { pos: [0.9, 3.0, 4.6], look: [-0.6, 1.1, -1.2], fov: 58 },
  kam: { lebar: { pos: [0.9, 3.0, 4.6], look: [-0.6, 1.1, -1.2], fov: 58 }, dua: H => { const xs = Object.values(H).map(h => h.x), cx = (Math.min(...xs) + Math.max(...xs)) / 2, w = Math.max(...xs) - Math.min(...xs); return { pos: [cx, 2.8, 2.4 + w * 0.6], look: [cx, 1.25, -1.2], fov: 58 }; },
    'cu:aldo': { pos: [-0.4, 2.35, 1.5], look: [-0.8, 1.6, -1.6], fov: 50 }, 'mcu:aldo': { pos: [-0.4, 2.4, 1.6], look: [-0.8, 1.3, -1.6], fov: 54 },
    'cu:stefan': { pos: [-2.3, 2.3, 1.0], look: [-2.4, 1.6, -1.6], fov: 48 }, 'mcu:stefan': { pos: [-2.0, 2.4, 1.6], look: [-2.4, 1.3, -1.6], fov: 54 },
    datang: { pos: [0.5, 3.4, 9.8], look: [1.2, 1.1, 0.4], fov: 66 }, teh: { pos: [-1.0, 1.55, -0.3], look: [-1.6, 0.75, -1.4], fov: 46 }, pintu: { pos: [-2.6, 2.6, 0.8], look: [0.4, 1.2, -1.9], fov: 60 },
    aldoBerdiri: { pos: [-0.2, 2.5, 1.6], look: [-0.5, 1.75, -1.15], fov: 50 }, 'cu:nava2': { pos: [-1.9, 2.6, 1.1], look: [0.6, 1.8, 0.4], fov: 48 }, // Nava menatap ke kiri (ke Aldo yang berdiri)
    bangku: { pos: [1.7, 2.4, 0.9], look: [-1.5, 0.8, -1.6], fov: 58 }, aldoPintu: { pos: [0.2, 2.5, 1.4], look: [0.9, 1.75, -1.5], fov: 50 }, 'mcu:aldoPintu': { pos: [0.1, 2.6, 2.0], look: [0.9, 1.5, -1.5], fov: 56 },
    'cu:nava': { pos: [0.0, 3.1, -2.2], look: [0.6, 1.65, 0.4], fov: 52 }, 'cu:gabriel': H => kamDepan(H.gabriel, 0.5) } };
// JANJI | SETELAH UJIAN (js1): kantin sekolah, kamar Lara, kamar Eki
LOKASI.kantinSekolah = { set: 'kantinSekolah', grade: 'pagi', bounds: [-6.6, 6.6, -5.4, 5.6], center: [-0.6, -1.6],
  slot: { dudukKiri: [-0.55, -1.88, 0, true], dudukKanan: [0.55, -1.88, 0, true], kananJauh: [1.1, -1.88, 0, true], depanMeja: [-1.95, -1.25, Math.PI / 2 - 0.5, false] },
  lebarCam: { pos: [0.4, 2.9, 4.6], look: [-0.5, 1.1, -1.4], fov: 56 },
  kam: { lebar: { pos: [0.4, 2.9, 4.6], look: [-0.5, 1.1, -1.4], fov: 56 }, dua: { pos: [0.9, 2.7, 2.8], look: [-1.1, 1.35, -1.5], fov: 56 },
    'cu:eki': { pos: [-1.4, 2.3, 1.3], look: [-0.55, 1.55, -1.88], fov: 48 }, 'mcu:eki': { pos: [-1.3, 2.4, 1.9], look: [-0.5, 1.35, -1.88], fov: 54 },
    'cu:lara': { pos: [0.2, 2.4, 0.9], look: [-1.95, 1.75, -1.25], fov: 46 }, 'mcu:lara': { pos: [0.5, 2.5, 1.5], look: [-1.9, 1.5, -1.25], fov: 52 },
    'cu:justin': { pos: [1.0, 2.5, 2.3], look: [0.45, 1.4, -1.88], fov: 58 }, 'mcu:justin': { pos: [1.0, 2.5, 2.3], look: [0.45, 1.4, -1.88], fov: 58 } } };
// SALDO | KEBERANIAN (sk1): pagi di kantin sebelum Lara datang
const KS = LOKASI.kantinSekolah, KSL = { ...KS.slot, ujungMeja: [-1.55, -1.95, Math.PI / 2 + 0.2, false], depanMeja: [-1.9, -2.45, 1.21, false], kursiDepan: [-0.55, 0.0, Math.PI, true], belakangKursi: [-0.55, 0.75, Math.PI, false] };
const KSK = { ...KS.kam, 'cu:lara': { pos: [0.0, 2.4, 0.3], look: [-1.9, 1.75, -2.45], fov: 46 }, 'mcu:lara': { pos: [0.3, 2.6, 1.0], look: [-1.8, 1.45, -2.4], fov: 54 }, 'cu:laraD': { pos: [0.35, 2.5, -2.6], look: [-0.55, 1.4, 0.0], fov: 46 }, mejaS: { pos: [-2.2, 2.0, -0.3], look: [-0.4, 0.8, -1.0], fov: 50 }, 'cu:laraT': { pos: [0.55, 2.5, -2.7], look: [-0.55, 1.55, 0.0], fov: 42 }, 'cu:justinT': { pos: [1.9, 2.3, 0.4], look: [1.1, 1.55, -1.88], fov: 46 }, 'cu:laraS': { pos: [2.0, 2.5, -0.9], look: [-0.5, 1.45, 0.0], fov: 50 }, 'cu:ekiD': { pos: [0.9, 2.3, 0.6], look: [-0.55, 1.55, -1.88], fov: 48 }, ekiLara: { pos: [-3.3, 2.6, 1.9], look: [-0.5, 1.1, -0.6], fov: 58 },
  meja: { pos: [-0.2, 1.9, 0.5], look: [-0.15, 0.8, -1.0], fov: 50 }, datangK: { pos: [1.2, 2.8, 3.2], look: [-1.4, 1.2, -1.0], fov: 60 } };
LOKASI.kantinPagi = { ...KS, slot: KSL, kam: KSK, grade: 'pagi' };
LOKASI.kantinHp = { ...LOKASI.kantinPagi, setOpts: { hpMeja: 'justin' } };
LOKASI.kantinHpEki = { ...LOKASI.kantinPagi, setOpts: { hpMeja: true } };
// AKU | TALANGIN (atl1): Aldo & Stefan di bangku, Gelly datang membawa es; kursi kosong di ujung meja berisi tas Aldo
const KTL = { ...KS, set: 'angkringan', grade: 'pagi', bounds: [-6.6, 6.6, -5.4, 5.6], slot: { penjualA: [1.9, -5.15, 0, false],  aldoB: [-0.75, -1.88, 0, true], stefanB: [0.3, -1.88, 0, true], gellyBerdiri: [-1.95, -0.3, 2.34, false], gellyUjung: [-1.95, -1.2, Math.PI / 2, true] },
  kam: { lebar: { pos: [0.6, 2.9, 4.4], look: [-0.6, 1.1, -1.4], fov: 56 }, dua: { pos: [1.6, 2.6, 3.0], look: [-1.25, 1.3, -0.9], fov: 60 },
    'mcu:aldo': { pos: [-1.2, 2.4, 1.4], look: [-0.75, 1.3, -1.88], fov: 50 }, 'cu:aldo': { pos: [-1.1, 2.2, 0.8], look: [-0.75, 1.5, -1.88], fov: 46 },
    'mcu:stefan': { pos: [0.8, 2.4, 1.4], look: [0.3, 1.3, -1.88], fov: 50 }, 'cu:stefan': { pos: [0.7, 2.2, 0.8], look: [0.3, 1.5, -1.88], fov: 46 },
    'mcu:gelly': { pos: [0.9, 2.4, -0.6], look: [-1.95, 1.45, -0.3], fov: 48 }, 'cu:gelly': { pos: [0.4, 2.2, -0.5], look: [-1.95, 1.7, -0.3], fov: 44 },
    tas: { pos: [-0.6, 2.3, 1.6], look: [-1.4, 0.8, -1.5], fov: 54 } } };
const KTD = { ...KTL.kam, dua: { pos: [1.6, 2.6, 2.6], look: [-0.8, 1.2, -1.4], fov: 56 }, 'mcu:gelly': { pos: [0.6, 2.3, -0.6], look: [-1.95, 1.25, -1.2], fov: 50 }, 'cu:gelly': { pos: [0.1, 2.1, -0.8], look: [-1.95, 1.5, -1.2], fov: 44 },
  pergi: { pos: [2.3, 2.5, 2.4], look: [1.3, 1.2, -3.6], fov: 58 } };
LOKASI.angkringan = { ...KTL, setOpts: { kursiUjung: true, tas: 'kursi' } };
LOKASI.angkringanDuduk = { ...KTL, kam: KTD, setOpts: { kursiUjung: true, tas: 'bangku', gelasMeja: true } };
LOKASI.angkringanDulu = { ...KTL, kam: KTD, grade: 'kenangan', setOpts: { kursiUjung: true, tas: 'bangku' } };
LOKASI.kantinTebal = { ...LOKASI.kantinPagi, setOpts: { kursiLara: true, amplop: true, uang: true } };
// stb1: Eki & Lara berhadapan (tidak menoleh ke Justin); kamera lebih banyak two-shot & medium, sedikit close-up
const KSB = { ...KSK, dua: { pos: [1.6, 2.6, 0.8], look: [-0.4, 1.3, -1.2], fov: 56 },
  duaSamping: { pos: [-5.8, 2.2, -0.95], look: [-0.55, 1.35, -0.95], fov: 46 }, // profil: Eki kiri-bawah ↔ Lara, saling menatap
  'mcu:ekiD': { pos: [1.6, 2.5, 1.2], look: [-0.55, 1.35, -1.88], fov: 52 }, 'mcu:laraT': { pos: [0.8, 2.8, -3.6], look: [-0.55, 1.3, 0.0], fov: 50 },
  'mcu:justinT': { pos: [2.6, 2.5, 1.0], look: [1.1, 1.3, -1.88], fov: 52 } };
KSB['cu:eki'] = KSB['mcu:ekiD']; KSB['cu:lara'] = KSB['mcu:laraT']; KSB['cu:justin'] = KSB['mcu:justinT'];
LOKASI.kantinBalik = { ...LOKASI.kantinPagi, kam: KSB, tanpaTatapUntuk: ['eki', 'lara'], setOpts: { kursiLara: true, amplop: true, struk: 'nanti' } };
LOKASI.kantinStruk = { ...LOKASI.kantinPagi, kam: KSB, tanpaTatapUntuk: ['eki', 'lara'], setOpts: { kursiLara: true, amplop: true, struk: true } };
LOKASI.kantinBukuTaruh = { ...LOKASI.kantinPagi, kam: KSB, tanpaTatapUntuk: ['eki', 'lara'], setOpts: { kursiLara: true, amplop: true, struk: true, buku: 'nanti' } };
LOKASI.kantinBuku = { ...LOKASI.kantinPagi, kam: KSB, tanpaTatapUntuk: ['eki', 'lara'], setOpts: { kursiLara: true, amplop: true, struk: true, buku: true } };
LOKASI.kantinBukuTengah = { ...LOKASI.kantinPagi, kam: KSB, tanpaTatapUntuk: ['eki', 'lara'], setOpts: { kursiLara: true, amplop: true, struk: true, buku: 'tengah' } };
LOKASI.kantinKursi = { ...LOKASI.kantinPagi, setOpts: { kursiLara: 'tarik' } };
LOKASI.kantinDuduk = { ...LOKASI.kantinPagi, setOpts: { kursiLara: true } };
LOKASI.kantinUang = { ...LOKASI.kantinPagi, setOpts: { kursiLara: true, amplop: true } };
LOKASI.kantinAmplop = { ...LOKASI.kantinPagi, setOpts: { kursiLara: true, amplop: 'buka', uang: true } };
LOKASI.kamarLara = { set: 'kamar', setOpts: { lara: true, kursiBalik: true }, grade: 'malam', bounds: [-4.1, 4.1, -3.6, 3.6], tanpaTatap: true,
  slot: { dudukKiri: [-1.5, -2.2, 0, true] }, lebarCam: { pos: [1.4, 2.4, 1.4], look: [-1.4, 1.1, -2.6], fov: 58 },
  kam: { lebar: { pos: [1.4, 2.4, 1.4], look: [-1.4, 1.1, -2.6], fov: 58 }, dua: { pos: [0.6, 2.4, 1.2], look: [-1.5, 1.2, -2.4], fov: 56 },
    'cu:lara': { pos: [-0.8, 2.3, 0.6], look: [-1.5, 1.55, -2.2], fov: 46 }, 'mcu:lara': { pos: [-0.6, 2.4, 1.3], look: [-1.5, 1.3, -2.2], fov: 54 } } };
LOKASI.kamarLaraCamilan = { ...LOKASI.kamarLara, setOpts: { lara: true, kursiBalik: true, camilanMeja: true } };
LOKASI.kamarEki = { set: 'kamar', setOpts: { lemari: true }, grade: 'malam', bounds: [-4.1, 4.1, -3.6, 3.6], tanpaTatap: true,
  slot: { kasur: [2.4, -0.2, Math.PI, false], pinggirKasur: [1.5, -1.3, -Math.PI / 2, true, 0.12], berdiri: [1.15, -1.3, -Math.PI / 2 + 0.35, false], depanLemari: [-3.35, 1.5, -Math.PI / 2, false] },
  lebarCam: { pos: [-1.0, 2.6, 3.2], look: [1.4, 1.0, -1.2], fov: 60 },
  kam: { lebar: { pos: [-1.0, 2.6, 3.2], look: [1.4, 1.0, -1.2], fov: 60 }, dua: { pos: [0.3, 2.7, 1.2], look: [2.4, 0.9, -1.4], fov: 56 },
    'cu:eki': H => H.eki && H.eki.x < -2 ? { pos: [-0.9, 2.3, 3.4], look: [-3.4, 1.55, 1.4], fov: 52 } : { pos: [-0.7, 2.3, -0.2], look: [1.4, 1.5, -1.3], fov: 54 },
    'mcu:eki': H => H.eki && H.eki.x < -2 ? { pos: [-0.6, 2.4, 3.8], look: [-3.4, 1.4, 1.4], fov: 58 } : { pos: [-0.9, 2.4, 0.4], look: [1.3, 1.3, -1.3], fov: 58 } } };
function kamDepan(h, dr) { const r = h.rot + dr, ds = 3.3; return { pos: [h.x + Math.sin(r) * ds, h.y + 0.6, h.z + Math.cos(r) * ds], look: [h.x, h.y - 0.1, h.z], fov: 46 }; }
LOKASI.dalamToko = { set: 'toko', setOpts: { nama: 'TOKO SEMBAKO BAROKAH', buku: true }, grade: 'senja', bounds: [-5.1, 5.1, -4.6, 4.6], tanpaTatap: true, // KATANYA | SEBENTAR: Aldo di balik meja kasir
  slot: { kasir: [-0.35, -1.05, 0, false] }, lebarCam: { pos: [1.6, 2.6, 3.4], look: [-0.3, 1.2, -1.0], fov: 56 },
  kam: { lebar: { pos: [1.6, 2.6, 3.4], look: [-0.3, 1.2, -1.0], fov: 56 }, 'cu:aldo': { pos: [0.5, 2.45, 1.7], look: [-0.35, 1.45, -1.0], fov: 50 }, 'mcu:aldo': { pos: [0.7, 2.6, 2.4], look: [-0.35, 1.25, -0.8], fov: 54 },
    buku: { pos: [0.4, 2.3, 0.6], look: [-0.35, 1.05, -0.5], fov: 52 } } };
LOKASI.dalamTokoCari = { ...LOKASI.dalamToko, setOpts: { nama: 'TOKO SEMBAKO BAROKAH', buku: 'nanti' } };
// SEBENTAR | BU (sbu1): kamar Aldo (siang) + toko sembako — Ibu membawa belanjaan, menyusun rak; Aldo menyusul membantu
LOKASI.kamarAldo = { set: 'kamar', setOpts: { sore: true }, grade: 'sore', bounds: [-4.1, 4.1, -3.6, 3.6], tanpaTatap: true,
  slot: { pinggirKasur: [1.5, -1.3, -Math.PI / 2, true, 0.12] },
  kam: { lebar: { pos: [-1.6, 2.3, 1.8], look: [1.4, 1.1, -1.4], fov: 56 }, 'cu:aldo': { pos: [-1.5, 1.95, -0.9], look: [1.5, 1.45, -1.3], fov: 46 }, 'mcu:aldo': { pos: [-2.0, 2.15, -0.4], look: [1.5, 1.2, -1.3], fov: 52 } } };
// JANGAN | DIKIRIM (jdk1): malam, Aldo di kamarnya & Gelly di kamarnya sendiri, bicara lewat telepon
LOKASI.kamarAldoMalam = { ...LOKASI.kamarAldo, grade: 'malam', setOpts: {} };
LOKASI.kamarGelly = { set: 'kamar', setOpts: { lemari: true }, grade: 'malam', bounds: [-4.1, 4.1, -3.6, 3.6], tanpaTatap: true,
  slot: { pinggirKasur: [1.5, -1.3, -Math.PI / 2, true, 0.12] },
  kam: { lebar: { pos: [-1.6, 2.3, 1.8], look: [1.4, 1.1, -1.4], fov: 56 }, 'cu:gelly': { pos: [-1.5, 1.95, -0.9], look: [1.5, 1.45, -1.3], fov: 46 }, 'mcu:gelly': { pos: [-2.0, 2.15, -0.4], look: [1.5, 1.2, -1.3], fov: 52 } } };
const TI = { set: 'toko', grade: 'senja', bounds: [-5.1, 5.1, -4.6, 4.6], tanpaTatap: true,
  slot: { pintu: [-4.55, -1.6, Math.PI / 2, false], ibuRak: [0.9, -3.75, 1.2, false], aldoTengah: [3.1, -1.6, -2.34, false], aldoRak: [2.2, -3.85, -1.3, false],
    kasir: [-0.35, -1.05, 0, false], ibuDuduk: [-3.0, 0.8, Math.PI / 2, true] },
  kam: { lebar: { pos: [3.4, 2.7, 2.6], look: [0.6, 1.1, -3.0], fov: 60 }, pintu: { pos: [-1.8, 2.0, 0.6], look: [-4.9, 1.1, -1.6], fov: 52 },
    kantong: { pos: [2.2, 1.9, -0.6], look: [1.3, 0.8, -3.4], fov: 64 }, ibuPintu: { pos: [-1.7, 2.3, -0.8], look: [-4.55, 1.8, -1.6], fov: 54 },
    'cu:ibu': { pos: [2.1, 2.2, -1.2], look: [0.9, 1.7, -3.75], fov: 44 }, 'mcu:ibu': { pos: [2.35, 2.4, -0.7], look: [0.9, 1.35, -3.75], fov: 50 },
    'cu:aldo': { pos: [0.45, 2.25, -1.9], look: [3.1, 1.7, -1.6], fov: 44 }, 'mcu:aldo': { pos: [0.0, 2.4, -1.7], look: [3.1, 1.35, -1.6], fov: 50 },
    dua: { pos: [1.2, 2.3, -3.2], look: [3.1, 1.2, -1.6], fov: 56 }, gula: { pos: [2.2, 2.0, -0.9], look: [1.2, 0.9, -3.6], fov: 54 }, rak: { pos: [3.8, 2.1, -1.2], look: [1.5, 0.8, -3.8], fov: 58 },
    'cu:aldoRak': { pos: [0.55, 2.2, -1.6], look: [2.2, 1.7, -3.85], fov: 44 },
    kasir: { pos: [0.6, 2.4, 1.9], look: [-0.35, 1.35, -1.0], fov: 50 }, 'cu:aldoK': { pos: [0.3, 2.4, 1.4], look: [-0.35, 1.5, -1.05], fov: 46 },
    'cu:ibuD': { pos: [-0.6, 2.0, 1.7], look: [-3.0, 1.35, 0.8], fov: 44 }, kasirIbu: { pos: [-4.6, 2.5, 3.6], look: [-1.4, 1.2, -0.4], fov: 58 } } };
LOKASI.tokoIbuPintu = { ...TI, setOpts: { nama: 'TOKO SEMBAKO BAROKAH', ibu: 'buka', kantong: 0 } };
LOKASI.tokoIbu = { ...TI, setOpts: { nama: 'TOKO SEMBAKO BAROKAH', ibu: 'ganjal' } };
LOKASI.tokoIbuSatu = { ...TI, slot: { ...TI.slot, ibuRak: [0.1, -3.5, 1.25, false] }, kam: { ...TI.kam, dua: { pos: [3.0, 2.0, -1.0], look: [1.2, 0.9, -3.7], fov: 56 }, 'cu:ibu': { pos: [1.3, 2.2, -1.0], look: [0.1, 1.7, -3.5], fov: 44 } }, setOpts: { nama: 'TOKO SEMBAKO BAROKAH', ibu: 'ganjal', kantong: 1 } };
LOKASI.tokoIbuSore = { ...TI, kam: { ...TI.kam, dua: TI.kam.kasir }, grade: 'sore', setOpts: { nama: 'TOKO SEMBAKO BAROKAH', ibu: 'tutup', kantong: 0, kursiIbu: true } };
// MASIH | DIJUAL? (mdj1): Aldo di kursi kasir balik meja, Gelly di depan meja, Stefan membawa kantong berisi kamera
const TD = { set: 'toko', grade: 'sore', bounds: [-5.1, 5.1, -4.6, 4.6], setOpts: { nama: 'TOKO SEMBAKO BAROKAH', ibu: 'tutup', kantong: 0 },
  slot: { kasirAldo: [0, -1.3, 0, true], depanMeja: [-0.6, 0.85, Math.PI - 0.15, false], stefanDepan: [2.2, 1.3, Math.PI + 0.75, false],
    dekatPintu: [-4.2, -0.8, 1.35, false], stefanPintu: [-2.4, -0.4, -1.79, false] },
  kam: { dua: { pos: [4.7, 2.3, -0.3], look: [-0.3, 1.35, -0.45], fov: 60 }, lebar: { pos: [3.9, 2.8, 3.4], look: [-0.3, 1.2, -0.3], fov: 60 },
    'mcu:aldo': { pos: [1.0, 2.3, 1.6], look: [0, 1.3, -1.3], fov: 48 }, 'cu:aldo': { pos: [0.7, 2.1, 0.9], look: [0, 1.5, -1.3], fov: 44 },
    'mcu:gelly': { pos: [2.2, 2.3, -2.0], look: [-0.6, 1.45, 0.85], fov: 46 }, 'cu:gelly': { pos: [1.6, 2.1, -1.2], look: [-0.6, 1.7, 0.85], fov: 42 },
    'mcu:stefan': { pos: [0.3, 2.3, -0.9], look: [2.2, 1.35, 1.3], fov: 52 }, 'cu:stefan': { pos: [0.9, 2.1, -0.2], look: [2.2, 1.65, 1.3], fov: 46 },
    kantong: { pos: [0.7, 2.0, -0.5], look: [2.1, 1.05, 1.3], fov: 56 }, pintu: { pos: [-3.3, 2.4, 4.4], look: [-3.3, 1.3, -0.6], fov: 60 },
    'mcu:gellyP': { pos: [-2.9, 2.2, 2.6], look: [-4.2, 1.4, -0.8], fov: 44 }, 'mcu:stefanP': { pos: [-4.0, 2.2, 2.2], look: [-2.4, 1.35, -0.4], fov: 50 } } };
LOKASI.tokoDijual = TD;
LOKASI.tokoDijualKemarin = { ...TD, grade: 'pagi' };
LOKASI.tokoDijualMalam = { ...TD, grade: 'malam', kam: { ...TD.kam, dua: TD.kam['mcu:aldo'] } };
LOKASI.tokoDijualPintu = { ...TD, kam: { ...TD.kam, dua: { pos: [-3.3, 2.3, 4.2], look: [-3.3, 1.35, -0.6], fov: 56 } } };
// DATANG | SEBAGAI PEMBELI (dsp1-3): toko sembako malam, Aldo di kasir, Dika (+ adiknya) datang sebagai pembeli
const DSP = { set: 'toko', grade: 'malam', bounds: [-5.1, 5.1, -4.6, 4.6], setOpts: { nama: 'TOKO SEMBAKO BAROKAH', ibu: 'buka', tanpaGanjal: true, luar: '#1b2232', kantong: 0, dsp: {} },
  slot: { kasirAldo: [0, -1.3, 0, true], depanMeja: [-0.6, 0.85, Math.PI - 0.15, false], adikDepan: [0.4, 1.35, Math.PI + 0.25, false], pintuAdik: [-4.95, -1.1, Math.PI / 2 + 0.3, false] },
  kam: { lebar: { pos: [3.9, 2.8, 3.4], look: [-0.3, 1.2, -0.3], fov: 60 }, dua: { pos: [5.3, 2.4, -0.2], look: [-0.3, 1.3, -0.2], fov: 56 },
    'mcu:aldo': { pos: [1.5, 2.3, 1.2], look: [0, 1.3, -1.3], fov: 48 }, 'cu:aldo': { pos: [1.3, 2.15, 1.4], look: [0, 1.45, -1.3], fov: 50 },
    'mcu:dika': { pos: [2.2, 2.3, -2.0], look: [-0.6, 1.45, 0.85], fov: 46 }, 'mcu:adik': { pos: [2.2, 1.9, -0.6], look: [0.4, 1.15, 1.35], fov: 46 },
    rak: { pos: [1.6, 2.2, 0.4], look: [-0.7, 1.15, -1.4], fov: 52 }, meja: { pos: [0.7, 1.95, 0.7], look: [0.0, 1.05, -0.3], fov: 48 },
    pintu: { pos: [-1.2, 2.4, 3.8], look: [-4.0, 1.25, -0.9], fov: 60 }, keluar: { pos: [4.8, 3.0, 3.8], look: [-2.5, 1.0, -0.6], fov: 60 }, 'mcu:adikP': { pos: [-3.0, 1.75, 0.5], look: [-4.95, 1.3, -1.1], fov: 50 } } };
LOKASI.tokoDsp = DSP;
LOKASI.tokoDspBarang = { ...DSP, setOpts: { ...DSP.setOpts, dsp: { barang: 1 } } };
LOKASI.tokoDspKantong = { ...DSP, setOpts: { ...DSP.setOpts, dsp: { kantong: 1 } } };
LOKASI.tokoDspUang = { ...DSP, setOpts: { ...DSP.setOpts, dsp: { kantong: 1, uang: 1 } } };
LOKASI.tokoDspKembali = { ...DSP, setOpts: { ...DSP.setOpts, dsp: { kantong: 1, uang: 1, kembali: 1 } } };
LOKASI.tokoDspSepi = DSP;
// adegan uji gaya chibi: toko sore hari (cahaya hangat dari luar), HP Aldo tergeletak di meja kasir
LOKASI.tokoDspUji = { ...DSP, grade: 'pagi', setOpts: { ...DSP.setOpts, luar: '#fff1d2' },
  kam: { ...DSP.kam, masuk: { pos: [1.4, 2.1, 3.9], look: [-3.0, 1.15, -0.4], fov: 58 }, 'mcu:dika': { pos: [2.3, 2.1, -2.2], look: [-0.6, 1.35, 0.85], fov: 50 },
    'cu:aldo': { pos: [1.35, 1.95, 1.35], look: [0, 1.45, -1.3], fov: 50 }, meja: { pos: [1.25, 1.55, 0.95], look: [0.42, 1.1, -0.45], fov: 40 },
    dua: { pos: [2.1, 2.15, 4.1], look: [-0.35, 1.35, -0.35], fov: 56 }, duaD: { pos: [3.6, 2.3, -2.4], look: [-0.5, 1.4, 0.55], fov: 50 } } }; // dua = tiga-perempat memihak Aldo (Dika di tepi kiri), duaD = memihak Dika (Aldo dari belakang bahu)
// SEBELAH | KAMU: duduk lesehan di tikar, menata tikar, datang & duduk, bergeser, menepuk tikar, menahan lengan baju
const LES = { hipsY: 0.17, legR: -1.75, kneeR: 0.6, legL: -1.6, kneeL: 0.35, torsoX: 0.04, shR: [-0.55, 0, 0.12], elR: -0.55, shL: [-0.5, 0, -0.12], elL: -0.6 };
const JONGKOK_T = { ...POSES.jongkok, torsoX: 0.6, headX: 0.3, shR: [-1.15, 0, 0.12], elR: -0.15, shL: [-1.1, 0, -0.12], elL: -0.2 };
function aksiDanau(name, c, p, t, LT, LD, S, ps) {
  const U = c.userData || (c.userData = {}), sc = S.scene, ob = n => sc.getObjectByName(n), R = c.root;
  const bx = U.bx ??= R.position.x, bz = U.bz ??= R.position.z;
  const tas = ob('tasAldo'), uj = ob('ujungTikar'), pojok = [-1.8, 1.3];
  const tasDiPojok = () => { if (tas && tas.parent !== sc) sc.add(tas); if (tas) { tas.position.set(pojok[0], 0, pojok[1]); tas.rotation.set(0, 0.5, 0); } if (uj) uj.rotation.x = 0; };
  if (ps === 'lesehan' || ps === 'jauh' || ps === 'tertahan' || ps === 'tahanLengan2' || ps === 'tepukTikar' || ps === 'tatapCelah' || ps === 'geserBalik' || ps === 'geserJauh' || ps === 'mauBerdiri' || ps === 'tahanLengan') { p = { ...LES, ...(name === 'zahra' ? { legR: -1.62, kneeR: 0.4, legL: -1.78, kneeL: 0.7, shR: [-0.5, 0, 0.1], elR: -0.62, shL: [-0.55, 0, -0.12], elL: -0.55 } : {}) }; tasDiPojok(); }
  if (ps === 'rifkyHp' || ps === 'panggilHp') { if (!U.hp) { U.hp = phone(); c.handOf(1).add(U.hp); U.hp.position.set(0, -0.12, 0.1); } tasDiPojok();
    if (ps === 'rifkyHp') p = campur(p, { shR: [-1.1, 0, 0.15], elR: -1.05, headX: 0.15 }, 1); // memegang ponsel di depan dada, melihat layar
    else { const lam = mulus(0.15, 0.5, LT); p = campur(p, { shR: [-1.0, 0, 0.2], elR: -1.0, shL: [-2.7, 0, -0.35 + Math.sin(LT * 9) * 0.22], elL: -0.35, headX: -0.05 }, lam); } }
  if (ps === 'tataTikar' || ps === 'tataTikar2') { // jongkok di sudut tikar: meluruskan ujung → menindih sudut dengan tas → meluruskan lagi
    R.position.set(-0.8, 0, 0.45); R.rotation.y = -0.84;
    const sapu = Math.sin(LT * 3.2), f = ps === 'tataTikar' ? LD : 99, tA = f * 0.5, tB = f * 0.67;
    let q = { ...JONGKOK_T, shR: [-1.15 + sapu * 0.12, 0, 0.12 + sapu * 0.1], shL: [-1.1 - sapu * 0.12, 0, -0.12 + sapu * 0.1], torsoY: sapu * 0.06 };
    if (ps === 'tataTikar') { const ambil = mulus(tA, tA + 0.5, LT), bawa = mulus(tA + 0.6, tB, LT), taruh = LT > tB;
      if (uj) uj.rotation.x = LT < tA ? -0.55 * (1 - mulus(0.3, tA - 0.3, LT)) + Math.sin(LT * 7) * 0.05 * (1 - mulus(0.3, tA - 0.3, LT)) : 0;
      if (tas) { if (LT < tA + 0.5) { if (tas.parent !== sc) sc.add(tas); tas.position.set(-2.35, 0, 0.55); tas.rotation.set(0, -0.6, 0); }
        else if (!taruh) { const h = c.handOf(1); if (tas.parent !== h) h.add(tas); tas.position.set(0, -0.62, 0.05); tas.rotation.set(0, 0, 0); }
        else { tasDiPojok(); } }
      if (LT > tA - 0.2 && LT < tB + 0.4) { const k = Math.sin(Math.PI * mulus(tA - 0.2, tB + 0.4, LT)); q = campur(q, { shR: [-1.3 + 0.4 * bawa, -0.5 + 0.9 * bawa, 0.1], elR: -0.25, torsoY: 0.35 - 0.6 * bawa, headY: 0.5 - 0.8 * bawa, gripR: 0.8 }, k); } }
    else { tasDiPojok(); if (uj) uj.rotation.x = 0; q = { ...q, torsoX: 0.42, headX: -0.12 }; }
    p = q; }
  if (ps === 'dudukTikar') { // bangkit dari jongkok → dua langkah ke tempat duduk → berbalik → duduk lesehan
    tasDiPojok(); const bangkit = mulus(0.1, 0.7, LT), J = U.J ??= jalur([{ x: -0.8, z: 0.45 }, { x: -0.62, z: 0.41 }, { x: bx, z: bz }]), w0 = 0.45, q = (LT - w0) / (J.L / 0.9);
    const sj = trap(Math.max(0, Math.min(1, q))) * J.L, pt = diJalur(J, sj); R.position.x = pt.x; R.position.z = pt.z;
    const balik = mulus(w0 + J.L / 0.9, w0 + J.L / 0.9 + 0.45, LT), duduk = mulus(w0 + J.L / 0.9 + 0.35, w0 + J.L / 0.9 + 1.2, LT);
    R.rotation.y = q <= 0 ? -0.84 : q < 1 ? arahJalur(J, Math.max(0.01, sj), -0.84) : arahJalur(J, J.L - 0.01, 0) * (1 - balik);
    p = q <= 0 ? mixPose(JONGKOK_T, {}, bangkit) : q < 1 ? lp(c, sj, J.L) : mixPose({}, LES, duduk);
    if (duduk > 0 && duduk < 1) p = tambah(p, { torsoX: 0.3 * Math.sin(Math.PI * duduk), shR: [-0.4 * Math.sin(Math.PI * duduk), 0, 0], shL: [-0.4 * Math.sin(Math.PI * duduk), 0, 0] }, 1); }
  if (ps === 'datangZahra') { // datang dari jalan setapak tepi danau, berhenti tepat di sebelah Aldo
    tasDiPojok(); const J = U.J ??= jalur([{ x: 4.6, z: -2.4 }, { x: 1.6, z: -0.8 }, { x: bx, z: bz }]), t0 = Math.max(0.3, LD - 0.6 - J.L / 1.15), q = (LT - t0) / (J.L / 1.15);
    const sj = trap(Math.max(0, Math.min(1, q))) * J.L, pt = diJalur(J, sj); R.position.x = pt.x; R.position.z = pt.z;
    R.rotation.y = q < 1 ? arahJalur(J, Math.max(0.01, sj), 0) : arahJalur(J, J.L - 0.01, 0) * (1 - mulus(LD - 0.5, LD, LT)); p = q > 0 && q < 1 ? lp(c, sj, J.L) : POSES.berdiri; R.visible = true; }
  if (ps === 'dudukZahra') { tasDiPojok(); const duduk = mulus(0.55, 1.5, LT); p = mixPose({}, { ...LES, legR: -1.62, kneeR: 0.4, legL: -1.78, kneeL: 0.7 }, duduk);
    if (duduk > 0 && duduk < 1) p = tambah(p, { torsoX: 0.32 * Math.sin(Math.PI * duduk), shR: [-0.45 * Math.sin(Math.PI * duduk), 0, 0], shL: [-0.45 * Math.sin(Math.PI * duduk), 0, 0] }, 1);
    p = tambah(p, { headY: -0.35 * (1 - duduk) }, 1); }
  const geser = ps === 'geserJauh' ? mulus(0.15, 0.75, LT) : ps === 'geserBalik' ? 1 - mulus(0.35, 1.6, LT) : ps === 'jauh' ? 1 : 0;
  if (name === 'aldo' && /^(geserJauh|geserBalik|jauh)$/.test(ps)) { R.position.x = bx - 1.35 * geser; const gerak = ps === 'geserJauh' ? Math.sin(Math.PI * mulus(0.15, 0.75, LT)) : ps === 'geserBalik' ? Math.sin(Math.PI * mulus(0.35, 1.6, LT)) : 0;
    p = tambah(p, { hipsY: 0.04 * gerak, torsoX: 0.12 * gerak, shR: [0.5 * gerak, 0, 0.15 * gerak], elR: 0.4 * gerak, shL: [0.5 * gerak, 0, -0.15 * gerak], elL: 0.4 * gerak }, 1);
    if (ps === 'geserBalik') p = tambah(p, { headY: 0.55 * mulus(1.8, 2.3, LT), headX: 0.08 }, 1); }
  if (name === 'zahra' && ps === 'lesehanTunjuk') { p = { ...LES, legR: -1.62, kneeR: 0.4, legL: -1.78, kneeL: 0.7 }; tasDiPojok(); const k = mulus(LD * 0.72, LD * 0.72 + 0.35, LT); p = campur(p, { shL: [-1.35, 0, -0.75], elL: -0.1 }, k); p = tambah(p, { headY: 0.9 * k, torsoY: 0.2 * k }, 1); }
  if (name === 'aldo' && ps === 'lesehanLihat') { p = { ...LES }; tasDiPojok(); const k = mulus(LD * 0.72 + 0.2, LD * 0.72 + 0.6, LT); p = tambah(p, { headY: 0.8 * k, torsoY: 0.15 * k }, 1); }
  if (name === 'zahra' && ps === 'tatapCelah') { const a = mulus(0.25, 0.7, LT) * (1 - mulus(LD * 0.5, LD * 0.5 + 0.4, LT)), b = mulus(LD * 0.5, LD * 0.5 + 0.45, LT); p = tambah(p, { headY: -0.55 * a - 0.95 * b, headX: 0.42 * a, torsoY: -0.25 * b }, 1); }
  if (name === 'zahra' && ps === 'tepukTikar') { const k = mulus(0.6, 1.0, LT) * (1 - mulus(LD - 0.8, LD - 0.3, LT)), tp = LT > 2.6 && LT < 3.6 ? Math.max(0, Math.sin((LT - 2.6) * 8)) : 0;
    p = campur(p, { shR: [-0.55, 0, 0.55], elR: -0.25 + 0.18 * tp, torsoZ: -0.1, torsoY: -0.2 }, k); p = tambah(p, { headY: -0.55, headX: 0.05 }, 1); }
  if (name === 'aldo' && (ps === 'mauBerdiri' || ps === 'tertahan')) { // mulai bangkit → lengan tertahan → menoleh → duduk kembali
    const SET = { hipsY: 0.42, legR: -1.95, kneeR: 2.2, legL: -1.85, kneeL: 2.05, torsoX: 0.45, shR: [-0.9, 0, 0.1], elR: -0.3, shL: [0.25, 0, -0.55], elL: -0.1, headX: 0.1 };
    const naik = ps === 'mauBerdiri' ? mulus(0.2, LD * 0.5, LT) * 0.85 : 0.85 * (1 - mulus(0.5, 1.5, LT)), tahan = ps === 'mauBerdiri' ? mulus(LD * 0.5, LD * 0.5 + 0.2, LT) : 1;
    p = mixPose(LES, SET, naik); p.shL = [0.25 * tahan + (1 - tahan) * -0.5, 0, -0.55 * tahan - 0.12 * (1 - tahan)]; p.elL = -0.1 * tahan - 0.6 * (1 - tahan);
    p = tambah(p, { headY: 0.75 * mulus(LD * 0.5 + 0.1, LD * 0.5 + 0.5, ps === 'mauBerdiri' ? LT : 99), torsoY: 0.2 * tahan }, 1); }
  if (name === 'zahra' && (ps === 'tahanLengan' || ps === 'tahanLengan2')) { const k = ps === 'tahanLengan' ? mulus(LD * 0.42, LD * 0.5, LT) : 1;
    p = campur(p, { shR: [-0.7, 0, 0.72], elR: -0.15, gripR: 0.9, torsoY: -0.25, torsoZ: -0.08, torsoX: 0.1 }, k); p = tambah(p, { headY: -0.5 * k, headX: -0.1 * k }, 1); }
  return p;
}
// SEBELAH | KAMU (sebk1-3): kamar malam (pesan batal), tepi danau siang (tikar piknik)
LOKASI.kamarSk = { ...LOKASI.kamar, grade: 'malam' };
LOKASI.danau = { set: 'danau', grade: 'pagi', bounds: [-14, 14, -10, 12], tanpaTatapUntuk: [],
  slot: { tikarAldo: [-0.45, 0.35, 0, false, 0, 'lesehan'], rifky: [2.2, -1.8, -0.75, false, 0, 'rifkyHp'], zahra: [0.45, 0.35, 0, false, 0, 'lesehan'] },
  lebarCam: { pos: [0.3, 2.6, 7.2], look: [0.1, 0.9, -0.2], fov: 52 },
  kam: { lebar: { pos: [-0.6, 2.7, 7.6], look: [-0.5, 0.9, -0.2], fov: 64 }, lebarTata: { pos: [-1.6, 2.0, 4.9], look: [-1.35, 0.7, 0.8], fov: 52 }, tikar: { pos: [-3.0, 1.8, 3.4], look: [-1.9, 0.35, 1.0], fov: 46 },
    dua: { pos: [0.0, 1.75, 3.9], look: [0.0, 1.1, 0.35], fov: 46 }, duaLebar: { pos: [-0.7, 2.0, 5.2], look: [-0.7, 1.0, 0.35], fov: 54 },
    'mcu:aldo': { pos: [0.7, 1.6, 2.6], look: [-0.45, 1.3, 0.35], fov: 40 }, 'mcu:aldoJauh': { pos: [-0.6, 1.6, 2.6], look: [-1.8, 1.3, 0.35], fov: 40 }, 'cu:aldo': { pos: [0.35, 1.55, 2.0], look: [-0.45, 1.38, 0.35], fov: 36 },
    'mcu:zahra': { pos: [-0.75, 1.6, 2.6], look: [0.45, 1.3, 0.35], fov: 40 }, 'cu:zahra': { pos: [-0.55, 1.55, 2.4], look: [0.45, 1.38, 0.35], fov: 38 },
    'mcu:aldoTata': { pos: [-2.7, 1.4, 3.0], look: [-1.35, 1.0, 0.95], fov: 44 }, 'mcu:rifky': { pos: [0.9, 1.9, 0.6], look: [2.2, 1.75, -1.8], fov: 42 }, 'cu:rifky': { pos: [1.3, 1.9, 0.0], look: [2.2, 1.8, -1.8], fov: 38 },
    celah: { pos: [-0.75, 3.9, 4.9], look: [-0.75, 0.6, 0.4], fov: 52 }, obrolan: { pos: [0.0, 2.2, 3.6], look: [0.0, 0.85, 0.6], fov: 50 }, akhir: { pos: [-1.2, 1.9, 4.5], look: [0.8, 1.05, -0.6], fov: 52 },
    atas: { pos: [0, 11, 0.5], look: [0, 0, 0.4], fov: 50 }, lengan: { pos: [0.55, 1.35, 3.1], look: [-0.05, 0.75, 0.4], fov: 42 }, parkir: { pos: [-2.7, 1.8, 2.4], look: [3.5, 1.2, 0.6], fov: 54 } } };
// MASUK KE | DALAM FOTO (mdf1): taman kota, foto berempat dengan pengatur waktu
const kamTaman = (h, dekat) => ({ pos: [h.x * 0.55, h.y + 0.55, h.z + (dekat ? 2.7 : 3.4)], look: [h.x, h.y - (dekat ? 0.1 : 0.35), h.z], fov: dekat ? 46 : 54 });
LOKASI.tamanKota = { set: 'taman', setOpts: { tripod: true }, grade: 'sore', bounds: [-12, 12, -8, 10], tanpaTatap: true,
  slot: { stefan: [-1.5, 0.1, 0.12, false], aldo: [-0.45, 0.15, 0.04, false], aldoRapat: [-0.62, 0.12, 0.06, false], nava: [0.55, 0.15, -0.04, false], gabriel: [1.6, 0.1, -0.12, false],
    tungguS: [-1.1, -0.4, -0.5, false], tungguN: [0.4, -0.7, -0.15, false], tungguG: [1.4, -0.3, -1.13, false], datang: [-0.35, 1.7, 0.6, false], telepon: [1.8, 0.4, -0.35, false] },
  lebarCam: { pos: [0.3, 2.3, 5.6], look: [0.0, 1.3, 0.0], fov: 56 },
  kam: { lebar: { pos: [0.3, 2.3, 5.6], look: [0.0, 1.3, 0.0], fov: 56 }, kamTripod: { pos: [0.05, 1.75, 4.4], look: [0.05, 1.45, 0.1], fov: 52 }, datang: { pos: [-0.3, 3.9, -3.6], look: [0.2, 1.0, 2.6], fov: 60 }, 'cu:gabrielT': { pos: [0.2, 2.4, 2.4], look: [1.4, 1.75, -0.3], fov: 48 },
    dua: H => { const xs = Object.values(H).map(h => h.x), cx = (Math.min(...xs) + Math.max(...xs)) / 2; return { pos: [cx, 2.4, 4.4], look: [cx, 1.4, 0], fov: 56 }; },
    'cu:aldo': H => kamTaman(H.aldo, 1), 'mcu:aldo': H => kamTaman(H.aldo, 0), 'cu:stefan': H => kamTaman(H.stefan, 1), 'mcu:stefan': H => kamTaman(H.stefan, 0),
    'cu:nava': H => kamTaman(H.nava, 1), 'mcu:nava': H => kamTaman(H.nava, 0), 'cu:gabriel': H => kamTaman(H.gabriel, 1), 'mcu:gabriel': H => kamTaman(H.gabriel, 0) } };
LOKASI.tamanKotaFoto = { ...LOKASI.tamanKota, setOpts: { tripod: 'pasang' } };
LOKASI.depanTokoTeh = { ...LOKASI.depanToko, setOpts: { kursiTeh: true, teh: 2 } };
LOKASI.panggungGelap = { ...LOKASI.panggung, setOpts: { sorot: true, senter: 0.04 }, grade: 'sorot' };
LOKASI.panggungSenter = { ...LOKASI.panggung, setOpts: { sorot: true, senter: 0.85 }, grade: 'sorot' };
LOKASI.belakangPanggung = { set: 'belakangPanggung', grade: 'panggung', bounds: [-5.5, 6, -2.4, 14], center: [0.5, 0.5],
  slot: { tunggu: [0.6, -1.0, 0.25, false], kiri: [-0.6, -0.6, Math.PI / 2, false], kanan: [0.8, -0.6, -Math.PI / 2, false], menuju: [0.6, 6.0, 0, false], penahan: [-0.4, 5.0, 0.5, false], pelukA: [-0.2, -0.6, Math.PI / 2, false], pelukB: [0.52, -0.6, -Math.PI / 2, false], sampingA: [-0.3, -0.6, 0.12, false], sampingB: [0.5, -0.65, -0.12, false], tepukA: [-2.4, 0.6, Math.PI / 2, false], tepukB: [-1.55, 0.6, -Math.PI / 2, false] } };

const blocked = (L, x, z) => (L.blocks || []).some(([a, b, c, d]) => x > a && x < b && z > c && z < d);
const headY = (sit) => GAYA === 'chibi' ? (sit ? 1.62 : 1.7) : (sit ? 1.73 : 1.98);
const PEREMPUAN = []; // tokoh tetap ada di TOKOH (cast.js); nama asing dianggap figuran laki-laki
const SEKOLAH = ['kantinSekolah', 'kantinPagi', 'kantinHp', 'kantinHpEki', 'kantinKursi', 'kantinDuduk', 'kantinUang', 'kantinAmplop', 'kantinTebal', 'kantinBalik', 'kantinStruk', 'kantinBukuTaruh', 'kantinBuku', 'kantinBukuTengah', 'luarAula', 'aulaDalam', 'panggungSekolah', 'balkon', 'lorong11', 'terasLab', 'lorong10', 'tangga', 'ruangBK', 'studio', 'panggung', 'panggungSore', 'panggungSorot', 'panggungGelap', 'panggungSenter', 'belakangPanggung', 'bazar', 'bazarSepi', 'bazarGabung', 'bazarMotor', 'bazarPanggung', 'parkiran12', 'kelas', 'koridor', 'kantin', 'lobi', 'lobiPiala', 'gudang', 'gudangKejutan', 'gerbang', 'gerbangSore', 'lapangan', 'ruangGuru'];
const castMake = (key, loc) => {
  if (/#syal$/.test(key)) { const c = castMake(key.replace(/#syal$/, ''), loc); syal(c); return c; }
  const [k, opt] = key.split('#'); // mis. "dimas#perban"
  if (loc && !SEKOLAH.includes(loc) && TOKOH[k] && opt !== 'seragam') { const o = { ...santai(k), ...(opt === 'jas' ? { jacket: '#e0b020', sleeve: '#e0b020', longSleeve: true } : {}) }; return CAST[k](o); }
  const o = opt === 'jas' ? { jacket: '#e0b020', sleeve: '#e0b020', longSleeve: true } : opt === 'perban' ? { shortLeg: 1 } : opt === 'rumah' ? { shirt: '#2f4b7c', pants: '#3b3b44', badge: false, name: null, collar: false, sleeve: '#2f4b7c' } : {};
  if (k === 'pelayan') return CAST.siswa(5, { shirt: '#1c1c1c', pants: '#2b2b2b', badge: false, name: null, collar: false, sleeve: '#1c1c1c', ...o, badge: false, name: null });
  if (k === 'misteri') return CAST.siswi(11, { name: null, badge: false }); // siswi tanpa nama (seseorang di koridor)
  if (k === 'ibu' && SEKOLAH.includes(loc)) return CAST.ibu({ apron: null, ...o }); // ibu datang ke sekolah: tanpa celemek
  if (k === 'pakgelly' && SEKOLAH.includes(loc)) return CAST.pakgelly({ apron: null, ...o }); // bapak Gelly mengambil rapor: tanpa celemek bengkel
  if (CAST[k]) return CAST[k](o);
  const nm = k.toUpperCase(), seed = [...k].reduce((a, ch) => a + ch.charCodeAt(0), 0);
  return PEREMPUAN.includes(k) ? CAST.siswi(seed, { name: nm, ...o }) : CAST.siswa(seed, { name: nm, ...o });
};

// jarak titik ke ruas garis (3D)
function segDist(p, a, b) {
  const ab = b.clone().sub(a), t = Math.max(0, Math.min(1, p.clone().sub(a).dot(ab) / ab.lengthSq()));
  return p.distanceTo(a.clone().addScaledVector(ab, t));
}

// cari posisi kamera untuk close-up/medium subjek, menghindari kepala lain & batas ruangan
export function solveCam(L, heads, who, { dist = 2.8, fov = 40, high = 0.15, obst = [] } = {}) {
  const h = heads[who];
  const target = new THREE.Vector3(h.x, h.y - 0.12, h.z);
  const [x0, x1, z0, z1] = L.bounds;
  let best = null;
  for (const a of [35, -35, 50, -50, 20, -20, 65, -65, 0, 80, -80]) {
    for (const [dm, hi] of [[1, 0], [0.85, 0], [1.2, 0], [1, 0.55], [1.2, 0.7], [0.7, 0]]) {
      const ang = h.rot + (a * Math.PI) / 180, d = dist * dm;
      const cam = new THREE.Vector3(h.x + Math.sin(ang) * d, h.y + high + hi, h.z + Math.cos(ang) * d);
      if (cam.x < x0 || cam.x > x1 || cam.z < z0 || cam.z > z1 || blocked(L, cam.x, cam.z)) continue;
      let clear = 9;
      for (const [k, o] of [...Object.entries(heads), ...obst.map((o2, i) => ['_x' + i, o2])]) {
        if (k === who) continue;
        const p = new THREE.Vector3(o.x, o.y + 0.1, o.z);
        clear = Math.min(clear, segDist(p, cam, target), p.distanceTo(cam) - 0.4);
      }
      const score = Math.min(clear, 1.3) * 10 - Math.abs(a) * 0.02 - Math.abs(dm - 1) * 2 - hi * 3;
      if (clear > 0.85 && (!best || score > best.score)) best = { cam, score, fov: fov * (dm < 1 ? 1.15 : 1) };
    }
  }
  if (!best) best = { cam: new THREE.Vector3(h.x + Math.sin(h.rot) * dist, h.y + 0.6, h.z + Math.cos(h.rot) * dist), fov: fov * 1.2 };
  return { pos: best.cam.toArray(), look: target.toArray(), fov: best.fov };
}
// two-shot / lebar: tegak lurus garis antar-tokoh, di sisi yang paling banyak melihat wajah
export function solveGroup(L, heads, wide = false) {
  const hs = Object.values(heads); if (!hs.length) return { pos: [0, 2.2, 5], look: [0, 1.5, 0], fov: 50 };
  const c = hs.reduce((a, h) => a.add(new THREE.Vector3(h.x, h.y, h.z)), new THREE.Vector3()).divideScalar(hs.length);
  let span = 0; hs.forEach(a => hs.forEach(b => { span = Math.max(span, Math.hypot(a.x - b.x, a.z - b.z)); }));
  const dist = Math.max(3.6, span * 2.6) * (wide ? 1.5 : 1);
  const [x0, x1, z0, z1] = L.bounds; let best = null;
  for (const f of [1, 0.85, 0.7]) for (let a = 0; a < 360; a += 15) {
    const ang = (a * Math.PI) / 180;
    const cam = new THREE.Vector3(c.x + Math.sin(ang) * dist * f, c.y + (wide ? 0.9 : 0.25), c.z + Math.cos(ang) * dist * f);
    if (cam.x < x0 || cam.x > x1 || cam.z < z0 || cam.z > z1 || blocked(L, cam.x, cam.z)) continue;
    const dir = cam.clone().sub(c).normalize();
    const faces = hs.reduce((s, h) => s + Math.max(0, Math.sin(h.rot) * dir.x + Math.cos(h.rot) * dir.z), 0);
    // utamakan semua tokoh terlihat (tegak lurus garis tokoh)
    let side = 0; if (hs.length > 1) { const d = new THREE.Vector3(hs[1].x - hs[0].x, 0, hs[1].z - hs[0].z).normalize(); side = 1 - Math.abs(d.dot(dir)); }
    const score = faces + side * 3 - (1 - f) * 2;
    if (!best || score > best.score) best = { cam, score, f };
  }
  const cam = best ? best.cam : new THREE.Vector3(c.x, c.y + 1, c.z + dist);
  return { pos: cam.toArray(), look: [c.x, c.y - (wide ? 0.4 : 0.2), c.z], fov: (wide ? 52 : 46) / Math.sqrt(best?.f || 1) };
}

// two-shot dari balik bahu: bahu tokoh A di tepi frame, wajah B terlihat
export function solveOts(L, heads, first) {
  const names = Object.keys(heads); if (first && names.includes(first)) names.sort((x) => (x === first ? 1 : -1));
  const [x0, x1, z0, z1] = L.bounds;
  for (const [an, bn] of [[names[0], names[1]], [names[1], names[0]]]) {
    const A = heads[an], B = heads[bn];
    if (Math.cos(A.rot - B.rot) > 0.5) return null; // berdampingan, bukan berhadapan
    const dx = A.x - B.x, dz = A.z - B.z, len = Math.hypot(dx, dz) || 1, ux = dx / len, uz = dz / len;
    for (const sgn of [1, -1]) {
      const cx = A.x + ux * 2.4 + -uz * sgn * 1.35, cz = A.z + uz * 2.4 + ux * sgn * 1.35;
      if (cx < x0 || cx > x1 || cz < z0 || cz > z1 || blocked(L, cx, cz)) continue;
      return { pos: [cx, Math.max(A.y, B.y) + 0.3, cz], look: [B.x + ux * 0.4, B.y - 0.2, B.z + uz * 0.4], fov: 44 };
    }
  }
  return null;
}

// ---------- properti yang bisa dipegang / berpindah tangan
function kertasProp() {
  const c = document.createElement('canvas'); c.width = 128; c.height = 170; const x = c.getContext('2d');
  x.fillStyle = '#f7f1e1'; x.fillRect(0, 0, 128, 170); x.fillStyle = '#7a7aa0'; for (let i = 0; i < 7; i++) x.fillRect(14, 22 + i * 20, 100 - (i % 3) * 18, 5);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.48), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), side: THREE.DoubleSide }));
  m.userData.outlineParameters = { visible: false }; const g = new THREE.Group(); g.add(m); return g;
}
function makeProp(kind) {
  if (kind === 'piala') { const g = piala(); g.userData.off = [[0.15, -0.05, 0.12], [Math.PI / 2 - 0.4, 0, 0]]; return g; }
  if (kind === 'cat') { const g = kalengCat(); g.userData.off = [[0.05, -0.12, 0.1], [Math.PI / 2 - 0.4, 0, 0]]; return g; }
  if (kind === 'mic') { const g = mikrofon(); g.userData.off = [[0.08, -0.05, 0.12], [0, 0, 0.5]]; return g; }
  if (kind === 'pulpen') { const g = pulpen(); g.userData.off = [[0, -0.12, 0.06], [0.4, 0, 0]]; return g; }
  if (kind === 'hp') { const g = phone(); g.userData.off = [[0, -0.12, 0.1], [0, 0, Math.PI]]; return g; }
  const g = kertasProp(); g.userData.off = [[0, -0.2, 0.1], [0, 0, Math.PI]]; return g;
}
function holdProp(c, pr) { const h = c.handOf(-1); if (pr.parent !== h) { h.add(pr); const [p, r] = pr.userData.off; pr.position.set(...p); pr.rotation.set(...r); } }
const AKSI_POSE = {
  game: { ...POSES.hpDua, headX: 0.35 },
  tunjuk: POSES.tunjuk, tunduk: POSES.tunduk, raba: { shR: [-1.3, 0, 0.1], elR: -0.3, shL: [-1.3, 0, -0.1], elL: -0.3, torsoX: 0.1 },
  intip: { torsoZ: 0.3, headZ: 0.2, torsoX: 0.15 }, ketiduran: { torsoX: 0.55, headX: 0.75, shR: [-0.9, 0, 0.3], elR: -1.6, shL: [-0.9, 0, -0.3], elL: -1.6 }, silang: POSES.silang, tahan: POSES.serahkan, taruh: { shR: [-0.9, 0, 0.15], elR: -0.5, torsoX: 0.25, headX: 0.3 }, baca: { ...POSES.hpDua, headX: 0.42 }, bawa: POSES.bawa, serahkan: POSES.serahkan,
};

// ---------- foto cetak (polaroid) dengan gambar sederhana sesuai keterangan
function gambarFoto(x, w, h, cap) {
  const c = (cap || '').toLowerCase();
  const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#bfe0f5'); g.addColorStop(1, '#eef6fb'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.fillStyle = c.includes('lapangan') ? '#8cc56a' : '#d9cdb6'; x.fillRect(0, h * 0.62, w, h * 0.38);
  if (c.includes('kantin')) { x.fillStyle = '#c0392b'; x.fillRect(w * 0.05, h * 0.25, w * 0.9, h * 0.1); x.fillStyle = '#f3e2c2'; x.fillRect(w * 0.08, h * 0.35, w * 0.84, h * 0.3); }
  if (c.includes('tidak ada')) { x.strokeStyle = '#e74c3c'; x.lineWidth = w * 0.04; x.beginPath(); x.arc(w * 0.5, h * 0.55, w * 0.2, 0, Math.PI * 2); x.moveTo(w * 0.36, h * 0.69); x.lineTo(w * 0.64, h * 0.41); x.stroke(); }
  if (c.includes('sampah') || c.includes('penuh') || c.includes('kantin')) {
    x.fillStyle = '#2e7d4f'; x.fillRect(w * 0.38, h * 0.45, w * 0.24, h * 0.32); x.fillStyle = '#245f3c'; x.fillRect(w * 0.35, h * 0.42, w * 0.3, h * 0.05);
    if (c.includes('penuh')) { ['#f39c12', '#3498db', '#e74c3c', '#ecf0f1'].forEach((col, i) => { x.fillStyle = col; x.beginPath(); x.arc(w * (0.42 + i * 0.05), h * 0.41, w * 0.045, 0, Math.PI * 2); x.fill(); }); x.fillStyle = '#ecf0f1'; x.fillRect(w * 0.25, h * 0.74, w * 0.08, h * 0.04); x.fillRect(w * 0.66, h * 0.76, w * 0.07, h * 0.03); }
  }
  if (!/(sampah|kantin|lapangan|penuh|tidak ada)/.test(c)) { x.fillStyle = '#c98a52'; [0.3, 0.5, 0.7].forEach(f => { x.beginPath(); x.arc(w * f, h * 0.52, w * 0.08, 0, Math.PI * 2); x.fill(); x.fillRect(w * f - w * 0.07, h * 0.6, w * 0.14, h * 0.2); }); }
}
function drawFoto(x, caps, lt) {
  const list = caps.length ? caps : ['', '', ''];
  const a = Math.min(1, lt / 0.4); x.save(); x.globalAlpha = a; x.fillStyle = 'rgba(0,0,0,0.35)'; x.fillRect(0, 0, 720, 1280);
  list.slice(0, 3).forEach((cap, i) => {
    const k = Math.max(0, Math.min(1, (lt - i * 0.35) / 0.3)); if (k <= 0) return;
    x.save(); x.translate(360 + (i - (Math.min(3, list.length) - 1) / 2) * 150, 470 + i * 60 + (1 - k) * 60); x.rotate((i - 1) * 0.09);
    x.shadowColor = 'rgba(0,0,0,0.45)'; x.shadowBlur = 26; x.fillStyle = '#fbfaf6'; x.fillRect(-170, -200, 340, 400); x.shadowBlur = 0;
    x.save(); x.translate(-150, -180); gambarFoto(x, 300, 290, cap); x.restore();
    x.fillStyle = '#2b2b5a'; x.font = 'italic 600 24px Nunito'; x.textAlign = 'center'; x.textBaseline = 'middle';
    const words = cap.split(' '); let line = '', yy = 145; for (const wd of words) { const t2 = line ? line + ' ' + wd : wd; if (x.measureText(t2).width > 300) { x.fillText(line, 0, yy); yy += 28; line = wd; } else line = t2; } x.fillText(line, 0, yy);
    x.restore();
  });
  x.restore();
}

// ---------- shot dari data
// d: { loc, cast:{slot:key}, cam:'cu:aldo'|'mcu:aldo'|'dua'|'lebar'|'hp', who (bicara), expr:{key:expr}, pose:{key:pose}, talk:[[a,b,key]], phone:{...} }
export function autoShot(d) {
  if (d.cam === 'hp') return { t0: d.t0, t1: d.t1, build: (S) => phoneShot(S, d) };
  return {
    t0: d.t0, t1: d.t1, flashIn: d.flash ? 0.2 : 0,
    build(S) {
      const L = LOKASI[d.loc] || LOKASI.kelas;
      SETS[L.set](S.scene, L.setOpts || {});
      const pintu = S.scene.getObjectByName('pintu'); let P = null, N = null;
      { const pr = S.scene.getObjectByName('piringPisang'); if (pr && Object.values(d.pose || {}).includes('geserPiring')) S.scene.userData.geser = d.tl ? d.tl : [d.t0, d.t1]; else if (pr) S.scene.userData.geser = Object.values(d.pose || {}).includes('pisang') || d.piringTengah ? [-1, 0] : null; }
      { const kt = S.scene.getObjectByName('kantong'); if (kt && d.loc === 'warungReda' && d.cast?.dudukKanan !== 'stefan') kt.visible = false; }
      { const pv = Object.values(d.pose || {}); const A0 = d.tl ? d.tl[0] : d.t0, B0 = d.tl ? d.tl[1] : d.t1; S.scene.userData.datang = pv.includes('datang1') ? { a: A0 + 0.3, b: B0, u0: 0, u1: 0.62 } : pv.includes('datang2') ? { a: A0, b: B0 - 1.2, u0: 0.62, u1: 1 } : null; }
      if (Object.values(d.pose || {}).includes('melaju')) S.scene.userData.melaju = d.tl ? d.tl[0] + (d.tl[1] - d.tl[0]) * 0.3 : d.t0 + 0.6; else if (S.scene.userData) S.scene.userData.melaju = null;
      if (pintu?.userData.leaf && Object.values(d.pose || {}).includes('ketuk')) pintu.userData.leaf.rotation.y = -1.35; // mengetuk pintu yang terbuka
      if (pintu) { P = pintu.position.clone(); N = new THREE.Vector3(Math.sin(pintu.rotation.y), 0, Math.cos(pintu.rotation.y)); }
      const GURU = ['eko', 'agus', 'wali', 'crispin', 'almis', 'guru'];
      const duduk = L.seats && !d.berdiri; let seatI = 0;
      const chars = {}, heads = {}, kosong = [];
      const pn = Object.keys(d.cast || {}).filter(k => /^p\d+$/.test(k)).length;
      if (L.kerumunan) for (let i = 0; i < 14; i++) { const c = (i % 2 ? CAST.siswi : CAST.siswa)(i * 7 + 3); S.add(c, [-6 + (i % 7) * 2 + (i > 6 ? 1 : 0), 0, -4.2 - (i > 6 ? 1.3 : 0)], 0); c.act(POSES.berdiri, 'senyum', 0, false, i); }
      if (L.kerumunanAula) [[-3.2, -2.6], [-4.4, -3.1], [-5.7, -2.2], [-3.7, -0.9], [-6.9, -3.3], [-5.0, -0.5], [-7.7, -1.3], [-2.7, 1.8], [-6.3, 1.1], [-4.0, 2.9],
        [3.0, -2.8], [4.3, -2.1], [5.6, -3.2], [3.8, -0.7], [6.9, -2.0], [5.1, 0.3], [7.8, -0.5], [2.9, 2.0], [6.4, 1.8], [4.3, 3.1]].forEach(([x, z], i) => { // murid menunggu di luar aula, menghadap pintu
        const c = (i % 2 ? CAST.siswi : CAST.siswa)(i * 7 + 3); S.add(c, [x, 0, z], Math.atan2(-x, -4.9 - z) + ((i * 37) % 7 - 3) * 0.12); c.act(POSES.berdiri, ['netral', 'fokus', 'senyum'][i % 3], 0.3 + i, false, i); });
      for (const [slot, key] of Object.entries(d.cast || {})) {
        let s = L.slot[slot];
        if (!s && /^p\d+$/.test(slot) && duduk) { const nm0 = key.split('#')[0]; if (GURU.includes(nm0)) s = [1.7, -4.3, -0.35, false]; else { const se = L.seats[seatI++ % L.seats.length]; s = [se[0], se[1], Math.PI, true]; } }
        if (!s && /^p\d+$/.test(slot)) { const i = +slot.slice(1) - 1, off = i - (pn - 1) / 2, c0 = L.center || [0, 0]; s = [c0[0] + off * 1.05, c0[1] + Math.abs(off) * 0.25, -off * 0.12, false]; }
        if (!s) continue;
        if (key === 'kosong' || key === '-') { kosong.push([s[0], s[1]]); continue; } // kursi sengaja dibiarkan kosong (tidak diisi figuran)
        if (Array.isArray(s) && s[5]) { d.pose = d.pose || {}; d.pose[key.split('#')[0]] ??= s[5]; } // pose bawaan slot (duduk di tangga, dsb.)
        if (!Array.isArray(s)) { // naik motor: tokoh jadi anak dari objek motor
          const m = S.scene.getObjectByName(s.motor); if (!m) continue;
          const c = castMake(key, d.loc); const name = key.split('#')[0]; m.add(c.root); c.root.position.set(s.lx, s.ly, 0); c.root.rotation.y = Math.PI / 2;
          chars[name] = { c, sit: false, ride: s.pose }; m.updateMatrixWorld(true); const wp = new THREE.Vector3(); c.root.getWorldPosition(wp);
          heads[name] = { x: wp.x, y: wp.y + 1.85, z: wp.z, rot: m.rotation.y + Math.PI / 2 };
          if ((d.helm || []).includes(name)) { const h = helm(['#2c3e50', '#c0392b', '#f1c40f', '#2980b9', '#7f8c8d'][Object.keys(chars).length % 5]); h.position.y = 0.42; c.head.add(h); c.userData = { helm: h }; }
          if (/^(hp|game)/.test(d.pose?.[name] || '')) { const ph = phone(); c.handOf(-1).add(ph); ph.position.set(0, -0.12, 0.1); ph.rotation.set(0, 0, Math.PI); }
          continue;
        }
        const c = castMake(key, d.loc); const name = key.split('#')[0];
        S.add(c, [s[0], 0, s[1]], s[2]); chars[name] = { c, sit: s[3] }; if (s[4]) c.root.position.y = s[4];
        if (d.pose?.[name] === 'gitar') { pasangGitar(c); }
        if (d.pose?.[name] === 'gitarBerdiri') pasangGitar(c, POSES.gitarBerdiri, gitarListrik('#c0392b'));
        if (d.pose?.[name] === 'bass') pasangGitar(c, POSES.gitarBerdiri, gitarListrik('#2c3e50', true));
        if (d.pose?.[name] === 'drum') for (const sd of [-1, 1]) { const st = stik(); c.handOf(sd).add(st); st.position.set(0, -0.1, 0.12); st.rotation.set(1.2, 0, 0); }
        if (/^(micDua|gemetar)$/.test(d.pose?.[name] || '')) { const mc = mikrofon(); c.handOf(-1).add(mc); mc.position.set(0.08, -0.05, 0.12); mc.rotation.set(0, 0, 0.5); }
        if (d.pose?.[name] === 'bawaGitar') { const gt = gitar(); c.handOf(-1).add(gt); gt.position.set(0.05, -0.55, 0.15); gt.rotation.set(0.1, 0, Math.PI); }
        if (d.pose?.[name] === 'ukulele') { const u = pasangGitar(c, POSES.gitar, ukulele()); u.position.z += 0.13; u.position.y -= 0.04; }
        if (d.pose?.[name] === 'akustikBerdiri') pasangGitar(c, POSES.akustikBerdiri, gitar());
        if (d.pose?.[name] === 'sodorMic') { const mc = mikrofon(); c.handOf(-1).add(mc); mc.position.set(0.05, -0.12, 0.1); mc.rotation.set(1.3, 0, 0); }
        if (d.pose?.[name] === 'angkat') { const a = ampli(0.55, 0.5); a.position.set(0, 0.05, 0.62); c.torso.add(a); }
        if (d.pose?.[name] === 'senter') { const ph = phone(); c.handOf(-1).add(ph); ph.position.set(0, -0.12, 0.1); ph.rotation.set(0, 0, Math.PI); ph.draw(x => { x.fillStyle = '#222'; x.fillRect(0, 0, 400, 800); });
          const gl = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), new THREE.MeshBasicMaterial({ color: '#fffbe6' })); gl.position.set(0, -0.2, -0.03); ph.add(gl);
          const halo = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), new THREE.MeshBasicMaterial({ color: '#fff3b0', transparent: true, opacity: 0.35, depthWrite: false })); halo.position.copy(gl.position); ph.add(halo); }
        if (d.pose?.[name] === 'mic') { const mc = mikrofon(); c.handOf(-1).add(mc); mc.position.set(0, -0.1, 0.1); }
        if (d.pose?.[name] === 'ringlight') { const ph = phone(); c.handOf(-1).add(ph); ph.position.set(0, -0.12, 0.1); ph.rotation.set(0, 0, Math.PI); const rl = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.03, 8, 20), new THREE.MeshBasicMaterial({ color: '#fffbe0' })); rl.position.set(0, 0.32, 0); ph.add(rl); }
        if (d.pose?.[name] === 'selebaran') { const kp = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.4), new THREE.MeshBasicMaterial({ color: '#ffe066', side: THREE.DoubleSide })); c.handOf(-1).add(kp); kp.position.set(0, -0.2, 0.1); }
        if (/^roti|^bukaRoti|>roti/.test(d.pose?.[name] || '')) { const r = roti(); r.name = 'rotiTangan'; c.handOf(-1).add(r); r.position.set(0.02, -0.17, 0.12); r.rotation.set(0.3, 0, 0); if (d.pose[name] !== 'bukaRoti') r.getObjectByName('bungkusRoti').visible = false; }
        if (/^(tulis|coret|tintaHabis|serahPulpen)/.test(d.pose?.[name] || '')) { const pn = pulpen(); c.handOf(-1).add(pn); pn.position.set(0, -0.12, 0.06); pn.rotation.set(0.4, 0, 0); }
        if (d.cast?.ujian && !GURU.includes(name) && d.loc.startsWith('kelas') && c.root.position.z > -3) { // lembar soal + lembar jawaban di meja tiap peserta ujian
          const rt = c.root, fx = Math.sin(rt.rotation.y), fz = Math.cos(rt.rotation.y);
          for (const [dx, col, nm] of [[-0.17, '#fbfbf5', 'soal'], [0.16, '#fdfdf8', 'jawab']]) { const sh = box(0.3, 0.006, 0.42, col, [rt.position.x + fx * 0.52 - fz * dx, 1.075, rt.position.z + fz * 0.52 + fx * dx], { rot: [0, rt.rotation.y + (nm === 'soal' ? 0.12 : -0.05), 0] }); S.scene.add(sh);
            for (let i = 0; i < 6; i++) { const ln = box(0.22, 0.002, 0.012, nm === 'soal' ? '#555' : '#1f3a93', [0, 0.004, -0.15 + i * 0.05], { cast: false }); sh.add(ln); } } }
        if (/^(bukuTerbuka|tutupBuku|bukuTutup)$/.test(d.pose?.[name] || '') || (d.loc === 'kamarKembali' && /^(ambilBuku|tulis|balikSatu|rapikanKamera|hadapKamera)$/.test(d.pose?.[name] || ''))) { // buku di meja depan tokoh; tutupBuku = sampul menutup selama shot
          const bg = new THREE.Group(), piv = new THREE.Group(); bg.add(box(0.2, 0.025, 0.28, '#fdfdf5', [0.1, 0, 0])); bg.add(box(0.21, 0.012, 0.29, '#2d7dd2', [0.1, -0.015, 0]));
          piv.add(box(0.2, 0.025, 0.28, '#fdfdf5', [-0.1, 0, 0])); piv.add(box(0.21, 0.012, 0.29, '#2d7dd2', [-0.1, -0.015, 0])); for (let i = 0; i < 4; i++) piv.add(box(0.14, 0.003, 0.012, '#888', [-0.1, 0.014, -0.08 + i * 0.05])); bg.add(piv);
          const rt = c.root; bg.position.set(rt.position.x + Math.sin(rt.rotation.y) * 0.5, 1.09, rt.position.z + Math.cos(rt.rotation.y) * 0.5); bg.rotation.y = rt.rotation.y; S.scene.add(bg);
          if (d.loc === 'kamarKembali') { bg.position.y = 0.985; bg.position.x += 0.14; } // buku sedikit ke arah tangan kanan (menulis)
          bg.userData = { piv, mode: d.pose[name], home: bg.position.clone(), homeR: bg.rotation.y }; c.userData = { ...(c.userData || {}), buku: bg }; }
        if (d.pose?.[name] === 'taruhBerkas') { const bk = new THREE.Group(); for (let i = 0; i < 4; i++) bk.add(box(0.34, 0.05, 0.26, ['#f2f2f2', '#f7e08a', '#a8d0f0', '#f2f2f2'][i], [0, i * 0.05, 0])); c.handOf(1).add(bk); bk.position.set(0, -0.2, 0.05); bk.name = 'berkasTangan'; const bb = S.scene.getObjectByName('berkasBangku'); if (bb) bb.visible = false; }
        if (/^botol|>botol/.test(d.pose?.[name] || '')) { const b = botol(); c.handOf(-1).add(b); b.position.set(0, -0.14, 0.06); }
        if (/^(menu|bacaMenu)$/.test(d.pose?.[name] || '')) { const mn = new THREE.Group(); mn.add(box(0.34, 0.44, 0.03, '#7a1f1f', [0, 0, 0])); mn.add(box(0.3, 0.4, 0.012, '#fbf3e0', [0, 0, 0.02])); c.handOf(-1).add(mn); mn.position.set(0.1, -0.2, 0.12); mn.rotation.set(-0.5, 0, 0.3); }
        if (/^(catat)$/.test(d.pose?.[name] || '')) { const nb = box(0.16, 0.22, 0.02, '#f4f4f4', [0, -0.15, 0.06]); c.handOf(1).add(nb); const pn = pulpen(); c.handOf(-1).add(pn); pn.position.set(0, -0.12, 0.06); }
        if (d.pose?.[name] === 'fotoJongkok' || d.pose?.[name] === 'potret') { const ph = phone(); c.handOf(-1).add(ph); ph.position.set(0, -0.12, 0.1); ph.rotation.set(0, Math.PI, Math.PI); }
        if (d.pose?.[name] === 'duaBotol') for (const sd of [-1, 1]) { const b = botol(); c.handOf(sd).add(b); b.position.set(0, -0.14, 0.06); }
        if (d.pose?.[name] === 'pisang') { const p2 = box(0.15, 0.04, 0.06, '#d9902a', [0, -0.15, 0.06], { round: 0.02 }); c.handOf(-1).add(p2); }
        if (/^(uang|serahUang|terimaUang)$/.test(d.pose?.[name] || '')) { const ug = new THREE.Group(); for (let i = 0; i < 3; i++) ug.add(box(0.16, 0.08, 0.01, ['#4a9be0', '#5bae6b', '#4a9be0'][i], [i * 0.01, i * 0.005, i * 0.004])); c.handOf(-1).add(ug); ug.position.set(0, -0.15, 0.07); }
        if (/^(dompet)$/.test(d.pose?.[name] || '')) { const dp = new THREE.Group(); dp.add(box(0.2, 0.12, 0.04, '#5a3420', [0, 0, 0], { round: 0.01 })); dp.add(box(0.16, 0.06, 0.01, '#5bae6b', [0, 0.06, 0])); c.handOf(-1).add(dp); dp.position.set(0, -0.14, 0.08); }
        if (/^(bukaStruk)$/.test(d.pose?.[name] || '')) { const mp = new THREE.Group(); mp.add(box(0.26, 0.36, 0.015, '#1d1d1d', [0, 0, 0])); mp.add(box(0.2, 0.3, 0.004, '#fbfbf5', [0, 0, 0.01])); c.handOf(-1).add(mp); mp.position.set(0, -0.22, 0.1); mp.rotation.set(-0.9, 0, 0); const ms = S.scene.getObjectByName('mapStruk'); if (ms) ms.visible = false; }
        if (d.pose?.[name] === 'bawaKantong') { const kb = new THREE.Group(); kb.add(box(0.32, 0.3, 0.2, '#f4f4f4', [0, -0.3, 0.02], { round: 0.05 })); c.handOf(-1).add(kb); }
        if (/^(teh|duaGelas|tehPegang)$/.test(d.pose?.[name] || '')) { for (const sd of d.pose[name] === 'duaGelas' ? [-1, 1] : [-1]) { const gl2 = glass('#b5651d'); c.handOf(sd).add(gl2); gl2.position.set(0, -0.2, 0.05);
            for (let i = 0; i < 3; i++) { const uap = new THREE.Mesh(new THREE.SphereGeometry(0.035 + i * 0.012, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.28 - i * 0.06, depthWrite: false })); uap.position.set(Math.sin(i) * 0.03, 0.18 + i * 0.09, 0); gl2.add(uap); } } }
        if (d.pose?.[name] === 'tehOld') { const gl = glass('#b5651d'); c.handOf(-1).add(gl); gl.position.set(0, -0.2, 0.05); }
        if (d.pose?.[name] === 'perbaiki') { const kp = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.32, 0.05), new THREE.MeshToonMaterial({ color: '#9aa0a6' })); kp.position.set(0, -0.2, 0.05); c.handOf(-1).add(kp); }
        if ((d.helm || []).includes(name)) { const h = helm('#c0392b'); h.position.y = 0.42; c.head.add(h); c.userData = { helm: h }; }
        heads[name] = { x: s[0], y: headY(s[3]) + (s[4] || 0) - (d.pose?.[name] === 'pelukLutut' ? 0.3 : d.pose?.[name] === 'dudukTangga' ? 0.16 : d.loc === 'danau' && /^(lesehan|tataTikar|geser|jauh|tepukTikar|tatapCelah|tahanLengan|tertahan|mauBerdiri|dudukZahra)/.test(d.pose?.[name] || s[5] || '') ? 0.57 : 0), z: s[1], rot: s[2] };
        if (/^(piala|cat)/.test(d.pose?.[name] || '')) { const pr = d.pose[name] === 'piala' ? piala() : kalengCat(); c.handOf(-1).add(pr); pr.position.set(0.18, -0.05, 0.12); pr.rotation.set(Math.PI / 2 - 0.4, 0, 0); }
        if (/^(hp|telepon|game|rebahHp|sodorHp|kunciHp)/.test(d.pose?.[name] || '')) { const ph = phone(); c.handOf(-1).add(ph); ph.position.set(0, -0.12, 0.1); ph.rotation.set(0, 0, Math.PI);
          ph.draw(x => drawChat(x, { title: 'Chat', messages: [{ text: '...' }] })); ph.name = 'hpTangan';
          if (/^(hp|kunciHp)/.test(d.pose[name]) && /kamarHujan|kamarReda/.test(d.loc)) { const gl = new THREE.PointLight('#a9c8ff', 0.9, 1.8, 1.5); gl.name = 'cahayaHp'; gl.position.set(0, -0.1, 0.3); ph.add(gl); }
          if (d.pose[name] === 'rebahHp') { const gl = new THREE.PointLight('#a9c8ff', 0.7, 1.6, 1.5); gl.position.set(0, -0.2, 0.25); ph.add(gl); } }
      }
      const extraHeads = [];
      if (d.cast?.laptop && chars[d.cast.laptop]) { // laptop di meja tokoh (header naskah: laptop=nama), layar berisi slide presentasi
        const r = chars[d.cast.laptop].c.root, lp = new THREE.Group(); lp.add(new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.03, 0.42), new THREE.MeshToonMaterial({ color: '#9aa0a6' })));
        const cv = document.createElement('canvas'); cv.width = 512; cv.height = 320; const x = cv.getContext('2d');
        x.fillStyle = '#f7f9fc'; x.fillRect(0, 0, 512, 320); x.fillStyle = '#2d5d8a'; x.fillRect(0, 0, 512, 64); x.fillStyle = '#fff'; x.font = '800 30px Nunito'; x.fillText('PRESENTASI KELOMPOK', 24, 44);
        [[40, 120, '#2d5d8a'], [40, 175, '#888'], [40, 230, '#888']].forEach(([px, py, c2], i) => { x.fillStyle = c2; x.fillRect(px, py, 260 - i * 40, 18); });
        x.fillStyle = '#f1c40f'; x.fillRect(330, 110, 150, 150); x.fillStyle = '#c0392b'; x.font = '900 60px Nunito'; x.fillText('72%', 340, 205);
        const scr = new THREE.Group(); scr.position.set(0, 0.015, -0.2); scr.rotation.x = -0.28; lp.add(scr);
        scr.add(new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.4, 0.02), new THREE.MeshToonMaterial({ color: '#5f656b' }))); scr.children[0].position.y = 0.2;
        const sm = new THREE.Mesh(new THREE.PlaneGeometry(0.57, 0.35), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv) })); sm.position.set(0, 0.2, 0.012); scr.add(sm);
        lp.position.set(r.position.x, 1.075, r.position.z - 0.62); lp.rotation.y = r.rotation.y + Math.PI; S.scene.add(lp);
      }
      if (L.seats && !d.sepi) {
        const taken = Object.values(chars).map(o => [o.c.root.position.x, o.c.root.position.z]).concat(kosong);
        L.seats.forEach(([sx, sz], i) => {
          if (taken.some(([x2, z2]) => Math.hypot(x2 - sx, z2 - sz) < 0.4)) return;
          const c = (i % 2 ? CAST.siswi : CAST.siswa)(i * 5 + 1, { name: null }); S.add(c, [sx, 0, sz], Math.PI);
          c.act(combine(POSES.duduk, Object.values(d.pose || {}).some(v => /^tepuk(Tangan|Hp)$/.test(v)) ? POSES.tepukTangan : i % 3 ? POSES.tanganMeja : {}), ['netral', 'fokus', 'senyum'][i % 3], 0.3 + i, false, i); extraHeads.push({ x: sx, y: 1.73, z: sz, rot: Math.PI });
        });
      }
      if (L.ortuDuduk && !d.sepi) { // orang tua/wali duduk di kursi aula (figuran dewasa)
        const taken = Object.values(chars).map(o => [o.c.root.position.x, o.c.root.position.z]), tp = Object.values(d.pose || {}).some(v => /^tepuk(Tangan|Hp)$/.test(v));
        L.ortuDuduk.forEach(([sx, sz], i) => {
          if (taken.some(([x2, z2]) => Math.hypot(x2 - sx, z2 - sz) < 0.4)) return;
          const bj = ['#8a4b6b', '#3d6b8a', '#6b7a3d', '#a0522d', '#5a4a8a', '#2e7d6b', '#8a6b3d', '#4a5a6b'][(i * 5) % 8], kl = ['#c48550', '#b67b48', '#d8a878', '#a96f3d'][i % 4];
          const c = i % 2 === 0 ? CAST.ibu({ apron: null, shirt: bj, sleeve: bj, skirt: '#3e3e4a', skin: kl, hair: ['#2e211a', '#1c1410', '#4a3a2a'][i % 3], blinkSeed: i * 0.61 })
            : CAST.wali({ shirt: bj, skin: kl, hair: ['#3a3530', '#555049', '#1c1410'][i % 3], mustache: i % 3 === 1, glasses: i % 4 === 1, blinkSeed: i * 0.43 });
          S.add(c, [sx, 0, sz], Math.PI); c.act(combine(POSES.duduk, tp ? POSES.tepukTangan : {}), ['senyum', 'netral', 'fokus'][i % 3], 0.3 + i, false, i); extraHeads.push({ x: sx, y: 1.73, z: sz, rot: Math.PI });
        });
      }
      const props = {}, bags = {};
      for (const [name, kindP] of Object.entries(d.hold || {})) if (chars[name]) { props[name] = makeProp(kindP); props[name].userData.kind = kindP; holdProp(chars[name].c, props[name]); }
      for (const a of d.acts || []) {
        if (!chars[a.who]) continue;
        if (a.a === 'bukaTas') { const b = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.45, 0.22), new THREE.MeshToonMaterial({ color: '#34495e' })); b.position.set(0, 0.2, 0.42); chars[a.who].c.torso.add(b); bags[a.who] = b; b.visible = false; }
        if ((a.a === 'bukaTas' || a.a === 'beri' || a.a === 'baca') && !props[a.who]) { props[a.who] = makeProp(a.prop || 'kertas'); props[a.who].userData.kind = a.prop || 'kertas'; props[a.who].visible = false; }
      }
      const base = {}; for (const [n, { c }] of Object.entries(chars)) base[n] = { x: c.root.position.x, z: c.root.position.z, r: c.root.rotation.y };
      if (/:pelayan$/.test(d.cam || '') && !(d.talk || []).some(x => x[2] === 'pelayan')) d.cam = 'dua'; // figuran yang tidak bicara bukan subjek close-up
      const [kind, who] = (d.cam || 'dua').split(':');
      let cam;
      if (L.kam?.[d.cam]) cam = typeof L.kam[d.cam] === 'function' ? L.kam[d.cam](heads) : L.kam[d.cam];
      else if (d.loc === 'aulaDalam' && kind === 'dua') { const xs = Object.values(heads).filter(h => Math.abs(h.z + 2.4) < 0.6).map(h => h.x); // barisan depan dari lorong kursi (penonton di latar depan), atau wajah orang tua dari depan
        cam = xs.length ? { pos: [0, 3.3, 3.4], look: [(Math.min(...xs) + Math.max(...xs)) / 2, 1.5, -2.3], fov: 74 } : { pos: [-0.6, 2.9, -2.6], look: [2.6, 1.3, 2.2], fov: 62 }; }
      else if (d.loc === 'aulaDalam' && (kind === 'cu' || kind === 'mcu') && heads[who] && Math.abs(heads[who].z + 2.4) < 0.6) { const h = heads[who]; cam = { pos: [h.x + 0.4, 2.45, Math.min(0.15, h.z + 2.4)], look: [h.x, h.y - (kind === 'cu' ? 0.15 : 0.35), h.z], fov: kind === 'cu' ? 58 : 64 }; } // barisan depan aula
      else if (d.cast?.ujian && (kind === 'cu' || kind === 'mcu') && heads[who] && heads[who].z > -3) { // kelas ujian penuh: kamera dari lorong bangku, agak tinggi, tidak terhalang kepala murid lain
        const h = heads[who], sg = h.x < 0 ? -1 : 1, depan = h.z < -1;
        cam = { pos: [h.x + sg * 1.1, depan ? 1.95 : 2.0, h.z - (depan ? 2.1 : 2.45)], look: [h.x, h.y - (kind === 'cu' ? 0.2 : 0.4), h.z], fov: kind === 'cu' ? 40 : 52 }; }
      else if (d.cast?.ujian && kind === 'dua' && heads.aldo && heads.gelly) { const cx = (heads.aldo.x + heads.gelly.x) / 2, cz = heads.aldo.z; cam = { pos: [cx + 0.15, 2.75, cz - 2.5], look: [cx, 1.25, cz], fov: 54 }; }
      else if (d.loc.startsWith('restoran') && (kind === 'cu' || kind === 'mcu') && heads[who] && Math.abs(heads[who].z + 3) < 1) { // meja makan berempat: kamera dari balik bahu teman di seberang
        const h = heads[who], cx = -0.6, near = h.z > -3; cam = { pos: [cx - (h.x - cx) * 0.4, 2.0, near ? -4.4 : -1.6], look: [h.x, h.y - 0.1, h.z], fov: kind === 'cu' ? 36 : 46 }; }
      else if (d.loc.startsWith('restoran') && kind === 'dua') cam = L.lebarCam;
      else if (d.loc === 'kamarHarita' && (kind === 'cu' || kind === 'mcu') && who === 'aldo') cam = kind === 'cu' ? { pos: [0.6, 1.6, -3.6], look: [-1.45, 1.35, -2.35], fov: 52 } : { pos: [0.9, 1.7, -3.8], look: [-1.45, 1.1, -2.35], fov: 64 }; // meja belajar menempel dinding: kamera dari samping meja, wajah 3/4
      else if (d.loc === 'kamarHarita' && kind === 'dua') cam = { pos: [-3.3, 1.95, 0.9], look: [-0.85, 1.1, -2.2], fov: 56 };
      else if (d.loc === 'kamarHaritaHadap' && kind === 'dua') cam = { pos: [-3.4, 1.75, 0.6], look: [-0.6, 1.1, -1.6], fov: 54 };
      else if (d.loc === 'panggungSekolah' && kind === 'dua') cam = { pos: [0, 1.85, 6.2], look: [0, 1.6, 1.3], fov: 44 };
      else if (d.loc === 'panggungSekolah' && (kind === 'cu' || kind === 'mcu') && heads[who]) { const h = heads[who]; cam = { pos: [h.x * 0.6, h.y + 0.05, h.z + (kind === 'cu' ? 5.2 : 6.6)], look: [h.x, h.y - (kind === 'cu' ? 0.25 : 0.5), h.z], fov: kind === 'cu' ? 34 : 40 }; }
      else if (d.loc === 'panggungSekolah' && kind === 'baris') { cam = { pos: [-2.6, 3.3, 9.0], look: [-1.8, 2.7, -0.4], fov: 44 }; d.camEnd = { pos: [2.6, 3.3, 9.0], look: [1.8, 2.7, -0.4], fov: 44 }; }
      else if (d.loc === 'kamarKembali' && (kind === 'cu' || kind === 'mcu') && who === 'aldo' && heads.aldo) { const h = heads.aldo; cam = d.pose?.aldo === 'tulis' ? { pos: [-1.4, h.y + 0.35, -3.92], look: [-1.5, h.y - 0.6, -2.6], fov: 82 } : kind === 'cu' ? { pos: [-1.45, h.y + 0.2, -3.92], look: [-1.5, h.y - 0.22, -2.5], fov: 62 } : { pos: [-1.35, h.y + 0.15, -3.92], look: [-1.42, h.y - 0.55, -2.5], fov: 76 }; } // dari arah kamera rekam di meja (wajah depan)
      else if (d.loc === 'kamarKembali' && (kind === 'cu' || kind === 'mcu') && who === 'gelly' && heads.gelly) { const h = heads.gelly; cam = { pos: [-1.3, h.y + 0.15, -3.9], look: [h.x, h.y - (kind === 'cu' ? 0.18 : 0.45), h.z], fov: kind === 'cu' ? 70 : 80 }; }
      else if (d.loc === 'kamarKembali' && kind === 'dua') cam = d.pose?.gelly === 'geserKursi' ? { pos: [-0.55, 2.0, -3.92], look: [-0.45, 1.3, -2.2], fov: 76 } : { pos: [-0.98, 2.05, -3.92], look: [-1.0, 1.3, -2.45], fov: 80 };
      else if (d.loc === 'minimarket' && kind === 'dua') cam = { pos: [-0.9, 2.2, -2.3], look: [1.7, 1.45, 0.8], fov: 52 };
      else if (d.loc === 'kelas' && (kind === 'cu' || kind === 'mcu') && d.cast?.depanMeja === who && heads[who]) { const h = heads[who]; cam = { pos: [h.x + 0.3, h.y + 0.9, kind === 'cu' ? -1.2 : -0.9], look: [h.x, h.y - (kind === 'cu' ? 0.2 : 0.45), h.z], fov: kind === 'cu' ? 48 : 56 }; } // teman berdiri di depan meja, kamera dari atas meja
      else if (d.loc === 'kelas' && (kind === 'cu' || kind === 'mcu') && (d.cast?.sampingAldo === who || d.cast?.sampingGelly === who) && heads[who]) { const h = heads[who], r = h.rot + (h.x < 0 ? 0.6 : -0.6), ds = kind === 'cu' ? 2.4 : 2.9; cam = { pos: [h.x + Math.sin(r) * ds, h.y + 0.85, h.z + Math.cos(r) * ds], look: [h.x, h.y - (kind === 'cu' ? 0.15 : 0.4), h.z], fov: kind === 'cu' ? 46 : 56 }; } // teman di samping meja
      else if (d.loc === 'kelas' && kind === 'dua' && d.cast?.berdiriKanan && d.cast?.dudukKiri === 'aldo' && d.cast?.dudukKanan === 'gelly' && !d.cast?.sampingAldo) cam = { pos: [0.0, 3.0, -5.5], look: [0.0, 1.1, -1.7], fov: 50 }; // Aldo & Gelly dari depan meja
      else if (d.loc === 'kelas' && kind === 'lebar' && d.cast?.sampingAldo) cam = { pos: [0.0, 3.6, -5.2], look: [0.0, 1.0, -0.8], fov: 66 }; // teman datang dari depan kelas, dilihat dari belakang kanan
      else if (d.loc === 'kelas' && kind === 'mcu' && d.cast?.fotoPonsel === who) cam = { pos: [-1.4, 3.2, 0.2], look: [-0.3, 1.6, -3.8], fov: 50 }; // dari balik bahu: ponsel terangkat, tiga teman di depan
      else if (d.loc === 'kelas' && kind === 'mcu' && d.cast?.kursiStefan === who) cam = { pos: [3.6, 2.6, -3.0], look: [1.0, 0.9, -3.0], fov: 58 }; // mendorong kursi ke samping
      else if (d.loc === 'kelas' && kind === 'lebar' && d.cast?.fotoPonsel) cam = { pos: [-2.4, 2.6, 0.3], look: [-0.1, 1.3, -4.0], fov: 60 }; // berdiri di depan papan tulis
      else if (d.loc === 'kelas' && kind === 'mcu' && (who === 'fotografer' || d.cast?.fotografer === who)) cam = { pos: [2.8, 2.0, -2.95], look: [-0.2, 1.62, -2.75], fov: 54 }; // fotografer dari samping, tiga murid di belakangnya
      else if (d.loc === 'kelas' && kind === 'lebar' && d.cast?.fotoB) cam = { pos: [-1.5, 2.3, -1.0], look: [-0.1, 1.45, -3.8], fov: 72 }; // sudut pandang kamera foto
      else if (d.loc === 'kelas' && kind === 'lebar' && d.cast?.depanB) cam = { pos: [-2.2, 2.65, 0.4], look: [-0.1, 1.2, -3.8], fov: 60 }; // tiga murid berdiri di depan kelas, dilihat dari bangku
      else if (d.loc === 'kelas' && kind === 'mcu' && who === 'aldo' && (d.cast?.salamA1 || d.cast?.salamA2)) { const cx = d.cast.salamA1 ? -0.6 : 0.4; cam = d.cast.salamA1 ? { pos: [-0.55, 2.5, -0.4], look: [cx, 1.25, -3.8], fov: 64 } : { pos: [-0.9, 2.5, -0.6], look: [cx, 1.25, -3.8], fov: 64 }; } // salaman di depan kelas
      else if (d.loc === 'kelas' && kind === 'kedepan' && d.cast?.kursiKananLuar && d.cast.kursiKananLuar !== 'kosong') cam = { pos: [0.4, 2.1, -5.0], look: [1.8, 1.2, -2.0], fov: 60 }; // dari pojok depan kanan: jalur lorong kanan ke depan kelas
      else if (d.loc === 'kelas' && kind === 'lebar' && d.cast?.guruDepan && !d.cast?.ujian) cam = { pos: [-3.2, 2.7, 0.9], look: [0.6, 1.3, -4.0], fov: 55 }; // kelas dari belakang kiri: guru di depan, murid di bangku
      else if (d.loc === 'kelas' && (kind === 'cu' || kind === 'mcu') && GURU.includes(who) && heads[who] && heads[who].z < -3.8) { const h = heads[who], ds = kind === 'cu' ? 2.4 : 3.0; cam = { pos: [1.55, h.y + 0.45, h.z + ds], look: [h.x, h.y - (kind === 'cu' ? 0.2 : 0.45), h.z], fov: kind === 'cu' ? 50 : 56 }; } // guru di depan kelas, kamera dari arah murid
      else if (d.cast?.ujian && kind === 'lebar') cam = { pos: [3.3, 3.0, -4.7], look: [-0.2, 1.15, 0.6], fov: 52 };
      else if ((kind === 'cu' || kind === 'mcu') && heads[who]) cam = solveCam(L, heads, who, kind === 'cu' ? { dist: 3.3, fov: 40, obst: extraHeads } : { dist: 4.3, fov: 46, high: 0.05, obst: extraHeads });
      else if (kind === 'masuk' && L.masukCam && L.masukDulu) cam = L.masukCam;
      else if (kind === 'masuk' && P && heads[who]) { const h = heads[who]; cam = solveGroup(L, { a: { x: P.x + N.x * 0.6, y: 1.9, z: P.z + N.z * 0.6, rot: Math.atan2(h.x - P.x, h.z - P.z) }, b: { ...h, rot: Math.atan2(P.x - h.x, P.z - h.z) } }, true); }
      else if (kind === 'ban') { const m = S.scene.getObjectByName('motor1'); const w = new THREE.Vector3(); (m?.userData.roda[0] || m)?.getWorldPosition(w); cam = { pos: [w.x + 1.4, 1.25, w.z - 2.0], look: [w.x, 0.45, w.z + 0.2], fov: 40 }; }
      else if (kind === 'pengendara') { const m = S.scene.getObjectByName('motorTua'); cam = { pos: [m.position.x - 2.4, 2.05, m.position.z + 1.0], look: [m.position.x, 1.85, m.position.z], fov: 38 }; }
      else if (kind === 'motorTua') { const m = S.scene.getObjectByName('motorTua'); cam = { pos: [m.position.x + 1.2, 1.9, m.position.z + 2.4], look: [m.position.x + 0.7, 1.2, m.position.z], fov: 36 }; }
      else if (kind === 'penonton') cam = { pos: [1.5, 5.2, 19.5], look: [0, 2.6, -5], fov: 34 };
      else if (kind === 'lebar' && L.lebarCam) cam = L.lebarCam;
      else if (kind === 'masuk' && L.masukCam) cam = L.masukCam;
      else if (kind === 'barisDepan') cam = { pos: [0.4, 3.0, -3.0], look: [0, 1.9, 2.2], fov: 56 };
      else if (kind === 'sorot') cam = { pos: [0, 1.6, 3.2], look: [0, 2.7, -4.3], fov: 34 };
      else if (kind === 'drummer' && heads[who]) { const h = heads[who]; cam = { pos: [h.x + 1.3, h.y + 0.75, h.z + 3.0], look: [h.x, h.y - 0.15, h.z], fov: 38 }; }
      else if (kind === 'riding') { cam = { pos: [-1.5, 2.3, 7.5], look: [0.2, 1.3, 0], fov: 42 }; }
      else if (kind === 'laptop') cam = { pos: [0.55, 2.55, -1.25], look: [-1.45, 1.2, -3.4], fov: 30 };
      else if (kind === 'kedepan') cam = { pos: [4.6, 2.9, 1.8], look: [-0.6, 1.2, -2.4], fov: 56 };
      else if (kind === 'rebah') { const h = heads[who] || { x: 2.4, z: -0.2 }; cam = { pos: [h.x - 0.9, 2.85, h.z - 0.75], look: [h.x, 0.95, h.z - 1.95], fov: 40 }; }
      else if (kind === 'mejaBK') cam = { pos: [0.95, 2.15, -0.55], look: [0.05, 1.0, -1.1], fov: 32 };
      else if (kind === 'bkSiswa') cam = { pos: [1.15, 2.0, -2.05], look: [0, 1.45, 0.1], fov: 48 };
      else if (kind === 'hpRekam') cam = { pos: [0.95, 1.1, -0.95], look: [0.2, 0.8, -1.25], fov: 30 };
      else if (kind === 'ukuleleSudut') cam = { pos: [-2.5, 1.15, -2.0], look: [-3.75, 0.6, -3.55], fov: 38 };
      else if (kind === 'kucing') cam = { pos: [0.1, 0.75, 0.7], look: [1.05, 0.15, -0.35], fov: 36 };
      else if (kind === 'bel') cam = { pos: [-2.7, 2.95, -4.2], look: [-3.6, 3.75, -5.85], fov: 34 };
      else if (kind === 'mejaKamar') cam = { pos: [-0.55, 1.55, -2.35], look: [-1.1, 0.98, -3.05], fov: 34 };
      else if (kind === 'wajahJendela') cam = { pos: [-4.3, 2.0, 1.0], look: [-3.55, 1.82, -0.95], fov: 44 };
      else if (kind === 'bukaJendela') cam = { pos: [-3.75, 2.05, 1.9], look: [-3.9, 1.95, -1.0], fov: 52 };
      else if (kind === 'motorLebar') cam = { pos: [5.4, 2.3, 4.8], look: [2.4, 1.2, 0.2], fov: 52 };
      else if (kind === 'motorCu') cam = { pos: [3.9, 1.95, 2.5], look: [2.6, 1.75, 0.45], fov: 42 };
      else if (kind === 'stefanMotor') cam = { pos: [-0.6, 2.3, 5.6], look: [-3.0, 1.2, 0.2], fov: 50 };
      else if (kind === 'stefanMotor2') cam = { pos: [-1.6, 1.85, 0.8], look: [-4.1, 1.75, 0.55], fov: 42 };
      else if (kind === 'parkir') cam = { pos: [6.8, 2.7, 8.0], look: [1.0, 0.9, 2.4], fov: 56 };
      else if (kind === 'jalanTiba') cam = { pos: [2.6, 1.7, 2.4], look: [-7, 1.0, 4.6], fov: 50 };
      else if (kind === 'mejaBuku') cam = { pos: [-1.0, 1.9, -2.2], look: [-1.4, 0.98, -3.3], fov: 40 };
      else if (kind === 'kasirMeja') cam = { pos: [1.25, 1.75, 0.35], look: [2.2, 1.08, -0.3], fov: 40 };
      else if (kind === 'piring') cam = { pos: [-1.85, 1.55, -3.35], look: [-1.45, 0.84, -2.55], fov: 44 };
      else if (kind === 'kantongKursi') cam = { pos: [-1.6, 1.35, -2.3], look: [-2.15, 0.7, -3.15], fov: 40 };
      else if (kind === 'bukuKas') cam = { pos: [0.75, 1.75, -1.75], look: [0.55, 1.08, -1.3], fov: 36 };
      else if (kind === 'hpEtalase') cam = { pos: [-0.55, 1.62, -0.75], look: [-0.75, 1.1, -1.05], fov: 34 };
      else if (kind === 'styrofoam') cam = { pos: [0.95, 1.65, -2.55], look: [0.15, 1.0, -3.5], fov: 40 };
      else if (kind === 'mejaMakan') cam = { pos: [1.5, 3.0, -3.0], look: [-0.6, 0.97, -3.0], fov: 44 };
      else if (kind === 'etalase') cam = { pos: [0.6, 1.85, 0.7], look: [-1.0, 1.85, -1.6], fov: 50 };
      else if (kind === 'jalanDepan') cam = { pos: [1.6, 1.55, 0.6], look: [-2.5, 1.1, 6.5], fov: 54 };
      else if (kind === 'langit') cam = { pos: [0.4, 1.4, 2.6], look: [-12, 5.5, 22], fov: 54 };
      else if (kind === 'pisah') cam = { pos: [-1.1, 5.2, 15.5], look: [-1.1, 0.9, 2.2], fov: 60 };
      else if (kind === 'jendela') cam = { pos: [-2.3, 2.1, -0.3], look: [-4.45, 2.3, -1.0], fov: 40 };
      else if (kind === 'panJendela') { cam = { pos: [0.9, 1.9, 0.6], look: [-1.3, 1.0, -3.1], fov: 50 }; d.camEnd = { pos: [-0.6, 2.05, 0.2], look: [-4.45, 2.3, -1.0], fov: 46 }; }
      else if (kind === 'toa') cam = { pos: [5.4, 2.7, -1.2], look: [7.5, 4.15, -3.0], fov: 42 };
      else if (kind === 'tangga') cam = { pos: [-1.6, 2.6, 2.6], look: [-4.6, 1.1, -2.6], fov: 46 };
      else if (kind === 'tidur') cam = { pos: [2.4, 3.6, 1.6], look: [2.4, 0.7, -1.6], fov: 46 };
      else if (kind === 'dua' && Object.keys(heads).length === 2) cam = solveOts(L, heads, who) || solveGroup(L, heads);
      else if (kind === 'dua' && Object.keys(heads).length > 2 && L.slot?.bangku1) { // bangku berderet: two-shot tokoh utama baris + tetangga terdekat
        const nm = who && heads[who] ? who : (d.talk || []).find(([a, b]) => d.t0 < b && d.t1 > a)?.[2] || Object.keys(heads)[2] || Object.keys(heads)[0];
        const h = heads[nm] || Object.values(heads)[0]; let nb = null, bd = 1e9; for (const [n2, h2] of Object.entries(heads)) { if (n2 === nm) continue; const dd = Math.hypot(h2.x - h.x, h2.z - h.z); if (dd < bd) { bd = dd; nb = h2; } }
        const cx = (h.x + nb.x) / 2, cz = (h.z + nb.z) / 2; cam = { pos: [cx + 0.35, 1.75, cz + 3.6], look: [cx, 1.3, cz], fov: 40 }; }
      else if (duduk && Object.values(heads).filter(h => h.y < 1.8).length >= 2) { const hs = Object.values(heads).filter(h => h.y < 1.8); const cx = hs.reduce((a2, h) => a2 + h.x, 0) / hs.length, cz = hs.reduce((a2, h) => a2 + h.z, 0) / hs.length;
        cam = { pos: [cx * 0.6, kind === 'lebar' ? 2.6 : 2.2, Math.max(-5.4, cz - (kind === 'lebar' ? 4.6 : 3.4))], look: [cx, 1.45, cz], fov: kind === 'lebar' ? 52 : 44 }; }
      else cam = solveGroup(L, heads, kind === 'lebar');
      if (d.camFix) cam = d.camFix;
      const end = d.camEnd || { ...cam, pos: cam.pos.map((v, i) => lerp(cam.look[i], v, 0.9)) };
      const seed = Object.keys(chars);
      return (lt, k, t) => {
        for (const [name, { c, sit }] of Object.entries(chars)) {
          let p = chars[name].ride ? POSES[chars[name].ride] : sit ? POSES.duduk : POSES.berdiri;
          const ps0 = d.pose?.[name];
          if (ps0 === 'jongkok') p = POSES.jongkok;
          if (ps0 === 'perbaiki') p = combine(POSES.jongkok, { shR: [-1.0 + Math.sin(t * 9) * 0.25, 0, 0.25], elR: -0.6, shL: [-1.0 + Math.cos(t * 8) * 0.2, 0, -0.25], elL: -0.7, headX: 0.45 });
          if (ps0 === 'pinggang') p = combine(p, POSES.pinggang);
          const ANIM0 = ['gitar', 'akustikBerdiri', 'gitarBerdiri', 'bass', 'drum', 'keyboard', 'vokal'];
          if (ps0 === 'gitar') p = combine(POSES.gitar, { elR: -1.25 + Math.sin(t * (d.ceria ? 14 : 5)) * 0.18 });
          if (ps0 === 'fotoJongkok') p = combine(POSES.jongkok, { shR: [-1.45, 0, 0.15], elR: -0.9, shL: [-1.3, 0, -0.2], elL: -1.1, headX: 0.05, torsoX: 0.15 });
          if (ps0 === 'tulis') p = combine(POSES.duduk, POSES.tulis, { elR: POSES.tulis.elR + Math.sin(t * 7 + 1) * 0.12, shR: [POSES.tulis.shR[0] + Math.sin(t * 3.1) * 0.05, 0, POSES.tulis.shR[2] + Math.sin(t * 5.3) * 0.08], headX: 0.3 + Math.sin(t * 0.9) * 0.04 });
          if (ps0 === 'coret') p = combine(POSES.duduk, POSES.tulis, { elR: POSES.tulis.elR + Math.sin(t * 16) * 0.2, shR: [POSES.tulis.shR[0], 0, POSES.tulis.shR[2] + Math.sin(t * 16) * 0.18], headX: 0.45 });
          if (ps0 === 'tintaHabis') p = combine(POSES.duduk, POSES.tulis, { elR: POSES.tulis.elR + Math.sin(t * 11) * 0.22, shR: [POSES.tulis.shR[0] + Math.sin(t * 11) * 0.06, 0, POSES.tulis.shR[2] + Math.sin(t * 11) * 0.15], headX: 0.5 });
          if (ps0 === 'isak') p = combine(p, POSES.usapMata, { torsoX: 0.12 + Math.abs(Math.sin(t * 7)) * 0.05, headX: 0.3 + Math.sin(t * 7) * 0.03 });
          if (ps0 === 'balikHalaman') { const u = (t * 0.7) % 1; p = combine(POSES.duduk, POSES.tulis, { shL: [-0.8, 0, -0.3 + Math.sin(u * Math.PI) * 0.6], elL: -0.9, headX: 0.25 }); }
          if (ps0 === 'ukulele') p = combine(POSES.gitar, { elR: -1.25 + Math.sin(t * 6) * 0.15, headX: 0.32, headZ: Math.sin(t * 1.2) * 0.08 });
          if (ps0 === 'akustikBerdiri') p = combine(POSES.akustikBerdiri, { elR: -1.25 + Math.sin(t * (d.ceria ? 14 : 8)) * 0.15 });
          if (ps0 === 'gitarBerdiri' || ps0 === 'bass') p = combine(POSES.gitarBerdiri, { elR: -1.25 + Math.sin(t * (d.ceria ? 14 : 8)) * 0.15, headX: 0.2 + Math.sin(t * 4) * 0.05 });
          if (ps0 === 'drum') { const e = d.ceria ? 12 : 7; p = combine(POSES.drum, { shR: [-0.9 + Math.max(0, Math.sin(t * e)) * 0.45, 0, 0.35], shL: [-0.9 + Math.max(0, Math.sin(t * e + Math.PI)) * 0.45, 0, -0.35], headX: 0.15 + Math.sin(t * e) * 0.04 }); }
          if (ps0 === 'keyboard') p = combine(POSES.keyboard, { elR: -0.75 + Math.sin(t * 6) * 0.08, elL: -0.75 + Math.sin(t * 5 + 1) * 0.08, headZ: Math.sin(t * 1.5) * 0.06 });
          if (ps0 === 'vokal') p = combine(POSES.vokal, { headZ: Math.sin(t * 2.2) * 0.09, torsoZ: Math.sin(t * 2.2) * 0.04 });
          if (ps0 === 'micDua') p = combine(POSES.micDua, { headZ: Math.sin(t * 2) * 0.06 });
          if (ps0 === 'gemetar') p = combine(POSES.gemetar, { kneeR: 0.15 + Math.sin(t * 40) * 0.05, kneeL: 0.15 + Math.sin(t * 43) * 0.05, elR: -1.75 + Math.sin(t * 37) * 0.04 });
          if (ps0 === 'senter') p = combine(POSES.senter, { shR: [-2.75, 0, -0.15 + Math.sin(t * 1.4 + seed.indexOf(name)) * 0.3] });
          if (ps0 === 'mic') p = combine(p, POSES.mic, { headZ: Math.sin(t * 3) * 0.1 });
          if (ps0 === 'ringlight') p = combine(p, POSES.hpAngkat);
          if (ps0 === 'sorak') p = combine(POSES.sorak, { hipsY: 0.75 + Math.abs(Math.sin(t * 7 + seed.indexOf(name))) * 0.18 });
          if (ps0 === 'tepukBahu' || ps0 === 'jabat') p = combine(p, POSES[ps0]);
          if (ps0 === 'lingkar') p = combine(p, POSES.lingkar);
          if (ps0 === 'selebaran') p = combine(walkPose(t, 1.2, true), { shR: [-1.2, 0, 0.1], elR: -0.3 });
          if (ps0 === 'teh') p = combine(p, POSES.minum, { elR: -1.6 - Math.max(0, Math.sin(t * 1.3)) * 0.5, headX: -Math.max(0, Math.sin(t * 1.3)) * 0.15 });
          if (ps0 === 'pakaiHelm' && c.userData?.helm) { const q = Math.max(0, Math.min(1, ((d.tl ? Math.max(0, Math.min(1, (t - d.tl[0]) / Math.max(0.5, d.tl[1] - d.tl[0]))) : k) - 0.15) / 0.6)); c.userData.helm.position.y = 0.42 + (1 - ease(q)) * 0.9; c.userData.helm.visible = q > 0.02; const ar = Math.sin(q * Math.PI); p = combine(p, { shR: [-2.6 * ar, 0, 0.3], elR: -0.6, shL: [-2.6 * ar, 0, -0.3], elL: -0.6 }); }
          if (ps0 === 'tepukJaket') { const u = Math.sin(t * 9) * 0.12; p = combine(p, { shL: [-1.3, 0, -0.9 + u], elL: -1.9, headY: 0.35, headX: 0.15 }); }
          if (ps0 === 'ritsleting') { const u = (t * 0.8) % 1; p = combine(p, { shR: [-0.7 - u * 0.5, 0, 0.15], elR: -1.6, shL: [-0.5, 0, -0.15], elL: -1.4, headX: 0.35 }); }
          if (ps0 === 'lepasHelm' && c.userData?.helm) { const kl2 = d.tl ? Math.max(0, Math.min(1, (t - d.tl[0]) / Math.max(0.5, d.tl[1] - d.tl[0]))) : k; const q = Math.max(0, Math.min(1, (kl2 - 0.2) / 0.6)); c.userData.helm.position.y = 0.42 + q * 0.9; c.userData.helm.visible = q < 0.98; p = combine(p, { shR: [-2.6 * Math.min(1, q * 2), 0, 0.3], elR: -0.6, shL: [-2.6 * Math.min(1, q * 2), 0, -0.3], elL: -0.6 }); }
          if (d.diam && ANIM0.includes(ps0)) p = combine(POSES[ps0 === 'bass' ? 'gitarBerdiri' : ps0], ps0 === 'drum' ? {} : {});
          const ANIM_POSE = ['fotoJongkok', 'tulis', 'coret', 'tintaHabis', 'isak', 'balikHalaman', 'ukulele', 'gitar', 'akustikBerdiri', 'gitarBerdiri', 'bass', 'drum', 'keyboard', 'vokal', 'micDua', 'gemetar', 'senter'];
          const extra = ANIM_POSE.includes(d.pose?.[name]) ? null : d.pose?.[name] === 'game' ? AKSI_POSE.game : /^(piala|cat)$/.test(d.pose?.[name]) ? POSES.bawa : d.pose?.[name] === 'telepon' ? { shR: [-0.35, 0, 0.55], elR: -2.5, headZ: -0.1 } : POSES[d.pose?.[name]]; if (extra) p = combine(p, extra);
          if (d.pose?.[name] === 'angguk') p = combine(p, { headX: lt < 1 ? Math.max(0, Math.sin(lt * 9)) * 0.3 : 0 });
          if (props[name]?.parent === c.handOf(-1) && props[name].visible !== false) p = combine(p, props[name].userData.kind === 'kertas' ? AKSI_POSE.baca : props[name].userData.kind === 'hp' ? POSES.hp : AKSI_POSE.bawa);
          const B = base[name]; let px = B.x, pz = B.z, rot = B.r;
          const fx = Math.sin(B.r), fz = Math.cos(B.r);
          for (const a of d.acts || []) {
            const q = (t - a.t) / a.dur, qc = Math.max(0, Math.min(1, q));
            if (a.who === name) {
              if ((a.a === 'jalan' || a.a === 'endap') && P && a.dari === 'pintu') {
                const o = { x: P.x - N.x * 0.7, z: P.z - N.z * 0.7 }, m = { x: P.x + N.x * 0.9, z: P.z + N.z * 0.9 };
                const leaf = pintu.userData.leaf; if (leaf) leaf.rotation.y = -1.5 * ease(Math.max(0, Math.min(1, (t - a.t + 0.5) / 0.5))) * (q < 1.6 ? 1 : Math.max(0, 1 - (q - 1.6)));
                if (q < 1) { const J = jalur([o, m, { x: B.x, z: B.z }]), sj = trap(qc) * J.L, ps = diJalur(J, sj); px = ps.x; pz = ps.z; rot = arahJalur(J, sj, B.r);
                  p = combine(lp(c, sj, J.L, { A: a.a === 'endap' ? 0.28 : 0.4 }), a.a === 'endap' ? { torsoX: 0.35 } : {}); }
                if (q < 0) { px = o.x; pz = o.z; }
              } else if ((a.a === 'jalan' || a.a === 'endap') && !chars[name].sit) { // berjalan sungguhan: posisi bergeser 2,6 m, langkah kaki sesuai kecepatan (bukan jalan di tempat)
                const sj = trap(qc) * 2.6, dd = 2.6 - sj; px = B.x - fx * dd; pz = B.z - fz * dd; if (q < 1 && q > 0) p = combine(lp(c, sj, 2.6, { A: a.a === 'endap' ? 0.28 : 0.4 }), a.a === 'endap' ? { torsoX: 0.35 } : {}); }
              else if (a.a === 'pergi' && P && a.lewat === 'pintu') { // keluar lewat pintu: jalan ke pintu, lalu menghilang di luar
                if (q > 0) { const m = { x: P.x + N.x * 0.9, z: P.z + N.z * 0.9 }, o = { x: P.x - N.x * 0.9, z: P.z - N.z * 0.9 };
                  const leaf = pintu.userData.leaf; if (leaf) leaf.rotation.y = -1.5 * ease(Math.max(0, Math.min(1, (q - 0.55) / 0.15))) * (q < 1.2 ? 1 : Math.max(0, 1 - (q - 1.2) * 2));
                  const J = jalur([{ x: B.x, z: B.z }, m, o]), sj = trap(qc) * J.L, ps = diJalur(J, sj); px = ps.x; pz = ps.z; rot = arahJalur(J, sj);
                  p = q < 1 ? lp(c, sj, J.L) : p; if (q >= 1) c.root.visible = false; } }
              else if (a.a === 'pergi') { if (q > 0) { const dd = trap(qc) * 3; px = B.x + fx * dd; pz = B.z + fz * dd; if (q < 1) p = lp(c, dd, 3); } }
              else if (a.a === 'menoleh') { p = combine(p, { headY: (p.headY || 0) + 0.8 * ease(qc) * (a.arah || 1) }); }
              else if (a.a === 'angguk') { if (q > 0 && q < 1) p = combine(p, { headX: Math.max(0, Math.sin(q * 18)) * 0.3 }); }
              else if (a.a === 'bukaTas') {
                if (bags[name]) bags[name].visible = q > -0.3 && q < 0.6;
                if (q > 0 && q < 0.6) p = combine(p, { shR: [-0.45, 0, 0.35], elR: -0.7, shL: [-0.45, 0, -0.35], elL: -0.7, headX: 0.45 });
                if (props[name]) { props[name].visible = q >= 0.55; if (q >= 0.55) { holdProp(c, props[name]); p = combine(p, AKSI_POSE.baca); } }
              } else if (a.a === 'baca') { if (q > 0) { if (props[name]) { props[name].visible = true; holdProp(c, props[name]); } p = combine(p, AKSI_POSE.baca); } }
              else if (a.a === 'beri' && chars[a.to]) {
                const pr = props[name] || props[a.to]; if (pr) { pr.visible = true; if (q < 0.55) holdProp(c, pr); else { holdProp(chars[a.to].c, pr); props[a.to] = pr; if (props[name] === pr) delete props[name]; } }
                if (q > 0 && q < 0.75) p = combine(p, mixPose({}, AKSI_POSE.serahkan, Math.sin(Math.PI * Math.min(1, q / 0.75))));
              } else if (a.a === 'silang' && q > 0) p = combine(p, AKSI_POSE.silang);
              else if (a.a === 'ketiduran' && q > 0 && !(a.sampai && t > a.sampai)) p = combine(p, AKSI_POSE.ketiduran);
              else if (AKSI_POSE[a.a] && q > 0 && q < 1.3) p = combine(p, AKSI_POSE[a.a]);
            }
            if (a.a === 'beri' && a.to === name && q > 0.25 && q < 0.8) p = combine(p, AKSI_POSE.serahkan);
          }
          for (const a of d.acts || []) {
            if (a.who !== name) continue; const q = (t - a.t) / a.dur, qc = Math.max(0, Math.min(1, q));
            if (a.a === 'kedepan' && sit) {
              const ax = B.x <= 0 ? -1.6 : 1.6, fz = -4.0, fx2 = ax * 0.55;
              if (q < 0) { } else if (qc < 0.18) { const u = qc / 0.18; p = tambah(mixPose(POSES.duduk, POSES.berdiri, ease(u)), { torsoX: 0.38, headX: -0.12, shR: [-0.3, 0, 0], shL: [-0.3, 0, 0] }, Math.sin(Math.PI * u)); } // condong ke depan, kaki mendorong tubuh naik
              else if (qc < 0.92) { const J = jalur([{ x: B.x, z: B.z }, { x: ax, z: B.z }, { x: fx2, z: fz }]), sj = trap((qc - 0.18) / 0.74) * J.L, ps = diJalur(J, sj); px = ps.x; pz = ps.z; rot = arahJalur(J, sj); p = lp(c, sj, J.L); }
              else { px = fx2; pz = fz; rot = Math.PI * (1 - ease((qc - 0.92) / 0.08)); p = POSES.berdiri; }
              if (q >= 1) { px = fx2; pz = fz; rot = 0; p = POSES.berdiri; }
            }
            if (a.a === 'tatap' && q > 0) {
              let tg = chars[a.to]; if (!tg || a.to === '*') { let best = 1e9; for (const [n2, o2] of Object.entries(chars)) { if (n2 === name) continue; const dd = Math.hypot(o2.c.root.position.x - px, o2.c.root.position.z - pz); if (dd < best) { best = dd; tg = o2; } } }
              if (tg) { let ang = Math.atan2(tg.c.root.position.x - px, tg.c.root.position.z - pz) - rot; while (ang > Math.PI) ang -= 2 * Math.PI; while (ang < -Math.PI) ang += 2 * Math.PI;
                const k2 = ease(Math.min(1, q * 3)); ang = Math.max(-1.4, Math.min(1.4, ang)); p = combine(p, { headY: ang * 0.85 * k2, torsoY: ang * 0.35 * k2 }); }
            }
          }
          const LT = d.tl ? t - d.tl[0] : lt, LD = d.tl ? d.tl[1] - d.tl[0] : d.t1 - d.t0; // waktu dalam kalimat (shot yang dipecah tetap bersambung)
          // pose bertahap "A>B": persiapan singkat, gerakan utama, lalu tahan (mis. jam>berdiri, duduk>berdiri, rotiMakan>taruhRoti)
          const ps1 = d.pose?.[name] || '';
          if (ps1.includes('>')) { const [pa, pb] = ps1.split('>'); const dur0 = LD, a0 = Math.min(0.9, dur0 * 0.3), len = Math.min(1.0, Math.max(0.45, dur0 * 0.35));
            const kk = ease(Math.max(0, Math.min(1, (LT - a0) / len))); const PA = pa === 'duduk' ? POSES.duduk : (POSES[pa] || {}), PB = pb === 'berdiri' && pa === 'duduk' ? POSES.berdiri : (POSES[pb] || {});
            p = combine(p, mixPose(PA, PB, kk)); if (pa === 'duduk' && pb === 'berdiri') { p = combine(p, { torsoX: Math.sin(kk * Math.PI) * 0.35 }); px += Math.sin(rot) * 0.42 * kk; pz += Math.cos(rot) * 0.42 * kk; } }
          const faceX = {};
          // tokoh yang mendengarkan menoleh ke pembicara; pembicara menoleh ke lawan bicara terakhir (dengan jeda reaksi berbeda tiap tokoh)
          if (Object.keys(chars).length >= 2 && !(L.tanpaTatapUntuk || []).includes(name) && !(L.tanpaTatap && !(d.lirik && ['aldo', 'gelly'].includes(name))) && !(d.acts || []).some(a => a.who === name && (a.a === 'tatap' || a.a === 'menoleh' || a.a === 'jalan' || a.a === 'pergi' || a.a === 'kedepan') && t >= a.t - 0.1 && t <= a.t + a.dur + 1.5) && !/^(tataTikar|dudukTikar|datangZahra|tatapCelah|geserJauh|geserBalik|mauBerdiri|tertahan|tahanLengan|tidur|rebahHp|ketiduran|dongak|tawaTunduk|tunduk|hadapKamera|rapikanKamera|ambilBuku|raihHp|taruhHp|berdiriCepat|terimaSert|beriSert|potretDslr|datangRapor|dorongKursi|ulurTangan|jabatDuduk|keAula|tetapTunggu|tunjukAula|masukDepan|tunjukkanSert|tatapAldo|periksaRapor|ambilTelepon|teleponAgus|antarSert|serahkanSert|terimaSertG|bacaSert|keToko|bawaTeh|datangJalan|hpSimpan|geserJauh|bangkitKasur|ambilCelengan|taruhCamilan|bangkit|masukToko|keluarToko|hpCari|hpPotret|datangTaman|pasangHp|getarSaku|gayaFoto|datangMeja|bukaDompet|tutupDompet|lipatTangan|tatapAmplop|balikAmplop|tunjukStruk|geserMendekat|taruhBuku|putarBuku|sodorBuku|bacaLirik|sodorHpMeja|tarikHpBalik|tarikKursi|ambilAmplop|taruhUang|masukDalam|bawaDuaKantong|susunRak|ambilGula|periksaDaftar|angkatKantong|susunBawah|letakHp|simpanHp|tatapPintu|tatapHp|tegakBadan|tahanNapas|hembusNapas|rekamVn|gulirHp|bawaKantong|angkatKantong|keluarkanKamera|pegangKamera|potretKamera|cobaKamera|turunKamera|tunjukHasil|rapikanRambut|jalanPintu|gayaFoto|pegangGelas|adukGelas|angkatGelas|geserTas|dudukUjung|cariDompet|sodorUang|pergiPenjual|bangkit|keluarToko|masukUji|raihHpDsp|hitungUang|hitungKembalian|taruhKembalian|ambilRak|masukKantong|serahKantong|terimaKantong|rogohDompet|simpanDompet|geleng|longok)/.test(ps1)) {
            const TK = d.talk || []; const cur = TK.find(([a, b]) => t >= a - 0.15 && t <= b + 0.35);
            let tgN = null, t0g = 0;
            if (cur && cur[2] !== name && chars[cur[2]]) { tgN = cur[2]; t0g = cur[0]; }
            else if (cur && cur[2] === name) { const prev = TK.filter(([a, b, w]) => b < cur[0] + 0.01 && w !== name && chars[w]).pop(); if (prev && cur[0] - prev[1] < 6) { tgN = prev[2]; t0g = cur[0]; } }
            else { const prev = TK.filter(([a, b]) => b <= t).pop(); if (prev && prev[2] !== name && chars[prev[2]] && t - prev[1] < 2.5) { tgN = prev[2]; t0g = prev[0]; } }
            if (tgN) { const tg = chars[tgN].c.root.position; let ang = Math.atan2(tg.x - px, tg.z - pz) - rot; while (ang > Math.PI) ang -= 2 * Math.PI; while (ang < -Math.PI) ang += 2 * Math.PI;
              const delay = 0.12 + (seed.indexOf(name) % 3) * 0.12; ang = Math.max(-1.25, Math.min(1.25, ang)); const w = cur && cur[2] === name ? 0.55 : 0.8;
              if (G25) { // mata dulu → kepala (melewati sedikit) → bahu belakangan; kedip saat mulai menoleh
                const u = t - t0g - delay, ke = EZ.out(Math.max(0, Math.min(1, (u + 0.1) / 0.15))), kh = EZ.back(Math.max(0, Math.min(1, u / 0.4))), ks = EZ.io(Math.max(0, Math.min(1, (u - 0.15) / 0.5)));
                p = combine(p, { headY: (p.headY || 0) + ang * w * kh, torsoY: (p.torsoY || 0) + ang * 0.2 * ks });
                const sisa = ang * (1 - w * kh) ; faceX.look = Math.max(-1, Math.min(1, (sisa * ke + ang * 0.25 * ke) / 0.5)); if (u > -0.05 && u < 0.07 && Math.abs(ang) > 0.35) faceX.blink = true;
              } else { const kg = ease(Math.max(0, Math.min(1, (t - t0g - delay) / 0.45))); p = combine(p, { headY: (p.headY || 0) + ang * w * kg, torsoY: (p.torsoY || 0) + ang * 0.18 * kg }); } } }
          if (c.userData?.buku) { const B2 = c.userData.buku.userData; const kk = B2.mode === 'tutupBuku' ? ease(Math.max(0, Math.min(1, (LT - 0.35) / 0.7))) : B2.mode === 'bukuTutup' ? 1 : 0; B2.piv.rotation.z = -Math.PI * 0.985 * kk; B2.piv.position.y = kk * 0.03; }
          if (d.pose?.[name] === 'bukaJendela') { // tangan meraih gagang, mendorong daun jendela, lalu turun kembali
            const kb = ease(Math.max(0, Math.min(1, (LT - LD * 0.25) / Math.max(0.6, LD * 0.35)))), ang = Math.sin(Math.min(1, Math.max(0, (LT - LD * 0.1) / (LD * 0.75))) * Math.PI);
            p = combine(p, { shR: [-1.45 * ang, 0, 0.15 + 0.25 * ang], elR: -0.25 - 0.3 * (1 - ang), headX: -0.05 }); S.scene.userData.setJendela?.(kb); }
          if (d.pose?.[name] === 'kunciHp' && LT > LD * 0.45) { const ph = c.handOf(-1).getObjectByName('hpTangan'); if (ph && !ph.userData.mati) { ph.draw(x => { x.fillStyle = '#000'; x.fillRect(0, 0, 540, 1080); }); ph.userData.mati = true; const gl = ph.getObjectByName('cahayaHp'); if (gl) gl.intensity = 0; } }
          if (d.pose?.[name] === 'bukaRoti') { const bkr = c.handOf(-1).getObjectByName('bungkusRoti'); if (bkr) bkr.position.x = 0.08 + Math.min(1, LT / Math.max(0.5, LD * 0.7)) * 0.2; }
          if (d.pose?.[name] === 'taruhBerkas') { const bk = c.handOf(1).getObjectByName('berkasTangan'), q2 = Math.min(1, LT / Math.max(0.6, LD * 0.6)); if (bk && q2 >= 1) { bk.visible = false; const bb = S.scene.getObjectByName('berkasBangku'); if (bb) bb.visible = true; } }
          if (d.pose?.[name] === 'rebahHp') { const sl = S.scene.getObjectByName('selimut'); if (sl) { sl.position.y = 0.95; sl.position.z = -0.45; sl.scale.z = 0.6; } c.root.position.set(B.x, 0.78, B.z + 0.05); c.root.rotation.set(-Math.PI / 2, 0, 0);
            const talking = (d.talk || []).some(([a, b, w]) => w === name && t >= a && t <= b); c.act(combine(POSES.rebahHp, { elR: POSES.rebahHp.elR + Math.sin(t * 1.3) * 0.04 }), d.expr?.[name] || 'senyum', t, talking, 0); continue; }
          if (d.pose?.[name] === 'tidur') { const sl = S.scene.getObjectByName('selimut'); if (sl) sl.position.y = 1.02; c.root.position.set(B.x, 0.8, B.z + 0.05); c.root.rotation.set(-Math.PI / 2, 0, 0); c.applyPose({}); c.talking = false; c.setFace('merem', t); continue; }
          c.root.position.x = px; c.root.position.z = pz; c.root.rotation.y = rot;
          if (d.loc === 'kamarKembali') p = aksiKembali(name, c, p, t, LT, LD, S, d.pose?.[name] || '');
          if (d.loc === 'kelas') p = aksiTiga(name, c, p, t, LT, LD, S, d.pose?.[name] || '');
          if (/^tamanKota/.test(d.loc)) p = aksiTaman(name, c, p, t, LT, LD, S, d.pose?.[name] || '');
          if (/^(kantin|kamarLara|kamarEki)/.test(d.loc)) p = aksiJanji(name, c, p, t, LT, LD, S, d.pose?.[name] || '');
          if (/^(tokoIbu|kamarAldo|kamarGelly)/.test(d.loc)) p = aksiIbu(name, c, p, t, LT, LD, S, d.pose?.[name] || '');
          if (/^angkringan/.test(d.loc)) p = aksiTalang(name, c, p, t, LT, LD, S, d.pose?.[name] || '');
          if (d.loc === 'danau') p = aksiDanau(name, c, p, t, LT, LD, S, d.pose?.[name] || '');
          if (/^tokoDsp/.test(d.loc)) p = aksiDsp(name, c, p, t, LT, LD, S, d.pose?.[name] || '');
          if (/^tokoDijual/.test(d.loc)) p = aksiDijual(name, c, p, t, LT, LD, S, d.pose?.[name] || '');
          if (/^(depanToko|dalamToko)/.test(d.loc)) p = aksiToko(name, c, p, t, LT, LD, S, d.pose?.[name] || '');
          if (d.loc === 'rumahGelly') p = aksiRumah(name, c, p, t, LT, LD, S, d.pose?.[name] || '');
          if (d.loc === 'luarAula' || d.loc === 'aulaDalam' || d.loc === 'aulaKosong') { p = aksiAula(name, c, p, t, LT, LD, S, d.pose?.[name] || ''); if (/^(tepuk|raporSatu|rapor$|sertifikat|beriSert|terimaSert|potretDslr)/.test(d.pose?.[name] || '')) p = aksiTiga(name, c, p, t, LT, LD, S, d.pose[name]); }
          const talking = (d.talk || []).some(([a, b, w]) => (w === name || w === 'semua') && t >= a && t <= b);
          if (G25) p = gerakLuwes(p, { d, name, t, talking, chars, faceX, sit: !!chars[name]?.sit, jalan: (d.acts || []).some(a => a.who === name && /jalan|pergi|kedepan/.test(a.a) && t >= a.t && t <= a.t + a.dur) });
          c.amp = G25 && talking && d.amp ? ampAt(d.amp, t) : null;
          c.act(p, d.expr?.[name] || d.expr?.semua || (L.tanpaTatap ? 'senyum' : 'netral'), t, talking, seed.indexOf(name), faceX);
        }
        S.scene.userData.anim?.(t);
        { const pr = S.scene.getObjectByName('piringPisang'), gz = S.scene.userData.geser; if (pr && gz) { const u = gz[1] <= 0 ? 1 : ease(Math.max(0, Math.min(1, (t - gz[0] - 0.4) / Math.max(0.6, (gz[1] - gz[0]) * 0.5)))); pr.position.x = -1.05 - 0.55 * u; pr.position.z = -2.7 + 0.15 * u; } }
        if (kind === 'bel') { const b = S.scene.getObjectByName('belSekolah'); if (b) { b.rotation.z = Math.sin(t * 70) * 0.04; b.position.x = -3.6 + Math.sin(t * 90) * 0.008; } }
        { const g = S.scene.getObjectByName('gelombangToa'); if (g) { g.visible = kind === 'toa'; if (g.visible) g.children.forEach((r, i) => { const u = (lt * 1.1 + i / 3) % 1; r.scale.setScalar(0.4 + u * 1.8); r.material.opacity = 0.75 * (1 - u); }); } }
        // pemandangan bergerak, roda, hujan, motor tua datang, oleng
        const sp = (S.scene.userData.gerakSpeed || 0) * (d.oleng ? Math.max(0, 1 - lt / 1.2) : 1);
        const ger = S.scene.getObjectByName('gerak'); if (ger) ger.position.x = -((d.oleng ? sp * lt * 0.5 : t * sp) % 40);
        S.scene.traverse(o => { if (o.userData?.roda) o.userData.roda.forEach((w, wi) => { w.rotation.z = -(d.oleng ? lt * sp * 0.5 : t * sp) / 0.37; if (L.kempis && wi === 0 && o.name === 'motor1') w.scale.set(1, 0.82, 1); }); });
        const m1 = S.scene.getObjectByName('motor1'); if (m1 && d.oleng) { const e = Math.max(0, lt - 0.3); m1.rotation.x = Math.sin(e * 9) * 0.18 * Math.exp(-e * 1.6); }
        const mt = S.scene.getObjectByName('motorTua'); if (mt) { const kl = d.tl ? Math.max(0, Math.min(1, (t - d.tl[0]) / Math.max(0.5, d.tl[1] - d.tl[0]))) : k; const dq = Object.values(d.pose || {}).includes('datangMotor') ? ease(Math.min(1, kl / 0.75)) : 1; mt.position.x = 2.6 + (1 - dq) * 14; mt.userData.roda.forEach(w => w.rotation.z = (1 - dq) * 30); }
        if (S.scene.userData.hujan) for (const dr of S.scene.userData.hujan) { if (dr.userData.y0 === undefined) dr.userData.y0 = dr.position.y; dr.position.y = ((dr.userData.y0 - t * 11) % 9 + 9) % 9; }
        S.camMove(k, cam, end);
        let flashK = 0;
        if (d.ledakan !== undefined) { const e = t - d.ledakan; const mb = S.scene.getObjectByName('mesinBoba');
          if (mb && e > 0) { if (!S.scene.userData.asap) { S.scene.userData.asap = []; for (let i = 0; i < 10; i++) { const sm = new THREE.Mesh(new THREE.SphereGeometry(0.25, 10, 8), new THREE.MeshToonMaterial({ color: '#cfcfcf', transparent: true, opacity: 0.6 })); sm.userData.outlineParameters = { visible: false }; S.scene.add(sm); S.scene.userData.asap.push(sm); } }
            S.scene.userData.asap.forEach((sm, i) => { const u = ((e * 0.6 + i * 0.1) % 1.6); sm.position.set(mb.position.x + Math.sin(i * 2.1) * 0.3 * u, mb.position.y + 0.8 + u * 1.6, mb.position.z + Math.cos(i * 1.7) * 0.2); sm.scale.setScalar(0.6 + u * 1.4); sm.material.opacity = 0.55 * (1 - u / 1.6); }); }
          if (e > 0 && e < 0.35) flashK = 1 - e / 0.35; }
        if (flashK > 0) { const g0 = d.grade || L.grade; const G = typeof g0 === 'string' ? { ...GRADES_REF[g0] } : { ...g0 }; G.overlayColor = [1, 0.95, 0.8]; G.overlayAmt = flashK * 0.8; return G; }
        const LY = S.scene.userData.layar;
        if (LY) { const x = LY.ctx; x.fillStyle = '#f5f7fa'; x.fillRect(0, 0, 512, 320); x.fillStyle = '#2b579a'; x.fillRect(0, 0, 512, 34);
          x.fillStyle = '#fff'; x.font = '700 18px Nunito'; x.textAlign = 'left'; x.fillText(d.layar === 'ai' ? 'Asisten AI' : 'Dokumen - Esai.docx', 14, 23);
          x.fillStyle = '#1b1b1b'; x.font = '800 20px Nunito'; x.fillText(d.judulLayar || 'Esai', 40, 70); x.font = '500 15px Nunito'; x.fillStyle = '#333';
          const isi = d.layar === 'ai' || d.layar === 'nulis' ? 9 : 0; for (let i = 0; i < isi; i++) x.fillRect(40, 92 + i * 22, 420 - (i % 3) * 50, 8);
          if ((t * 2 | 0) % 2 === 0) { x.fillStyle = '#111'; x.fillRect(40 + (isi ? 380 - ((isi - 1) % 3) * 50 : 0), isi ? 92 + (isi - 1) * 22 - 6 : 82, 2, 18); }
          LY.tex.needsUpdate = true; }
        if (d.foto) drawFoto(HUD, d.foto, lt);
        if (['soal', 'jawab', 'coretan', 'pensil', 'jam', 'struk', 'kas'].includes(kind)) drawSisip(HUD, kind, who, lt, d.t1 - d.t0);
        const lt0 = lt;
        if (d.kertas) {
          const lt = d.tl ? t - d.tl[0] : lt0; // shot dipecah: animasi kertas tetap bersambung
          const a = Math.min(1, lt / 0.4), x = HUD; x.save(); x.globalAlpha = a; x.fillStyle = 'rgba(0,0,0,0.35)'; x.fillRect(0, 0, 720, 1280);
          x.translate(360, 560); x.rotate(-0.04); x.fillStyle = '#f7f1e1'; x.shadowColor = 'rgba(0,0,0,0.4)'; x.shadowBlur = 30; x.fillRect(-270, -230, 540, 460); x.shadowBlur = 0;
          x.fillStyle = '#2b2b5a'; x.font = 'italic 600 38px Nunito'; x.textAlign = 'center'; x.textBaseline = 'middle';
          const [k1, ...kr] = d.kertas.split('|').map(z => z.trim());
          const mT = k1.match(/^(\d+)°C$/);
          if (mT) { // termometer/termostat: tabung kaca + cairan merah naik ke suhu + layar digital
            const suhu = +mT[1], naik = Math.min(1, lt / 1.6), cur = 20 + (suhu - 20) * ease(naik);
            x.restore(); x.save(); x.globalAlpha = Math.min(1, lt / 0.3); x.fillStyle = 'rgba(0,0,0,0.35)'; x.fillRect(0, 0, 720, 1280);
            x.translate(360, 560); x.fillStyle = '#f4f6f8'; x.shadowColor = 'rgba(0,0,0,0.4)'; x.shadowBlur = 30; x.beginPath(); x.roundRect(-230, -380, 460, 700, 40); x.fill(); x.shadowBlur = 0;
            const top = -300, bot = 170, val = v => bot - (v - 0) / 50 * (bot - top);
            x.fillStyle = '#dfe6ea'; x.beginPath(); x.roundRect(-120, top - 20, 60, bot - top + 40, 30); x.fill(); x.beginPath(); x.arc(-90, bot + 55, 62, 0, Math.PI * 2); x.fill();
            x.fillStyle = '#e63946'; x.beginPath(); x.arc(-90, bot + 55, 46, 0, Math.PI * 2); x.fill(); x.fillRect(-106, val(cur), 32, bot + 30 - val(cur));
            x.fillStyle = '#334'; x.font = '700 22px Nunito'; x.textAlign = 'right'; x.textBaseline = 'middle';
            for (let v = 0; v <= 50; v += 5) { const y = val(v); x.fillRect(-58, y - 1.5, v % 10 ? 14 : 24, 3); if (v % 10 === 0) x.fillText(v + '°', -130, y); }
            x.fillStyle = '#1d2b36'; x.beginPath(); x.roundRect(-10, -120, 210, 120, 18); x.fill(); x.fillStyle = '#ff6b4a'; x.font = '900 72px Oswald'; x.textAlign = 'center'; x.fillText(Math.round(cur) + '°C', 95, -55);
            x.fillStyle = '#2b2b5a'; x.font = '700 26px Nunito'; kr.forEach((l, i) => x.fillText(l, 95, 40 + i * 34)); x.restore(); return d.grade || L.grade;
          }
          if (k1 === 'SERTIFIKAT') { // sertifikat dari dekat: nama & peringkat, peringkat dilingkari emas
            const [nm, pk] = kr; x.fillStyle = '#fbf4e2'; x.fillRect(-270, -230, 540, 460); x.strokeStyle = '#c9a23a'; x.lineWidth = 16; x.strokeRect(-256, -216, 512, 432); x.lineWidth = 4; x.strokeRect(-232, -192, 464, 384);
            x.fillStyle = '#8a1c2b'; x.font = '700 64px Oswald'; x.fillText('SERTIFIKAT', 0, -120); x.fillStyle = '#555'; x.font = 'italic 600 26px Nunito'; x.fillText('diberikan kepada', 0, -62);
            x.fillStyle = '#2b2b5a'; x.font = '900 52px Nunito'; x.fillText(nm || '', 0, -10); x.fillStyle = '#333'; x.font = '700 58px Oswald'; x.fillText('PERINGKAT ' + (pk || ''), 0, 70);
            x.fillStyle = '#666'; x.font = '600 24px Nunito'; x.fillText('KELAS XI  •  SMAN 1 NYUATAN', 0, 140);
            const k = Math.min(1, Math.max(0, (lt - 0.6) / 0.6)); x.strokeStyle = '#d4a017'; x.lineWidth = 7; x.beginPath(); x.ellipse(0, 70, 190, 52, -0.04, 0, Math.PI * 2 * k); x.stroke();
            x.restore(); return d.grade || L.grade; }
          if (k1 === 'NILAI') { // daftar rata-rata nilai: Jillian & Gelly sama, dilingkari & dihubungkan tanda sama dengan
            x.fillStyle = '#2b2b5a'; x.font = '900 34px Oswald'; x.fillText('RATA-RATA NILAI KELAS XI', 0, -180); x.fillStyle = '#c9a23a'; x.fillRect(-220, -152, 440, 4);
            const rows = kr.map(r => r.split(':').map(z => z.trim())); x.font = '700 36px Nunito';
            rows.forEach(([nm, v], i) => { const y = -100 + i * 66; x.textAlign = 'left'; x.fillStyle = '#333'; x.fillText((i + 1) + '.  ' + nm, -220, y); x.textAlign = 'right'; x.fillText(v, 220, y); });
            const sama = rows.map((r, i) => [r[1], i]).filter(([v], i, a) => a.filter(b => b[0] === v).length > 1).map(z => z[1]);
            const k = Math.min(1, Math.max(0, (lt - 0.8) / 0.6)); x.strokeStyle = '#d62828'; x.lineWidth = 6; x.textAlign = 'center';
            sama.forEach(i => { x.beginPath(); x.ellipse(160, -100 + i * 66, 80, 30, -0.05, 0, Math.PI * 2 * k); x.stroke(); });
            if (sama.length > 1 && k >= 1) { x.fillStyle = '#d62828'; x.font = '900 54px Oswald'; x.fillText('=', 270, -100 + (sama[0] + sama[1]) * 33); }
            x.restore(); return d.grade || L.grade; }
          if (/^(Rp)?[\d.,]+(!|°C)?$/.test(k1)) { x.fillStyle = '#d62828'; x.font = '900 170px Nunito'; x.fillText(k1.replace('!', ''), 0, -70); x.strokeStyle = '#d62828'; x.lineWidth = 8; x.beginPath(); x.ellipse(0, -70, 150, 105, -0.1, 0, Math.PI * 2); x.stroke();
            x.fillStyle = '#2b2b5a'; x.font = 'italic 600 34px Nunito'; kr.forEach((l, i) => x.fillText(l, 0, 95 + i * 46)); x.restore(); return d.grade || L.grade; }
          const words = d.kertas.split(' '); let line = '', y = -150; const lines = [];
          for (const w of words) { const t2 = line ? line + ' ' + w : w; if (x.measureText(t2).width > 460) { lines.push(line); line = w; } else line = t2; } lines.push(line);
          y = -((lines.length - 1) * 54) / 2 - 30; lines.forEach((l, i) => x.fillText(l, 0, y + i * 54)); x.restore();
        }
        return d.grade || L.grade;
      };
    },
  };
}

function phoneShot(S, d) {
  const L = LOKASI[d.loc] || LOKASI.kelas; const ph = d.phone || {};
  const pop = (lt, at) => Math.max(0, Math.min(1, (lt - at) / 0.25));
  const dur = d.t1 - d.t0, n = (ph.pesan || []).length;
  const [jdl, jam] = (ph.judul || '').split('@'); ph.judul = jdl; if (jam) ph.jam = jam; else if (d.jam) ph.jam = d.jam; if (d.hari) ph.hari = d.hari;
  const av = ph.av || (ph.anon ? { unknown: true, bg: '#8b949e' } : { group: (ph.judul || '?').slice(0, 2).toUpperCase(), bg: '#3f8a5c' });
  return phoneInsert(S, { landscape: ph.jenis === 'game', set: L.set, setOpts: L.setOpts, camPos: [0.4, 1.9, 2.0], look: [0, 1.2, -2.5], fog: d.grade === 'malam' || L.grade === 'malam' ? '#3b2e26' : '#b9c4c9', fogFar: 12, push: 0.15,
    draw: (c, lt) => {
      if (ph.jenis === 'post') {
        c.fillStyle = '#fff'; c.fillRect(0, 0, 540, 1080); c.fillStyle = '#111'; c.font = '800 34px Nunito'; c.textAlign = 'left'; c.fillText('Instagram', 24, 70);
        avatar(c, 60, 150, 30, { skin: '#d29a62', hair: '#3b2a1f', bg: '#f39c12' }); c.font = '800 26px Nunito'; c.fillText(ph.judul || '', 104, 158);
        c.fillStyle = '#7a4f35'; c.fillRect(0, 200, 540, 540); c.fillStyle = '#5d4033'; c.beginPath(); c.ellipse(270, 640, 220, 60, 0, 0, Math.PI * 2); c.fill();
        ['#e74c3c', '#f1c40f', '#3498db', '#2ecc71', '#e67e22', '#9b59b6', '#e74c3c', '#f1c40f'].forEach((col, i) => { c.fillStyle = col; c.beginPath(); c.moveTo(30 + i * 66, 230); c.lineTo(96 + i * 66, 230); c.lineTo(63 + i * 66, 290); c.fill(); });
        for (let i = 0; i < 5; i++) avatar(c, 90 + i * 90, 520 - (i % 2) * 30, 42, { skin: ['#d29a62', '#c98a52', '#e0b07e', '#b97a45', '#a8703f'][i], hair: '#2a2018', bg: '#7a4f35' });
        c.fillStyle = '#e74c3c'; c.font = '700 40px Nunito'; c.fillText('♥', 24, 800); c.fillStyle = '#111'; c.font = '800 24px Nunito'; c.fillText('128 suka', 24, 850);
        c.font = '500 26px Nunito'; c.fillText((ph.judul || '').toLowerCase() + '  ' + (ph.pesan?.[0] || ''), 24, 895); c.fillStyle = '#999'; c.font = '500 22px Nunito'; c.fillText('20 menit yang lalu', 24, 940);
        return;
      }
      if (ph.jenis === 'lokasi') {
        c.fillStyle = '#e8eef2'; c.fillRect(0, 0, 540, 1080); c.strokeStyle = '#fff'; c.lineWidth = 26; c.beginPath(); c.moveTo(-20, 900); c.bezierCurveTo(200, 700, 300, 500, 560, 260); c.stroke();
        c.strokeStyle = '#d9cbb0'; c.lineWidth = 18; c.beginPath(); c.moveTo(80, 1100); c.lineTo(420, 120); c.stroke(); c.fillStyle = '#b9dcb0'; c.fillRect(20, 120, 150, 200); c.fillRect(360, 640, 160, 240);
        c.strokeStyle = '#2d7dd2'; c.lineWidth = 10; c.setLineDash([18, 14]); c.beginPath(); c.moveTo(60, 980); c.bezierCurveTo(200, 760, 260, 640, 270 + lt * 8, 540); c.stroke(); c.setLineDash([]);
        c.fillStyle = 'rgba(45,125,210,0.25)'; c.beginPath(); c.arc(275, 540, 50 + Math.sin(lt * 4) * 8, 0, Math.PI * 2); c.fill(); c.fillStyle = '#2d7dd2'; c.beginPath(); c.arc(275, 540, 18, 0, Math.PI * 2); c.fill();
        if (ph.judul === 'Peta') { c.fillStyle = '#c0392b'; c.beginPath(); c.arc(120, 980, 22, 0, Math.PI * 2); c.fill(); c.fillStyle = '#111'; c.font = '800 26px Nunito'; c.fillText('Bengkel', 70, 1030); }
        c.fillStyle = '#fff'; c.fillRect(0, 0, 540, 150); statusBar(c, false, ph.jam); c.fillStyle = '#111'; c.font = '800 30px Nunito'; c.textAlign = 'left'; c.fillText(ph.judul === 'Peta' ? 'Peta' : 'Live Location', 30, 118);
        c.fillStyle = 'rgba(255,255,255,0.96)'; c.fillRect(20, 880 - 0, 500, 0); (ph.pesan || []).forEach((m, i) => { c.fillStyle = 'rgba(255,255,255,0.95)'; c.beginPath(); c.roundRect(20, 830 + i * 110, 500, 96, 20); c.fill(); c.fillStyle = '#111'; c.font = '700 24px Nunito'; c.fillText(m.slice(0, 34), 40, 888 + i * 110); });
        return;
      }
      if (ph.jenis === 'status') {
        drawLock(c, { time: ph.jam || '10.10', notifs: [] }); const v = (ph.pesan || [''])[0];
        c.fillStyle = 'rgba(0,0,0,0.55)'; c.beginPath(); c.roundRect(70, 420, 400, 260, 30); c.fill(); c.textAlign = 'center';
        if (ph.judul === 'Baterai') { c.strokeStyle = '#fff'; c.lineWidth = 8; c.strokeRect(170, 470, 180, 90); c.fillStyle = '#fff'; c.fillRect(350, 495, 16, 40); c.fillStyle = (lt * 2 | 0) % 2 ? '#e74c3c' : '#ff8080'; c.fillRect(178, 478, 18, 74); c.fillStyle = '#fff'; c.font = '800 54px Nunito'; c.fillText(v, 270, 650); }
        else { for (let i = 0; i < 4; i++) { c.fillStyle = i < (parseInt(v) || 1) ? '#fff' : 'rgba(255,255,255,0.2)'; c.fillRect(190 + i * 45, 590 - i * 35, 32, 30 + i * 35); } c.fillStyle = '#fff'; c.font = '800 40px Nunito'; c.fillText('Sinyal lemah', 270, 650); }
        return;
      }
      if (ph.jenis === 'game') {
        c.save(); c.translate(540, 0); c.rotate(Math.PI / 2); const W2 = 1080, H2 = 540;
        c.fillStyle = '#3f6b3a'; c.fillRect(0, 0, W2, H2); c.fillStyle = '#c9b27a'; c.fillRect(0, H2 / 2 - 30, W2, 60); c.fillRect(W2 / 2 - 30, 0, 60, H2);
        c.fillStyle = '#2d4f8a'; c.fillRect(30, H2 - 140, 110, 110); c.fillStyle = '#8a2d2d'; c.fillRect(W2 - 140, 30, 110, 110);
        for (let i = 0; i < 6; i++) { const x = 200 + ((i * 167 + lt * 60 * (i % 2 ? 1 : -1)) % 700), y = 120 + (i * 71) % 300; c.fillStyle = i < 3 ? '#4fa3ff' : '#ff5f5f'; c.beginPath(); c.arc(x, y, 18, 0, Math.PI * 2); c.fill(); }
        c.fillStyle = 'rgba(0,0,0,0.55)'; c.fillRect(W2 / 2 - 150, 10, 300, 56); c.fillStyle = '#fff'; c.font = '800 36px Nunito'; c.textAlign = 'center'; c.fillText(ph.skor || '12  -  9', W2 / 2, 50);
        c.fillStyle = 'rgba(255,255,255,0.25)'; c.beginPath(); c.arc(130, H2 - 120, 80, 0, Math.PI * 2); c.fill(); [0, 1, 2].forEach(i => { c.beginPath(); c.arc(W2 - 120 - i * 95, H2 - 90 - (i % 2) * 70, 38, 0, Math.PI * 2); c.fill(); });
        if (ph.hasil) { c.fillStyle = 'rgba(0,0,0,0.5)'; c.fillRect(0, 0, W2, H2); const win = ph.hasil === 'menang'; c.fillStyle = win ? '#ffd84a' : '#ff6b6b'; c.font = '900 120px Oswald';
          c.fillText(win ? 'MENANG!' : 'KALAH', W2 / 2, H2 / 2 + 40 + Math.sin(lt * 6) * 4); }
        c.restore(); return;
      }
      if (ph.jenis === 'retak') {
        c.fillStyle = '#0d0d0d'; c.fillRect(0, 0, 540, 1080); c.globalAlpha = 0.35 + 0.25 * Math.sin(lt * 9); c.fillStyle = '#3a5a8a'; c.fillRect(0, 0, 540, 1080); c.globalAlpha = 1;
        c.strokeStyle = 'rgba(235,240,255,0.85)'; c.lineWidth = 3; const cx = 330, cy = 420;
        for (let i = 0; i < 14; i++) { const a = i * 0.45 + 0.2; c.beginPath(); c.moveTo(cx, cy); let x = cx, y = cy; for (let j = 0; j < 4; j++) { x += Math.cos(a + j * 0.3) * 90; y += Math.sin(a - j * 0.2) * 90; c.lineTo(x, y); } c.stroke(); }
        for (let r = 40; r < 160; r += 55) { c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.stroke(); }
        return;
      }
      if (['transfer', 'pengingat', 'story', 'storyIbu', 'menfess', 'profil', 'hitam', 'video', 'unggah', 'storyLagu', 'penonton', 'kunci', 'kalkulator', 'transaksi', 'riwayat', 'kamera', 'galeri', 'fotoKirim', 'akun', 'akunDaftar'].includes(ph.jenis)) { drawIG(c, ph, lt, dur); return; }
      if (ph.jenis === 'notif') { const ps = (ph.pesan || ['']).length > 1 ? ph.pesan : [ph.pesan?.[0] || '']; drawLock(c, { time: ph.jam || '19.42', date: ph.hari ? ph.hari + ', 14 Juli' : undefined, notifs: ps.filter((m, i) => i === 0 || lt > (i / ps.length) * dur * 0.7).map(m => ({ title: ph.judul || '', body: m, av })) }); return; }
      const drafR = (ph.pesan || []).find(m => m.trim().startsWith('%'))?.trim(), modeD = drafR?.startsWith('%%') ? 'tahan' : drafR?.startsWith('%-') ? 'hapus' : '', draf = drafR?.replace(/^%[%-]?/, '').trim(); // %% = diketik lalu ditahan, %- = dihapus huruf demi huruf
      const kD = !draf ? 0 : modeD === 'tahan' ? Math.min(1, lt / (dur * 0.5)) : modeD === 'hapus' ? 1 - Math.max(0, Math.min(1, (lt - dur * 0.3) / (dur * 0.4))) : Math.min(1, lt / (dur * 0.45)) - Math.max(0, (lt - dur * 0.6) / (dur * 0.25));
      drawChat(c, { title: ph.judul || '', subtitle: ph.sub || '', dark: !!ph.gelap, group: !!ph.grup, av, time: ph.jam, input: draf ? draf.slice(0, Math.round(draf.length * Math.max(0, Math.min(1, kD)))) : '', caret: !!draf,
        messages: (ph.pesan || []).filter(m => !m.trim().startsWith('%')).map((m, i) => { const [from, text] = m.includes(':') && ph.grup ? m.split(/:(.*)/s) : ['', m];
          if (m.trim().startsWith('#')) return { kind: 'sys', text: m.trim().slice(1).trim(), alpha: pop(lt, (i / Math.max(1, n)) * dur * 0.7) };
          const tx = text.trim().replace(/^>/, ''); if (tx.startsWith('~')) return { kind: 'vn', dur: tx.slice(1).trim().replace('.', ':'), from: from.trim(), me: m.trim().startsWith('>'), color: ['#d35400', '#8e44ad', '#2980b9', '#16a085'][i % 4], alpha: pop(lt, (i / Math.max(1, n)) * dur * 0.7) }; if (tx.startsWith('^')) return { kind: 'stiker', me: m.trim().startsWith('>'), alpha: pop(lt, (i / Math.max(1, n)) * dur * 0.7) }; if (tx.startsWith('!')) { const [img, ...rest] = tx.slice(1).split(' '); return { kind: 'foto', img, text: rest.join(' '), from: from.trim(), color: '#16a085', me: m.trim().startsWith('>'), alpha: pop(lt, (i / Math.max(1, n)) * dur * 0.7) }; }
          return { from: from.trim(), text: text.trim().replace(/^>/, ''), me: m.trim().startsWith('>'), color: ['#d35400', '#8e44ad', '#2980b9', '#16a085'][i % 4], alpha: pop(lt, (i / Math.max(1, n)) * dur * 0.7) }; }) });
      if (ph.banner) drawBanner(c, ease(Math.min(1, lt / 0.5)), { title: ph.banner[0], body: ph.banner[1], av: { unknown: true } });
    }, grade: d.grade || (ph.gelap ? 'ancaman' : L.grade) });
}

const G25 = GAYA === '25d' || GAYA === '2d' || GAYA === 'chibi';
const ampAt = (A, t) => { const i = t * 30, i0 = Math.floor(i); const a = A[i0] || 0, b = A[i0 + 1] || 0; return a + (b - a) * (i - i0); };
// pose istirahat: tangan bebas untuk gestur bicara (pose yang memegang barang tidak diganggu)
const POSE_BEBAS = /^(|berdiri|duduk|hadapKamera|santai|tanganMeja|sandar|lipatTangan)$/;
const SIKAP = { // perubahan bentuk & postur ringan per ekspresi
  kaget: { stretch: 0.03, headX: -0.05, bahu: 0.02 }, lega: { bahu: -0.03, torsoX: 0.03 }, sedih: { bahu: -0.025, torsoX: 0.07, headX: 0.1 }, kecewa: { bahu: -0.02, torsoX: 0.05, headX: 0.08 },
  senang: { bahu: 0.01, headX: -0.03 }, marah: { torsoX: 0.05, bahu: 0.02, headX: 0.04 }, bingung: { headZ: 0.1 }, malu: { headX: 0.12, bahu: 0.02, torsoX: 0.03 }, cemas: { bahu: 0.03 },
  curiga: { headZ: -0.06, headX: 0.03 }, serius: { headX: 0.03 }, ngantuk: { headX: 0.1, bahu: -0.02, torsoX: 0.04 }, bersalah: { headX: 0.12, bahu: 0.02 },
};

// ---- jalur berjalan: posisi & arah dari jarak tempuh (dipakai bersama langkahPose agar kaki tidak meluncur)
function jalur(pts) { const seg = []; let L = 0; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z); seg.push(l); L += l; } return { pts, seg, L }; }
function diJalur(J, s) { s = Math.max(0, Math.min(J.L, s)); let acc = 0; for (let i = 0; i < J.seg.length; i++) { if (s <= acc + J.seg[i] || i === J.seg.length - 1) { const u = J.seg[i] ? (s - acc) / J.seg[i] : 1, A = J.pts[i], B = J.pts[i + 1]; return { x: A.x + (B.x - A.x) * u, z: A.z + (B.z - A.z) * u }; } acc += J.seg[i]; } return J.pts[0]; }
function arahJalur(J, s, rAkhir) { const a = diJalur(J, s - 0.15), b = diJalur(J, s + 0.4); let r = Math.atan2(b.x - a.x, b.z - a.z); // belok halus di tikungan
  if (rAkhir !== undefined) { const k = Math.max(0, Math.min(1, (s - (J.L - 0.45)) / 0.45)); let dr = rAkhir - r; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); r += dr * k * k * (3 - 2 * k); } return r; }
const lp = (c, s, D, o = {}) => langkahPose(s, D, { ...o, skala: c.o?.scale || 1 });
const trap = (q, r = 0.22) => { q = Math.max(0, Math.min(1, q)); const v = 1 / (1 - r); if (q < r) return v * q * q / (2 * r); if (q > 1 - r) return 1 - v * (1 - q) * (1 - q) / (2 * r); return v * (q - r / 2); }; // percepat - tetap - perlambat

// ---- Harita "Kembali" (hk): ambil buku dari rak & membukanya, geser kursi, rapikan kamera, balik satu halaman
const mulus = (a, b, x) => { const q = Math.max(0, Math.min(1, (x - a) / (b - a))); return q * q * (3 - 2 * q); };
// TIGA | NAMA: ponsel diletakkan / diraih dari meja, berdiri tergesa (lutut menyenggol meja), tepuk tangan, rapor di tangan guru
function sertifikat(n) { // lembar sertifikat peringkat (kertas krem, bingkai emas)
  const cv = document.createElement('canvas'); cv.width = 320; cv.height = 230; const x = cv.getContext('2d');
  x.fillStyle = '#fbf4e2'; x.fillRect(0, 0, 320, 230); x.strokeStyle = '#c9a23a'; x.lineWidth = 12; x.strokeRect(8, 8, 304, 214); x.lineWidth = 3; x.strokeRect(22, 22, 276, 186);
  x.fillStyle = '#8a1c2b'; x.textAlign = 'center'; x.font = 'bold 40px Oswald, sans-serif'; x.fillText('SERTIFIKAT', 160, 78);
  x.fillStyle = '#333'; x.font = 'bold 30px Oswald, sans-serif'; x.fillText('PERINGKAT ' + (n || ''), 160, 128);
  x.font = '18px Oswald, sans-serif'; x.fillStyle = '#555'; x.fillText('SMAN 1 NYUATAN', 160, 168);
  x.fillStyle = '#c9a23a'; x.beginPath(); x.arc(258, 178, 16, 0, Math.PI * 2); x.fill();
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.245), new THREE.MeshBasicMaterial({ map: tx }));
  const bk = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.245), new THREE.MeshBasicMaterial({ color: '#efe6cf' })); bk.rotation.y = Math.PI; // sisi belakang polos (tulisan tidak terbalik)
  m.userData.outlineParameters = bk.userData.outlineParameters = { visible: false }; const g = new THREE.Group(); g.add(m, bk); return g;
}

let SERT_DADA = [0, 0.5, 0.78], SERT_POSE = { shR: [-0.85, 0, 0.3], elR: -0.55, shL: [-0.85, 0, -0.3], elL: -0.55, gripR: 0.6, gripL: 0.6 }, SERT_PUTAR = 1.85;
let SERT_G = [-0.3, 0.7, -1.1], SERT_M = [-0.35, 0.4, -1.2];
let JD_A = [-0.6, -0.5, -1.3], JD_G = [-1.3, 1.3, -0.1], JD_LEAN = 0.3;
let SALAM_Z = 0.2, SALAM_ZL = 0.95;
const campur = (p, P, w) => w > 0 ? mixPose(p, combine(p, P), Math.min(1, w)) : p;
// UTANG | LAMA (ul1): Aldo berdiri ke toko, kembali membawa dua gelas teh, teman datang dari jalan, ponsel hendak disimpan lalu pesan masuk
function aksiToko(name, c, p, t, LT, LD, S, ps) {
  const U = c.userData || (c.userData = {});
  if (ps === 'keToko') { // duduk → berdiri (condong, kaki mendorong) di akhir kalimat
    const k = mulus(LD - 1.3, LD - 0.4, LT); p = campur(p, { ...POSES.berdiri, torsoX: 0.25 * Math.sin(Math.PI * k) }, k); c.root.position.z += 0.25 * k;
  }
  if (ps === 'bawaTeh') { // keluar dari pintu toko membawa dua gelas teh → jalan (lp) ke meja kecil → berhenti
    if (!U.gl) { U.gl = [-1, 1].map(sd => { const g = glass('#b5651d'); c.handOf(sd).add(g); g.position.set(0, -0.2, 0.05); return g; }); }
    const J = U.J ??= jalur([{ x: 0.9, z: -2.2 }, { x: 0.2, z: -0.7 }, { x: -1.35, z: -0.7 }]), q = (LT - 0.2) / Math.max(1.5, LD - 0.6);
    const sj = trap(Math.max(0, Math.min(1, q))) * J.L, ps2 = diJalur(J, sj); c.root.position.x = ps2.x; c.root.position.z = ps2.z; c.root.rotation.y = arahJalur(J, Math.max(0.01, sj), Math.PI + 0.3);
    p = q > 0 && q < 1 ? lp(c, sj, J.L) : POSES.berdiri; p = campur(p, { shR: [-0.7, 0, 0.15], elR: -1.0, shL: [-0.7, 0, -0.15], elL: -1.0, gripR: 0.8, gripL: 0.8 }, 1);
  }
  if (ps === 'datangJalan') { // datang dari jalan di depan toko (langkah berbasis jarak), berhenti menghadap kedua teman
    const ex = U.ex ??= c.root.position.x, ez = U.ez ??= c.root.position.z, r1 = U.r1 ??= c.root.rotation.y;
    const J = U.J ??= jalur([{ x: ex + 0.6, z: ez + 3.6 }, { x: ex + 0.3, z: ez + 1.4 }, { x: ex, z: ez }]), q = (LT - 0.3) / Math.max(1.5, LD - 0.8);
    const sj = trap(Math.max(0, Math.min(1, q))) * J.L, ps2 = diJalur(J, sj); c.root.position.x = ps2.x; c.root.position.z = ps2.z; c.root.rotation.y = q >= 1 ? r1 : arahJalur(J, Math.max(0.01, sj), r1);
    if (q < 1) p = q > 0 ? lp(c, sj, J.L) : POSES.berdiri;
  }
  if (ps === 'bangkit') { // duduk → berdiri cepat (condong, kaki mendorong) begitu pesan terbaca
    const k = mulus(0.25, 1.0, LT); p = campur(POSES.duduk, POSES.berdiri, k); p = tambah(p, { torsoX: 0.3 * Math.sin(Math.PI * k) }, 1);
    const bz = U.bz ??= c.root.position.z; c.root.position.z = bz + 0.3 * k;
  }
  if (ps === 'masukToko' || ps === 'keluarToko') { // berjalan ke pintu toko lalu masuk / keluar dari pintu ke depan bangku
    const ex = U.ex ??= c.root.position.x, ez = U.ez ??= c.root.position.z, masuk = ps === 'masukToko';
    const P = [{ x: ex, z: ez }, { x: 0.9, z: -1.7 }, { x: 0.9, z: -2.75 }]; const J = U.J ??= jalur(masuk ? P : P.slice().reverse());
    const q = masuk ? (LT - 0.05) / Math.max(0.9, LD - 0.1) : (LT - 0.3) / Math.min(2.4, Math.max(1.2, LD - 0.5)), sj = trap(Math.max(0, Math.min(1, q))) * J.L, ps2 = diJalur(J, sj);
    c.root.position.x = ps2.x; c.root.position.z = ps2.z; c.root.rotation.y = q >= 1 && !masuk ? 0.2 : arahJalur(J, Math.max(0.01, sj), Math.PI);
    p = q > 0 && q < 1 ? lp(c, sj, J.L) : POSES.berdiri; if (masuk && q >= 1) c.root.visible = false;
    const pt = S.scene.getObjectByName('pintuToko'), buka = masuk ? mulus(0.55, 0.85, q) : 1 - mulus(0.45, 0.8, q); if (pt?.userData.leaf) pt.userData.leaf.rotation.y = -1.4 * buka;
  }
  if (ps === 'hpCari' || ps === 'hpPotret') { // membungkuk ambil buku dari kolong meja → letakkan terbuka → potret halaman (ponsel di atas buku)
    const bm = S.scene.getObjectByName('bukuMeja'); let raih = 0, taruh = 1;
    if (ps === 'hpCari') { if (!U.bk) { U.bk = box(0.27, 0.04, 0.36, '#2d7dd2', [0, 0, 0]); c.handOf(1).add(U.bk); U.bk.position.set(0, -0.18, 0.05); }
      raih = Math.sin(Math.PI * mulus(0.1, 1.5, LT)); taruh = mulus(1.5, 2.0, LT); U.bk.visible = LT > 0.8 && LT < 2.0; if (bm) bm.visible = LT >= 2.0; }
    const potret = mulus(2.0, 2.5, ps === 'hpCari' ? LT : LT + 3), geser = Math.sin(LT * 1.7) * 0.06;
    p = campur(p, { torsoX: 0.55, shL: [-0.4, 0, -0.1], elL: -0.2, headX: 0.35, kneeR: -0.3, kneeL: -0.3, legR: 0.25, legL: 0.25 }, raih);
    p = campur(p, { shR: [-1.15, 0, 0.1 + geser], elR: -0.55, shL: [-0.5, 0, -0.2], elL: -0.9, headX: 0.45, torsoX: 0.18 }, potret);
  }
  if (ps === 'hpSimpan') { // ponsel diturunkan hendak disimpan → bergetar (pesan masuk) → diangkat lagi ke depan wajah
    const turun = mulus(0.3, 1.0, LT) * (1 - mulus(LD * 0.55, LD * 0.55 + 0.5, LT)), getar = LT > LD * 0.5 && LT < LD * 0.5 + 0.5 ? Math.sin(LT * 90) * 0.02 : 0;
    p = campur(p, POSES.hp, 1); p = campur(p, { shR: [-0.15, 0, 0.25], elR: -0.5, headX: 0.15 }, turun); p = tambah(p, { elR: getar }, 1);
  }
  return p;
}
function aksiTaman(name, c, p, t, LT, LD, S, ps) {
  const U = c.userData || (c.userData = {});
  if (ps === 'datangTaman') { // datang dari jalan setapak (kanan depan), berhenti di depan teman-teman
    const ex = U.ex ??= c.root.position.x, ez = U.ez ??= c.root.position.z, r1 = U.r1 ??= c.root.rotation.y;
    const J = U.J ??= jalur([{ x: 1.8, z: 5.5 }, { x: 1.4, z: 2.4 }, { x: ex, z: ez }]), q = (LT - 0.2) / Math.max(1.6, LD - 0.7);
    const sj = trap(Math.max(0, Math.min(1, q))) * J.L, ps2 = diJalur(J, sj); c.root.position.x = ps2.x; c.root.position.z = ps2.z; c.root.rotation.y = q >= 1 ? r1 : arahJalur(J, Math.max(0.01, sj), r1);
    if (q < 1) p = q > 0 ? lp(c, sj, J.L) : POSES.berdiri;
  }
  if (ps === 'pasangHp') { // berjalan ke tripod, memasang ponsel (atur waktu), kembali ke barisan
    const ex = U.ex ??= c.root.position.x, ez = U.ez ??= c.root.position.z, r1 = U.r1 ??= c.root.rotation.y;
    if (!U.J) { U.J = jalur([{ x: ex, z: ez }, { x: 0.3, z: 1.4 }, { x: 0.1, z: 2.15 }]); U.ph = phone(); c.handOf(-1).add(U.ph); U.ph.position.set(0, -0.12, 0.1); }
    const pergi = (LT - 0.1) / 1.4, pulang = (LT - 2.6) / 1.4, J = U.J, hpT = S.scene.getObjectByName('hpTripod');
    let sj, mundur = false; if (pergi < 1) sj = trap(Math.max(0, pergi)) * J.L; else if (pulang <= 0) sj = J.L; else { sj = (1 - trap(Math.min(1, pulang))) * J.L; mundur = true; }
    const ps2 = diJalur(J, sj); c.root.position.x = ps2.x; c.root.position.z = ps2.z;
    const atTripod = pergi >= 1 && pulang <= 0; c.root.rotation.y = atTripod ? 0 : pulang >= 1 ? r1 : mundur ? arahJalur(J, Math.max(0.01, sj), r1) + Math.PI : arahJalur(J, Math.max(0.01, sj), 0);
    p = (pergi > 0 && pergi < 1) || (pulang > 0 && pulang < 1) ? lp(c, mundur ? J.L - sj : sj, J.L) : POSES.berdiri;
    const pasang = mulus(1.5, 2.1, LT); if (atTripod) p = campur(p, { shR: [-1.35, 0, 0.1], elR: -0.35, shL: [-1.2, 0, -0.1], elL: -0.4, headX: 0.1 }, Math.sin(Math.PI * mulus(1.4, 2.6, LT)));
    U.ph.visible = LT < 2.1; if (hpT) hpT.visible = LT >= 2.1;
  }
  if (ps === 'getarSaku') { // ponsel di saku bergetar → tangan menyentuh saku → dibiarkan → bergeser merapat ke Stefan
    const sentuh = Math.sin(Math.PI * mulus(0.5, 1.9, LT)), geser = mulus(LD * 0.55, LD * 0.55 + 0.6, LT), bx = U.bx ??= c.root.position.x;
    p = campur(p, { shR: [0.12, 0, 0.18], elR: -0.5, headX: 0.25, headY: -0.15 }, sentuh); c.root.position.x = bx - 0.17 * geser;
    if (LT > 0.3 && LT < 1.0) c.root.position.z += Math.sin(LT * 80) * 0.004;
  }
  if (ps === 'gayaFoto') { const k = mulus(0.1, 0.6, LT); p = campur(p, { shR: [-2.2, 0, 0.35], elR: -1.3, gripR: 0.4 }, k); } // tangan V ke atas saat hitungan
  const lmp = S.scene.getObjectByName('lampuTimer'); if (lmp) lmp.visible = Math.floor(t * 3) % 2 === 0;
  return p;
}
// JANJI | SETELAH UJIAN (js1)
function aksiTalang(name, c, p, t, LT, LD, S, ps) {
  const U = c.userData || (c.userData = {});
  const gelas = () => { if (!U.gl) { U.gl = esGelas(); c.handOf(1).add(U.gl); U.gl.position.set(0, -0.2, 0.08); U.gl.rotation.set(Math.PI / 2 + 0.9, 0, 0); U.gl.scale.setScalar(1.25); } return U.gl; };
  const PG = { shL: [-0.45, -0.55, -0.1], elL: -1.45 }; // gelas di depan dada (tangan kiri)
  if (ps === 'pegangGelas') { gelas(); p = campur(p, PG, 1); }
  if (ps === 'adukGelas') { gelas(); const ber = mulus(LD * 0.55, LD * 0.55 + 0.3, LT); // tangan kanan memutar sedotan lalu berhenti
    p = campur(p, PG, 1); p = campur(p, { shR: [-0.95, 0, 0.35 + 0.08 * Math.sin(LT * 9) * (1 - ber)], elR: -1.45, headX: 0.3 * (1 - ber) }, 1); }
  if (ps === 'angkatGelas') { const g = gelas(), gm = S.scene.getObjectByName('gelasMeja'); const k = mulus(0.1, 0.8, LT); g.visible = LT > 0.45; if (gm) gm.visible = LT <= 0.45;
    p = campur(p, { shL: [-0.35, 0, -0.25], elL: -0.5, torsoX: 0.12 }, Math.sin(Math.PI * Math.min(1, LT / 0.9)) * 0.8); p = campur(p, { shL: [-1.05, 0, -0.1], elL: -1.5, headX: 0.05 }, mulus(0.5, 1.1, LT)); }
  if (ps === 'geserTas') { // Aldo meraih tas di kursi ujung → memindahkannya ke bangku di sampingnya
    const tas = U.tas ??= S.scene.getObjectByName('tasAldo'); const raih = mulus(0.1, 0.7, LT), bawa = mulus(0.8, 1.7, LT), lepas = mulus(1.8, 2.3, LT);
    if (tas) { tas.position.set(-1.95 + 0.75 * bawa, 0.5 + 0.25 * Math.sin(Math.PI * bawa) - 0.02 * bawa, -1.2 - 0.75 * bawa); tas.rotation.y = Math.PI / 2 * (1 - bawa); }
    p = campur(p, { shL: [-0.9, 0, -0.75], elL: -0.3, torsoZ: 0.22, torsoX: 0.15, headX: 0.3 }, raih * (1 - lepas)); }
  if (ps === 'dudukUjung') { // berjalan ke depan kursi ujung → berbalik → duduk mundur ke kursi
    const J = U.J ??= jalur([{ x: -1.95, z: -0.3 }, { x: -1.55, z: -0.75 }, { x: -1.55, z: -1.2 }]), q = (LT - 0.1) / 1.6, sj = trap(Math.max(0, Math.min(1, q))) * J.L, pp = diJalur(J, sj);
    const balik = mulus(1.7, 2.2, LT), duduk = mulus(2.1, 2.9, LT);
    c.root.position.x = pp.x - 0.4 * duduk; c.root.position.z = pp.z; c.root.rotation.y = q < 1 ? arahJalur(J, Math.max(0.01, sj), Math.PI) : Math.PI + (Math.PI / 2 - Math.PI) * balik;
    p = q > 0 && q < 1 ? lp(c, sj, J.L) : campur(campur(POSES.berdiri, { torsoX: 0.25 }, Math.sin(Math.PI * duduk)), POSES.duduk, duduk);
    if (U.gl) U.gl.visible = false; }
  if (ps === 'cariDompet') { // menepuk saku celana kiri-kanan lalu saku baju: dompet tidak ada
    const f = (LT % 1.6) / 1.6, sd = Math.floor(LT / 1.6) % 2; p = campur(p, sd ? { shR: [0.25, 0, 0.35], elR: -0.5, headX: 0.35, headY: -0.3 } : { shL: [0.25, 0, -0.35], elL: -0.5, headX: 0.35, headY: 0.3 }, Math.sin(Math.PI * f));
    p = campur(p, { headX: 0.1 }, mulus(LD - 0.8, LD - 0.3, LT)); }
  if (ps === 'sodorUang') { if (!U.uang) { U.uang = box(0.3, 0.004, 0.14, '#b98b4a', [0, -0.16, 0.08]); c.handOf(-1).add(U.uang); }
    p = campur(p, { shR: [-1.0, 0, 0.45], elR: -0.4, headX: 0.1 }, mulus(0.3, 1.0, LT)); }
  if (ps === 'angguk') p = campur(p, { headX: 0.22 * Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, LT - LD * 0.55) / 0.5))) }, 1);
  if (ps === 'pergiPenjual') { // berdiri dari bangku → mundur keluar bangku → berjalan ke kios
    const bx = U.bx ??= c.root.position.x, bz = U.bz ??= c.root.position.z, bangun = mulus(0.1, 0.9, LT);
    const J = U.J ??= jalur([{ x: bx, z: bz - 0.4 }, { x: bx + 1.3, z: bz - 1.0 }, { x: bx + 0.6, z: -3.45 }]), q = (LT - 1.1) / Math.max(1.8, LD - 1.4), sj = trap(Math.max(0, Math.min(1, q))) * J.L, pp = diJalur(J, sj);
    if (LT < 1.1) { c.root.position.z = bz - 0.4 * mulus(0.5, 1.0, LT); p = campur(POSES.duduk, combine(POSES.berdiri, { torsoX: 0.2 * (1 - mulus(0.6, 1.0, LT)) }), bangun); }
    else { c.root.position.x = pp.x; c.root.position.z = pp.z; c.root.rotation.y = arahJalur(J, Math.max(0.01, sj), Math.PI); p = q < 1 ? lp(c, sj, J.L) : POSES.berdiri; } }
  if (ps === 'bangkit') { const k = mulus(0.3, 1.2, LT); p = campur(POSES.duduk, combine(POSES.berdiri, { torsoX: 0.25 * (1 - mulus(0.8, 1.2, LT)) }), k);
    if (name === 'gelly') { const bx = U.bx ??= c.root.position.x; c.root.position.x = bx + 0.35 * k; } }
  return p;
}
function aksiDsp(name, c, p, t, LT, LD, S, ps) {
  const U = c.userData || (c.userData = {}), sc = S.scene, ob = n => sc.getObjectByName(n);
  const pegang = (key, sd, mk) => { if (!U[key]) { U[key] = mk(); c.handOf(sd).add(U[key]); } U[key].visible = true; return U[key]; };
  const uangT = (cl, tegak) => () => { const g = new THREE.Group(); for (let i = 0; i < 3; i++) g.add(tegak ? box(0.17, 0.085, 0.006, cl, [0.02 * i, -0.08, 0.1 + i * 0.008]) : box(0.17, 0.006, 0.085, cl, [0, -0.1 + i * 0.008, 0.09 + i * 0.006])); return g; };
  const kantongT = () => { const g = new THREE.Group(); g.add(box(0.34, 0.34, 0.2, '#f7f7f2', [0, -0.28, 0.02], { round: 0.05 })); g.add(box(0.12, 0.08, 0.1, '#f1c40f', [0.06, -0.08, 0.02])); g.add(box(0.1, 0.1, 0.08, '#e74c3c', [-0.06, -0.09, 0])); return g; };
  const jalanDari = (pts, tunda, rAkhir) => { const ex = U.ex ??= c.root.position.x, ez = U.ez ??= c.root.position.z, r1 = U.r1 ??= (rAkhir ?? c.root.rotation.y);
    const J = U.J ??= jalur([...pts, { x: ex, z: ez }]), q = (LT - 0.2 - tunda) / Math.max(2.4, LD * 0.7), sj = trap(Math.max(0, Math.min(1, q))) * J.L, ps2 = diJalur(J, sj);
    c.root.position.x = ps2.x; c.root.position.z = ps2.z; c.root.rotation.y = q >= 1 ? r1 : arahJalur(J, Math.max(0.01, sj), r1); return q < 1 && q > 0 ? lp(c, sj, J.L) : POSES.berdiri; };
  const tunda = name === 'adik' ? 0.8 : 0;
  if (ps === 'masukToko') p = jalanDari([{ x: -6.0, z: -1.6 }, { x: -4.5, z: -1.45 }, { x: -2.6, z: 0.5 }], tunda);
  if (ps === 'keluarToko') { pegang('kt', 1, kantongT); if (ob('kantongMeja')) ob('kantongMeja').visible = false; const sx = U.sx ??= c.root.position.x, sz = U.sz ??= c.root.position.z;
    const J = U.J ??= jalur([{ x: sx, z: sz }, { x: -2.6, z: 0.5 }, { x: -4.5, z: -1.45 }, { x: -6.3, z: -1.6 }]), q = (LT - 0.2) / Math.max(2.4, LD * 0.5), sj = trap(Math.max(0, Math.min(1, q))) * J.L, ps2 = diJalur(J, sj);
    c.root.position.x = ps2.x; c.root.position.z = ps2.z; c.root.rotation.y = arahJalur(J, Math.max(0.01, sj), -Math.PI / 2); c.root.visible = q < 1; p = q < 1 && q > 0 ? lp(c, sj, J.L) : POSES.berdiri; p = campur(p, { shL: [-0.12, 0, -0.14], elL: -0.25 }, 1); }
  if (ps === 'masukUji') { // masuk dari pintu dengan langkah berbasis jarak, kecepatan jalan biasa (±1,2 m/dtk), berhenti di depan meja
    const ex = U.ex ??= c.root.position.x, ez = U.ez ??= c.root.position.z, J = U.J ??= jalur([{ x: -4.7, z: -1.45 }, { x: -2.7, z: 0.45 }, { x: ex, z: ez }]);
    const q = (LT - 0.1) / (J.L / 1.2), sj = trap(Math.max(0, Math.min(1, q))) * J.L, ps2 = diJalur(J, sj); c.root.position.x = ps2.x; c.root.position.z = ps2.z;
    c.root.rotation.y = q >= 1 ? (U.r1 ??= c.root.rotation.y) : arahJalur(J, Math.max(0.01, sj), U.r1 ??= c.root.rotation.y); if (q > 0 && q < 1) p = lp(c, sj, J.L); }
  if (ps === 'tunjukHp') { const k = mulus(1.15, 1.5, LT) * (1 - mulus(2.6, 3.1, LT)); p = campur(p, { shR: [-1.05, 0, 0.2], elR: -0.25, torsoX: 0.06 }, k); p = tambah(p, { headX: 0.22, headY: 0.25 }, k); }
  if (ps === 'raihHpDsp' || ps === 'pegangHpDsp') { // HP bergetar di meja → lihat → raih → genggam → angkat ke depan dada
    const ph = U.hpU ??= (() => { const h = phone(); h.scale.setScalar(0.9); h.draw(x => drawLock(x, { time: '16.05', notifs: [{ title: 'Gelly', body: 'Do, besok nongkrong. Kamu ikut, ya!', av: {} }] })); return h; })(); // layar menyala: notifikasi pesan
    const ambil = ps === 'pegangHpDsp' ? 0 : 1.0, lihat = mulus(0.15, 0.45, LT), raih = mulus(0.45, 0.95, LT) * (1 - mulus(1.05, 1.55, LT)), angkat = ps === 'pegangHpDsp' ? 1 : mulus(1.05, 1.55, LT);
    if (LT < ambil) { if (ph.parent !== sc) sc.add(ph); const g = LT < 0.9 ? Math.sin(LT * 90) * 0.012 : 0; ph.position.set(0.42 + g, 1.08, -0.42); ph.rotation.set(-Math.PI / 2, 0, 0.35 + g * 4); }
    else { const h = c.handOf(-1); if (ph.parent !== h) h.add(ph); ph.position.set(0, -0.1, 0.09); ph.rotation.set(0, 0, Math.PI); }
    p = tambah(p, { headX: 0.35 }, lihat * (1 - angkat));
    p = campur(p, { shR: [-1.25, 0, 0.18], elR: -0.2, torsoX: 0.2, gripR: 0.7 }, raih);
    p = campur(p, { ...POSES.hp, headX: ps === 'pegangHpDsp' ? 0.05 : 0.32 }, angkat); }
  if (ps === 'hitungUang' || ps === 'hitungKembalian') { // memegang lembaran uang di atas meja; hitungUang = jempol menghitung, hitungKembalian = berhenti
    pegang('ul', 1, uangT(ps === 'hitungUang' ? '#7a5aa8' : '#2e8b57')); const f = ps === 'hitungUang' ? Math.sin(LT * 6) * 0.08 : Math.sin(Math.min(LT, 0.9) * 6) * 0.08 * (1 - mulus(0.5, 0.9, LT));
    p = campur(p, { shL: [-0.85, 0, -0.08], elL: -1.25, shR: [-0.8 + f, 0, 0.12], elR: -1.2, headX: 0.38, torsoX: 0.08 }, mulus(0, 0.4, LT)); }
  if (ps === 'taruhKembalian') { const ul = pegang('ul', 1, uangT('#2e8b57')), k = mulus(0.2, 1.0, LT), km = ob('kembaliMeja'); ul.visible = k < 1; if (km) km.visible = k >= 1;
    const tap = LT > 1.2 ? Math.max(0, Math.sin((LT - 1.2) * 5)) * (LT < LD - 0.4 ? 1 : 0) : 0;
    p = campur(p, { shL: [-0.85 - 0.25 * k, 0, -0.08], elL: -1.25 + 0.6 * k, shR: [-1.0 - 0.1 * tap, 0, 0.1], elR: -0.75 + 0.15 * tap, headX: 0.42, torsoX: 0.12 }, mulus(0, 0.4, LT)); }
  if (ps === 'ambilRak') { // menoleh & memutar badan ke rak samping → raih bungkus gula/mi → putar kembali → taruh di meja
    const r0 = U.r0 ??= c.root.rotation.y, putar = Math.sin(Math.PI * mulus(0.1, LD - 0.3, LT)), raih = Math.sin(Math.PI * mulus(0.5, LD * 0.55, LT)), it = pegang('br', -1, () => box(0.16, 0.2, 0.1, '#fbfbf5', [0, -0.14, 0.08]));
    it.visible = LT > LD * 0.33 && LT < LD - 0.35; c.root.rotation.y = r0 - 1.35 * putar; const bm = ob('barangMeja'); if (bm) bm.visible = LT >= LD - 0.35;
    p = campur(p, { shR: [-1.25 - 0.2 * raih, 0, 0.1], elR: -0.35, torsoX: 0.12 * raih, headX: 0.05 }, Math.max(raih, it.visible ? 0.7 : 0)); }
  if (ps === 'masukKantong') { const kt = ob('kantongMeja'), bm = ob('barangMeja'), k = mulus(0.2, LD - 0.4, LT); if (kt) kt.visible = true; if (bm) bm.visible = k < 0.85;
    const ayun = Math.sin(LT * 4.2) * 0.12 * (1 - mulus(LD - 0.6, LD - 0.2, LT));
    p = campur(p, { shR: [-1.0 + ayun, 0, 0.18], elR: -0.7, shL: [-0.95, 0, -0.1], elL: -0.6, headX: 0.42, torsoX: 0.12 }, mulus(0, 0.35, LT)); }
  if (ps === 'sodorUang') { const ul = pegang('u50', -1, uangT('#2f6fb5', true)), k = mulus(0.2, 0.9, LT), um = ob('uangMeja'); ul.visible = LT < LD * 0.75; if (um) um.visible = LT >= LD * 0.75;
    p = campur(p, { ...POSES.serahUang, headX: 0.15 }, k * (1 - mulus(LD * 0.75, LD * 0.75 + 0.5, LT))); }
  if (ps === 'tarikLengan') { const k = mulus(0.2, 0.8, LT), tug = Math.max(0, Math.sin(LT * 7)) * 0.12 * k; p = campur(p, { shR: [-0.95 + tug, 0, 0.55], elR: -0.5, torsoY: -0.2, headX: -0.18 }, k); }
  if (ps === 'serahKantong') { const kt = pegang('kt', 1, kantongT), km = ob('kantongMeja'), k = mulus(0.3, 1.1, LT), lepas = LT > LD * 0.6; if (km) km.visible = false; kt.visible = !lepas;
    p = campur(p, { shL: [-1.0, 0, -0.55], elL: -0.35, torsoY: 0.25 }, k * (lepas ? 1 - mulus(LD * 0.6, LD * 0.6 + 0.5, LT) : 1)); }
  if (ps === 'terimaKantong') { const kt = pegang('kt', 1, kantongT); kt.visible = LT > LD * 0.6; p = campur(p, { shL: [-0.9, 0, 0.3], elL: -0.4 }, mulus(LD * 0.4, LD * 0.6, LT) * (1 - mulus(LD * 0.65, LD * 0.65 + 0.6, LT) * 0.75)); }
  if (/^(rogohDompet|pegangDompet|simpanDompet)$/.test(ps)) { const dp = pegang('dp', -1, () => { const g = new THREE.Group(); g.add(box(0.16, 0.1, 0.03, '#5a3b25', [0, -0.11, 0.09], { round: 0.01 })); g.add(box(0.15, 0.006, 0.03, '#2f6fb5', [0, -0.055, 0.09])); return g; });
    if (ps === 'rogohDompet') { const k = mulus(0.2, 0.8, LT), ang = mulus(0.9, 1.6, LT); dp.visible = LT > 0.85; p = campur(p, { shR: [0.35, 0, 0.25], elR: -0.5, torsoY: -0.15 }, k * (1 - ang)); p = campur(p, { ...POSES.uang, headX: 0.3 }, ang); }
    if (ps === 'pegangDompet') { const sod = mulus(LD * 0.35, LD * 0.35 + 0.7, LT); p = campur(p, { ...POSES.uang, headX: 0.1 }, 1 - sod * 0.6); p = campur(p, { shR: [-1.1, 0, 0.15], elR: -0.55, headX: 0 }, sod * 0.6); }
    if (ps === 'simpanDompet') { const k = mulus(0.3, 1.2, LT); dp.visible = LT < 1.1; p = campur({ ...p, ...POSES.uang }, { shR: [0.35, 0, 0.25], elR: -0.5, torsoY: -0.12 }, k * (1 - mulus(1.4, 2.0, LT))); } }
  if (ps === 'geleng') { const k = mulus(0.1, 0.4, LT) * (1 - mulus(1.6, 2.0, LT)); p = campur(p, { headY: Math.sin(LT * 7) * 0.22 * k, headX: 0.1 }, 1); }
  if (ps === 'tarikNapas') { const k = Math.sin(Math.PI * mulus(0.1, 2.2, LT)); p = campur(p, { bahu: 0.06 * k, torsoX: -0.08 * k, headX: -0.1 * k }, 1); if (LT > 2.2) p = campur(p, { bahu: -0.03, torsoX: 0.05 }, mulus(2.2, 2.8, LT)); }
  if (ps === 'longok') { const k = mulus(0.1, 0.8, LT); p = campur(p, { torsoZ: -0.22, torsoX: 0.1, headZ: -0.15, shR: [-0.3, 0, 0.35], elR: -0.6 }, k); }
  return p;
}
function aksiDijual(name, c, p, t, LT, LD, S, ps) {
  const U = c.userData || (c.userData = {});
  const dslr = () => { if (!U.dslr) { const g = new THREE.Group(); g.add(box(0.15, 0.1, 0.075, '#1d1d1f', [0, 0, 0])); g.add(box(0.05, 0.035, 0.05, '#2b2b2e', [0.03, 0.065, 0]));
      const ln = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.038, 0.09, 16), new THREE.MeshBasicMaterial({ color: '#111' })); ln.rotation.x = Math.PI / 2; ln.position.set(0, 0, 0.075); g.add(ln);
      const lyr = box(0.11, 0.07, 0.006, '#3b6fa0', [0, 0, -0.04]); g.add(lyr); U.lyr = lyr; // layar belakang
      const tali = box(0.012, 0.012, 0.32, '#c0392b', [0, 0.06, -0.02], { rot: [0, Math.PI / 2, 0] }); tali.visible = false; g.add(tali); U.tali = tali;
      const L2 = new THREE.PointLight('#ffffff', 0, 6, 1.2); L2.position.set(0, 0.1, 0.3); g.add(L2); U.kilatL = L2; U.dslr = g;
      c.handOf(-1).add(g); g.position.set(-0.12, -0.1, 0.16); g.rotation.set(0, Math.PI, 0); g.scale.setScalar(1.7); } return U.dslr; };
  const kantong = () => { if (!U.kt) { const g = new THREE.Group(); g.add(box(0.36, 0.36, 0.22, '#f7f7f2', [0, -0.3, 0.02], { round: 0.05 })); g.add(box(0.14, 0.1, 0.02, '#c0392b', [0, -0.28, 0.14])); c.handOf(1).add(g); U.kt = g; } return U.kt; };
  const jepret = (tJ) => { const k = LT > tJ && LT < tJ + 0.12 ? 1 : 0; U.kilatL.intensity = k * 4; if (S.scene.userData) S.scene.userData.kilatFoto = k; };
  if (ps === 'bawaKantong') { kantong(); p = campur(p, { shL: [-0.12, 0, -0.14], elL: -0.2 }, 1); }
  if (ps === 'angkatKantong') { kantong(); p = campur(p, { shL: [-0.75, 0, -0.2], elL: -0.9 }, mulus(0.3, 1.0, LT)); }
  if (ps === 'keluarkanKamera') { const kt = kantong(), g = dslr(); const k = mulus(0.4, 1.4, LT); // tangan kanan masuk kantong → kamera keluar → kantong turun, pasang tali
    p = campur(p, { shL: [-0.7, 0, -0.15], elL: -0.9, shR: [-0.75, 0, 0.35], elR: -1.2, headX: 0.4 }, mulus(0.1, 0.5, LT));
    p = campur(p, { shL: [-0.12, 0, -0.14], elL: -0.2, shR: [-0.55, 0, 0.12], elR: -1.75, headX: 0.35 }, k); g.visible = LT > 0.9; U.tali.visible = LT > LD * 0.6;
    if (LT > LD * 0.55) p = tambah(p, { shL: [-0.4, 0, 0.45], elL: -1.6 }, mulus(LD * 0.55, LD * 0.7, LT)); }
  if (ps === 'pegangKamera') { const g = dslr(); U.tali.visible = true; p = campur(p, { shR: [-0.55, 0, 0.12], elR: -1.75, shL: [-0.5, 0, 0.3], elL: -1.8 }, 1); g.visible = true; }
  if (ps === 'potretKamera' || ps === 'cobaKamera') { dslr(); U.tali.visible = name === 'stefan'; const angkat = mulus(0.1, 0.7, LT);
    p = campur(p, { shR: [-0.55, 0, 0.12], elR: -1.75, shL: [-0.5, 0, 0.3], elL: -1.8 }, 1); p = campur(p, { ...POSES.potret, headX: 0.1 }, angkat); jepret(Math.min(1.2, LD * 0.5)); }
  if (ps === 'turunKamera') { dslr(); p = campur({ ...p, ...POSES.potret }, { shR: [-0.95, 0, 0.1], elR: -1.25, shL: [-0.85, 0, 0.25], elL: -1.3, headX: 0.2 }, mulus(0.2, 0.9, LT)); }
  if (ps === 'tunjukHasil') { const g = dslr(); U.tali.visible = true; const k = mulus(0.2, 0.9, LT); p = campur(p, { shR: [-0.95, 0, 0.05], elR: -0.8, shL: [-0.9, 0, -0.05], elL: -0.85 }, k);
    g.rotation.set(0, Math.PI * (1 - k), 0); U.lyr.material.color.set('#9fd0ee'); }
  if (ps === 'lihatHasil') p = campur(p, { headX: 0.35, torsoX: 0.12 }, mulus(0.2, 0.8, LT));
  if (ps === 'rapikanRambut') { const f = mulus(0.1, 0.5, LT) * (1 - mulus(LD - 0.6, LD - 0.1, LT)); p = campur(p, { shR: [-2.4, 0, 0.6], elR: -1.6 + 0.2 * Math.sin(LT * 7), shL: [-2.3, 0, -0.6], elL: -1.6 }, f); }
  if (ps === 'jalanPintu') { const ex = U.ex ??= c.root.position.x, ez = U.ez ??= c.root.position.z, r1 = U.r1 ??= c.root.rotation.y;
    const J = U.J ??= jalur([{ x: -0.6, z: 0.85 }, { x: -2.5, z: 0.7 }, { x: ex, z: ez }]), q = (LT - 0.2) / Math.max(1.8, LD * 0.7);
    const sj = trap(Math.max(0, Math.min(1, q))) * J.L, ps2 = diJalur(J, sj); c.root.position.x = ps2.x; c.root.position.z = ps2.z; c.root.rotation.y = q >= 1 ? r1 : arahJalur(J, Math.max(0.01, sj), Math.PI);
    p = q < 1 && q > 0 ? lp(c, sj, J.L) : POSES.berdiri; }
  if (ps === 'gayaFoto') p = campur(p, { shR: [-0.2, 0, 0.5], elR: -1.9, shL: [-0.2, 0, -0.5], elL: -1.9, headX: -0.05 }, mulus(0.1, 0.6, LT)); // tangan di pinggang
  return p;
}
function aksiIbu(name, c, p, t, LT, LD, S, ps) {
  const U = c.userData || (c.userData = {});
  const pegang = (key, sd, mk) => { if (!U[key]) { U[key] = mk(); c.handOf(sd).add(U[key]); } return U[key]; };
  const kantongT = () => { const g = new THREE.Group(); g.add(box(0.36, 0.38, 0.22, '#f7f7f2', [0, -0.3, 0.02], { round: 0.05 })); g.add(box(0.1, 0.12, 0.08, '#f1c40f', [0.05, -0.08, 0.02])); return g; };
  if (ps === 'masukDalam') { // keluar dari dalam rumah (kanan) → berjalan → berhenti menatap belanjaan
    const ex = U.ex ??= c.root.position.x, ez = U.ez ??= c.root.position.z, r1 = U.r1 ??= c.root.rotation.y;
    const J = U.J ??= jalur([{ x: 5.4, z: -0.4 }, { x: 4.2, z: -1.0 }, { x: ex, z: ez }]), q = (LT - 0.2) / Math.max(1.8, LD * 0.55);
    const sj = trap(Math.max(0, Math.min(1, q))) * J.L, ps2 = diJalur(J, sj); c.root.position.x = ps2.x; c.root.position.z = ps2.z; c.root.rotation.y = q >= 1 ? r1 : arahJalur(J, Math.max(0.01, sj), r1);
    p = q < 1 && q > 0 ? lp(c, sj, J.L) : campur(POSES.berdiri, { headX: 0.3 }, mulus(LD * 0.6, LD * 0.6 + 0.6, LT));
  }
  if (ps === 'bawaDuaKantong') { pegang('k1', -1, kantongT); pegang('k2', 1, kantongT); p = campur(p, { shR: [-0.1, 0, 0.12], elR: -0.15, shL: [-0.1, 0, -0.12], elL: -0.15, torsoX: 0.05, bahu: -0.03 }, 1); }
  if (ps === 'susunRak') { // ambil barang di tangan → angkat ke rak → dorong masuk, berulang pelan
    const it = pegang('bx', -1, () => box(0.16, 0.2, 0.14, '#3498db', [0, -0.16, 0.06])), f = (LT % 2.2) / 2.2, naik = Math.sin(Math.PI * Math.min(1, f / 0.7));
    it.visible = f < 0.6; p = campur(p, { shR: [-1.5 - 0.3 * naik, 0, 0.1], elR: -0.5 + 0.2 * naik, shL: [-0.4, 0, -0.1], elL: -0.6, headX: -0.15 * naik }, 0.3 + 0.7 * naik);
  }
  if (ps === 'ambilGula') { // membungkuk ke kantong → genggam bungkus gula → tegak lagi membawanya
    const turun = Math.sin(Math.PI * mulus(0.6, LD * 0.75, LT)), gu = pegang('gu', -1, () => { const g = new THREE.Group(); for (let i = 0; i < 3; i++) g.add(box(0.12, 0.16, 0.07, '#fbfbf5', [(i - 1) * 0.06, -0.15, 0.06 + i * 0.02])); return g; });
    gu.visible = LT > LD * 0.42; p = campur(p, { torsoX: 0.7, headX: 0.25, shR: [-1.0, 0, 0.1], elR: -0.2, hipsY: -0.08 }, turun);
    if (LT > LD * 0.42) p = campur(p, { shR: [-0.7, 0, 0.15], elR: -1.0 }, 1 - turun);
  }
  if (ps === 'periksaDaftar') { const kt = pegang('kt', 1, () => { const g = new THREE.Group(); g.add(box(0.22, 0.3, 0.01, '#fdfdf5', [0, -0.14, 0.12])); for (let i = 0; i < 5; i++) g.add(box(0.15, 0.012, 0.012, '#2c3e50', [-0.02, -0.06 - i * 0.045, 0.13])); return g; });
    kt.rotation.x = -0.6; p = campur(p, { shL: [-0.9, 0, -0.15], elL: -1.2, headX: 0.35, shR: [-0.5, 0, 0.1], elR: -0.9 }, mulus(0, 0.5, LT)); }
  if (ps === 'angkatKantong') { // jongkok → genggam kantong di lantai → berdiri mengangkatnya → berjalan (lp) ke dekat rak
    const k2 = S.scene.getObjectByName('kantong2'), kt = pegang('kk', -1, kantongT), bx = U.bx ??= c.root.position.x, bz = U.bz ??= c.root.position.z, r0 = U.r0 ??= c.root.rotation.y;
    const jk = Math.sin(Math.PI * mulus(0.4, 2.6, LT)), ambil = LT > 1.5; kt.visible = ambil; if (k2) k2.visible = !ambil;
    const J = U.J ??= jalur([{ x: bx, z: bz }, { x: 2.5, z: -3.3 }, { x: 2.2, z: -3.85 }]), q = (LT - 2.7) / Math.max(1.2, LD - 3.2), sj = trap(Math.max(0, Math.min(1, q))) * J.L;
    if (q > 0) { const ps2 = diJalur(J, sj); c.root.position.x = ps2.x; c.root.position.z = ps2.z; c.root.rotation.y = q >= 1 ? -1.75 : arahJalur(J, Math.max(0.01, sj), -1.75); p = q < 1 ? lp(c, sj, J.L) : POSES.berdiri; }
    else { c.root.rotation.y = r0; p = campur(POSES.berdiri, { ...POSES.jongkok, shR: [-0.6, 0, 0.1], elR: -0.2 }, jk); }
    p = campur(p, { shR: [-0.15, 0, 0.12], elR: -0.2 }, ambil && jk < 0.5 ? 1 : 0);
  }
  if (ps === 'susunBawah') { // jongkok di depan rak bawah, menata barang: ambil dari kantong → dorong ke rak
    const f = (LT % 2.0) / 2.0, dorong = Math.sin(Math.PI * Math.min(1, f / 0.6)), it = pegang('bb', -1, () => box(0.16, 0.2, 0.14, '#e67e22', [0, -0.16, 0.06]));
    it.visible = f < 0.5; p = campur(p, { ...POSES.jongkok, shR: [-1.1 - 0.3 * dorong, 0, 0.1], elR: -0.4, shL: [-0.5, 0, -0.1], elL: -0.6, headX: 0.35 }, mulus(0, 0.6, LT));
  }
  if (ps === 'letakHp') { const hp = S.scene.getObjectByName('hpKasir'), lepas = LT > 1.0; if (!U.ph) { U.ph = phone(); c.handOf(-1).add(U.ph); U.ph.position.set(0, -0.12, 0.1); }
    U.ph.visible = !lepas; if (hp) hp.visible = lepas; p = campur(POSES.hp, { shR: [-0.8, 0, 0.2], elR: -0.4, headX: 0.25, torsoX: 0.1 }, mulus(0.2, 1.0, LT) * (1 - mulus(1.3, 1.9, LT))); if (LT > 1.9) p = POSES.berdiri; }
  if (ps === 'simpanHp') { if (!U.ph) { U.ph = phone(); c.handOf(-1).add(U.ph); U.ph.position.set(0, -0.12, 0.1); } U.ph.visible = LT < 1.1;
    p = campur(POSES.hp, { shR: [0.15, 0, 0.2], elR: -0.45 }, mulus(0.3, 1.1, LT)); if (LT > 1.6) p = POSES.berdiri; }
  if (/^(tegakBadan|tahanNapas|hembusNapas|rekamVn|gulirHp)$/.test(ps)) { if (!U.ph) { U.ph = phone(); c.handOf(-1).add(U.ph); U.ph.position.set(0, -0.12, 0.1); U.ph.rotation.set(0, 0, Math.PI); }
    let q = POSES.hp;
    if (ps === 'tegakBadan') q = campur(combine(POSES.hp, { torsoX: 0.28, headX: 0.35 }), { torsoX: -0.08, headX: 0.05, bahu: 0.04 }, mulus(0.3, 0.9, LT)); // membungkuk → tegak kaku
    if (ps === 'tahanNapas') q = combine(POSES.hp, { bahu: 0.06 * mulus(0.2, 0.6, LT), torsoX: -0.04, headX: 0.25 });
    if (ps === 'hembusNapas') { const k = mulus(0.2, 1.4, LT); q = combine(POSES.hp, { bahu: 0.05 - 0.09 * k, torsoX: 0.18 * k, headX: 0.15 + 0.2 * k }); }
    if (ps === 'rekamVn') q = campur(POSES.hp, { shR: [-1.35, 0, 0.35], elR: -1.9, headX: 0.1 }, mulus(0.2, 0.8, LT)); // ponsel didekatkan ke mulut
    if (ps === 'gulirHp') q = combine(POSES.hp, { gripR: 0.3 + 0.3 * Math.abs(Math.sin(LT * 5)), headX: 0.4 });
    p = q; }
  if (ps === 'tatapPintu') p = campur(p, { headY: 0.75, torsoY: 0.25, headX: 0.05 }, mulus(0.2, 0.8, LT));
  if (ps === 'tatapHp') { if (!U.ph) { U.ph = phone(); c.handOf(-1).add(U.ph); U.ph.position.set(0, -0.12, 0.1); } p = campur(p, { shR: [-0.55, 0, 0.15], elR: -1.1, headX: 0.45 }, mulus(0.2, 0.9, LT)); }
  return p;
}
function aksiJanji(name, c, p, t, LT, LD, S, ps) {
  const U = c.userData || (c.userData = {});
  if (ps === 'geserJauh') { // menggeser duduk menjauh di bangku (terkejut, badan condong menjauh)
    const bx = U.bx ??= c.root.position.x, k = mulus(LD * 0.45, LD * 0.45 + 0.7, LT);
    c.root.position.x = bx + 0.55 * k; const dor = Math.sin(Math.PI * mulus(LD * 0.45, LD * 0.45 + 0.7, LT));
    p = tambah(p, { torsoX: 0.12 * dor, torsoZ: -0.08 * k, shL: [-0.3 * dor, 0, -0.25 * dor], headY: 0.35 * k }, 1);
  }
  if (ps === 'bukaDompet' || ps === 'tutupDompet') { // dompet dari saku → diangkat → dibuka (isi satu lembar 15 ribu); tutupDompet: terbuka → ditutup cepat
    if (!U.dp) { const g = new THREE.Group(), kiri = box(0.13, 0.1, 0.02, '#5a3420', [-0.065, 0, 0], { round: 0.01 }), kanan = new THREE.Group(); kanan.add(box(0.13, 0.1, 0.02, '#4a2a18', [0.065, 0, 0], { round: 0.01 }));
      kanan.add(box(0.11, 0.06, 0.005, '#8e6bbf', [0.065, 0.01, 0.012])); g.add(kiri, kanan); U.dpK = kanan; U.dp = g; c.handOf(-1).add(g); g.position.set(0, -0.14, 0.1); g.rotation.set(-0.5, 0, 0); }
    const buka = ps === 'bukaDompet' ? mulus(1.2, 1.9, LT) : 1 - mulus(0.2, 0.55, LT), angkat = ps === 'bukaDompet' ? mulus(0.3, 1.1, LT) : 1 - mulus(0.6, 1.4, LT);
    U.dp.visible = ps === 'bukaDompet' ? LT > 0.5 : LT < 1.2; U.dpK.rotation.y = -Math.PI * 0.85 * (1 - buka);
    p = campur(p, { shR: [0.15, 0, 0.2], elR: -0.45 }, ps === 'bukaDompet' ? Math.sin(Math.PI * mulus(0, 0.8, LT)) : 0);
    p = campur(p, { shR: [-1.05, 0, 0.25], elR: -1.0, shL: [-0.9, 0, -0.2], elL: -0.9 * buka, headX: 0.3, torsoX: 0.08 }, angkat);
  }
  if (ps === 'lipatTangan') p = campur(p, AKSI_POSE.silang, mulus(0, 0.6, LT));
  if (ps === 'balikAmplop') { // amplop di meja diangkat → dibalik di atas meja → sepuluh ribu & struk berjatuhan → amplop kosong diletakkan
    const am = S.scene.getObjectByName('amplopMeja'), st = S.scene.getObjectByName('strukMeja'); if (!U.ah) { U.ah = box(0.36, 0.05, 0.24, '#d9c49a', [0, 0, 0]); c.handOf(1).add(U.ah); U.ah.position.set(0, -0.16, 0.1); }
    const angkat = mulus(0.2, 0.9, LT), balik = mulus(0.9, 1.4, LT), taruh = mulus(LD - 1.0, LD - 0.4, LT); U.ah.visible = LT > 0.3 && LT < LD - 0.45; if (am) am.visible = !U.ah.visible;
    U.ah.rotation.z = Math.PI * 0.9 * balik * (1 - taruh); if (st) { st.visible = LT > 1.2; st.position.y = 0.805 + Math.max(0, 0.25 * (1 - mulus(1.2, 1.7, LT))); }
    p = campur(p, { shL: [-1.15, 0, -0.2], elL: -0.5, torsoX: 0.1, headX: 0.3 }, angkat * (1 - taruh));
  }
  if (ps === 'tunjukStruk') { // ambil satu struk dari tumpukan → diangkat, disodorkan ke arah Lara
    if (!U.sk) { U.sk = box(0.09, 0.2, 0.004, '#fbfbf2', [0, -0.18, 0.08]); for (let i = 0; i < 6; i++) U.sk.add(box(0.06, 0.006, 0.006, '#555', [0, 0.07 - i * 0.025, 0.004])); c.handOf(-1).add(U.sk); }
    const raih = Math.sin(Math.PI * mulus(0.1, 1.0, LT)), angkat = mulus(0.8, 1.6, LT); U.sk.visible = LT > 0.55;
    p = campur(p, { shR: [-0.75, 0, 0.1], elR: -0.25, torsoX: 0.15, headX: 0.3 }, raih * (1 - angkat)); p = campur(p, { shR: [-1.45, 0, 0.05], elR: -0.35, headX: 0.05 }, angkat);
  }
  if (ps === 'geserMendekat') { const bz = U.bz ??= c.root.position.z, k = mulus(LD * 0.4, LD * 0.4 + 0.8, LT), dor = Math.sin(Math.PI * k); c.root.position.z = bz + 0.12 * k;
    p = tambah(p, { torsoX: 0.22 * k + 0.08 * dor, headX: 0.1 * k }, 1); }
  if (ps === 'taruhBuku') { // buku dari tas → disodorkan → diletakkan tepat di depan Eki
    const bk = S.scene.getObjectByName('bukuEki'); if (!U.bh) { U.bh = box(0.55, 0.035, 0.36, '#c0392b', [0, 0, 0]); c.handOf(-1).add(U.bh); U.bh.position.set(0, -0.15, 0.12); }
    const ambil = mulus(0.1, 0.7, LT), maju = mulus(0.7, 1.5, LT), lepas = LT > 1.55; U.bh.visible = LT > 0.45 && !lepas; if (bk) bk.visible = lepas;
    p = campur(p, { shR: [0.15, 0, 0.35], elR: -0.3, headY: -0.3 }, ambil * (1 - maju)); p = campur(p, { shR: [-1.15, 0, 0.1], elR: -0.2, torsoX: 0.25, headX: 0.3 }, maju * (1 - mulus(1.9, 2.5, LT)));
  }
  if (ps === 'putarBuku') { // dua tangan memutar buku → digeser ke tengah meja
    const bk = S.scene.getObjectByName('bukuEki'), k = mulus(0.4, 1.6, LT); if (bk) { bk.visible = true; bk.position.x = -0.55 + 0.5 * k; bk.position.z = -1.42 + 0.27 * k; bk.rotation.y = Math.PI - Math.PI / 2 * k; }
    p = campur(p, { shR: [-1.0, 0, 0.1], elR: -0.3, shL: [-1.0, 0, -0.1], elL: -0.3, torsoX: 0.25, headX: 0.35 }, Math.sin(Math.PI * mulus(0.1, 2.0, LT)));
  }
  if (ps === 'sodorBuku') { const bj = S.scene.getObjectByName('bukuJustin'), k = mulus(0.3, 1.1, LT); if (bj) { bj.position.x = 1.0 - 0.6 * k; bj.position.z = -1.5 + 0.25 * k; }
    p = campur(p, { shL: [-1.1, 0, -0.1], elL: -0.25, torsoX: 0.2, headX: 0.2 }, Math.sin(Math.PI * mulus(0.1, 1.9, LT)) * 0.5 + 0.5 * k * (1 - mulus(1.8, 2.4, LT))); }
  if (ps === 'bacaLirik') { const ke = mulus(LD * 0.5, LD * 0.5 + 0.4, LT); p = campur(p, { headX: 0.4, torsoX: 0.1 }, mulus(0, 0.5, LT)); p = campur(p, { headY: -0.35, headX: 0.25 }, ke); }

  if (ps === 'tatapAmplop') { // mata ke amplop di depan Lara → ditahan → turun ke uang jajan di dekat tangan
    const ke = mulus(0.2, 0.7, LT), turun = mulus(LD * 0.5, LD * 0.5 + 0.5, LT);
    p = campur(p, { headX: 0.3, headY: 0.35 * (1 - turun) - 0.15 * turun, torsoX: 0.06 }, ke); p.headX = (p.headX || 0) + 0.15 * turun;
  }
  if (ps === 'datangMeja') { // berjalan dari pintu kantin ke ujung meja, berhenti menghadap Justin
    const ex = U.ex ??= c.root.position.x, ez = U.ez ??= c.root.position.z, r1 = U.r1 ??= c.root.rotation.y;
    const J = U.J ??= jalur([{ x: -4.6, z: 2.6 }, { x: -2.4, z: 0.2 }, { x: ex, z: ez }]), q = (LT - 0.2) / Math.max(1.8, LD - 0.8);
    const sj = trap(Math.max(0, Math.min(1, q))) * J.L, ps2 = diJalur(J, sj); c.root.position.x = ps2.x; c.root.position.z = ps2.z; c.root.rotation.y = q >= 1 ? r1 : arahJalur(J, Math.max(0.01, sj), r1);
    if (q < 1) p = q > 0 ? lp(c, sj, J.L) : POSES.berdiri;
  }
  if (ps === 'sodorHpMeja') { // ponsel di tangan → diletakkan di meja → didorong ke arah Justin
    const hp = S.scene.getObjectByName('hpMejaK'), taruh = mulus(0.5, 1.2, LT), dorong = mulus(1.4, 2.3, LT);
    if (!U.ph) { U.ph = phone(); c.handOf(-1).add(U.ph); U.ph.position.set(0, -0.12, 0.1); }
    U.ph.visible = LT < 1.2; if (hp) { hp.visible = LT >= 1.2; hp.position.x = -0.35 + 0.65 * dorong; }
    p = campur(p, { shR: [-0.95, 0, 0.15 - 0.35 * dorong], elR: -0.35, torsoX: 0.12, torsoY: -0.25 * dorong, headX: 0.25 }, Math.sin(Math.PI * Math.min(1, LT / 2.6)) > 0.05 ? 1 : 0);
  }
  if (ps === 'tarikHpBalik') { // tangan meraih ponsel di meja lalu menggesernya kembali ke Eki
    const hp = S.scene.getObjectByName('hpMejaK'), raih = Math.sin(Math.PI * mulus(LD * 0.35, LD * 0.35 + 1.6, LT)), geser = mulus(LD * 0.35 + 0.5, LD * 0.35 + 1.2, LT);
    if (hp) { hp.visible = true; hp.position.x = 0.3 - 0.65 * geser; }
    p = campur(p, { shL: [-0.9, 0, -0.15 - 0.35 * geser], elL: -0.35, torsoX: 0.12, torsoY: 0.25 * geser, headX: 0.25 }, raih);
  }
  if (ps === 'tarikKursi') { // berdiri di belakang kursi → tarik kursi ke belakang → duduk
    const k = U.k ??= S.scene.getObjectByName('kursiLara'), tarik = mulus(0.05, LD * 0.45, LT), duduk = mulus(LD * 0.5, LD + 0.3, LT), bz = U.bz ??= c.root.position.z;
    if (k) k.position.z = -0.45 + 0.45 * tarik; c.root.position.z = bz - 0.75 * duduk;
    p = campur(campur(POSES.berdiri, { shR: [-0.8, 0, 0.1], elR: -0.5, shL: [-0.8, 0, -0.1], elL: -0.5, torsoX: 0.25, headX: 0.25 }, Math.sin(Math.PI * Math.min(1, LT / (LD * 0.55)))), POSES.duduk, duduk);
    c.root.position.y = -0.0 + (1 - duduk) * 0;
  }
  if (ps === 'ambilAmplop') { // tangan ke tas di samping → amplop tebal keluar → diletakkan di meja
    const amp = S.scene.getObjectByName('amplopMeja'); if (!U.am) { U.am = box(0.36, 0.06, 0.24, '#d9c49a', [0, 0, 0]); c.handOf(1).add(U.am); U.am.position.set(0, -0.18, 0.06); }
    const raih = mulus(0.2, 0.8, LT), angkat = mulus(1.0, 1.8, LT), lepas = LT > 2.2; U.am.visible = LT > 0.8 && !lepas; if (amp) amp.visible = lepas;
    p = campur(p, { shL: [0.2, 0, -0.45], elL: -0.2, torsoZ: 0.12, headY: 0.4, headX: 0.25 }, raih * (1 - angkat));
    p = campur(p, { shL: [-1.0, 0, -0.2], elL: -0.45, headX: 0.25 }, angkat * (1 - mulus(2.3, 2.8, LT)));
  }
  if (ps === 'taruhUang') { // dua lembar uang dari saku → diletakkan di meja
    const ua = S.scene.getObjectByName('uangMeja'); if (!U.ua) { U.ua = box(0.3, 0.01, 0.14, '#8e6bbf', [0, 0, 0]); c.handOf(-1).add(U.ua); U.ua.position.set(0, -0.15, 0.08); }
    const saku = Math.sin(Math.PI * mulus(0.1, 0.9, LT)), maju = mulus(0.9, 1.6, LT), lepas = LT > 1.7; U.ua.visible = LT > 0.5 && !lepas; if (ua) ua.visible = lepas;
    p = campur(p, { shR: [0.15, 0, 0.2], elR: -0.45 }, saku); p = campur(p, { shR: [-0.95, 0, 0.1], elR: -0.35, torsoX: 0.12, headX: 0.25 }, maju * (1 - mulus(2.0, 2.6, LT)));
  }
  if (ps === 'tanganSaku') { // tangan masuk saku celana lalu berhenti
    const k = mulus(0.1, 0.8, LT); p = campur(p, { shR: [0.15, 0, 0.2], elR: -0.45, gripR: 0.6, headX: 0.08 }, k);
  }
  if (ps === 'taruhCamilan') { // bungkus keripik di tangan kiri → diletakkan di meja di belakangnya → tangan kanan ke ponsel
    if (!U.cm) { U.cm = camilan(); c.handOf(1).add(U.cm); U.cm.position.set(0, -0.2, 0.06); }
    const q = mulus(0.4, 1.4, LT), lepas = LT > 1.4;
    p = campur(p, { shL: [-0.6 - 0.5 * q, 0, -0.2 - 0.5 * q], elL: -1.2 + 0.6 * q, torsoY: 0.5 * q, headY: 0.45 * q, gripL: 0.8 }, 1 - mulus(1.5, 2.1, LT));
    U.cm.visible = !lepas; const cm = S.scene.getObjectByName('camilanMeja'); if (cm) cm.visible = lepas;
  }
  if (ps === 'bangkitKasur') { // duduk di tepi kasur → bangkit tergesa (condong, kaki mendorong)
    const k = mulus(0.25, 0.95, LT); p = campur(POSES.duduk, POSES.berdiri, k); p = tambah(p, { torsoX: 0.35 * Math.sin(Math.PI * k) }, 1);
    const by = U.by ??= c.root.position.y, bx = U.bx ??= c.root.position.x; c.root.position.y = by - 0.12 * (1 - k); c.root.position.x = bx - 0.35 * k; // dari posisi awal (tidak menumpuk per frame)
  }
  if (ps === 'ambilCelengan') { // menatap ke atas lemari → raih → genggam → turunkan ke dada sambil berbalik → goyangkan
    if (!U.cg) { U.cg = celengan(); c.handOf(-1).add(U.cg); U.cg.position.set(0, -0.22, 0.08); U.cg.scale.setScalar(0.9); }
    const r0 = U.r0 ??= c.root.rotation.y, raih = mulus(0.3, 1.0, LT), turun = mulus(1.3, 2.1, LT), goyang = LT > 2.4 ? Math.sin(LT * 22) * 0.35 * mulus(2.4, 2.6, LT) : 0;
    const pegang = LT > 1.1; U.cg.visible = pegang; const cl = S.scene.getObjectByName('celenganLemari'); if (cl) cl.visible = !pegang;
    c.root.rotation.y = r0 + 2.3 * mulus(1.4, 2.3, LT);
    p = campur(p, { shR: [-2.6, 0, 0.1], elR: -0.25, headX: -0.35, gripR: 0.2 }, raih * (1 - turun));
    p = campur(p, { shR: [-0.9, 0, 0.35], elR: -1.25 + goyang, shL: [-0.7, 0, -0.3], elL: -1.2 + goyang, headX: 0.2, gripR: 0.9 }, turun);
    if (goyang) p = tambah(p, { shR: [goyang * 0.3, 0, 0] }, 1);
  }
  return p;
}
// PERINGKAT TIGA | ADA DUA (pt1): Pak Agus mengantar sertifikat ke rumah Gelly
let SR_A = { shR: [-1.25, 0, 0.12], elR: -0.25, torsoY: 0.45, headY: 0.2 }, SR_G = { shR: [-1.2, 0, 0.18], elR: -0.3, shL: [-1.2, 0, -0.18], elL: -0.3, torsoY: -0.45, headY: -0.2 };
function aksiRumah(name, c, p, t, LT, LD, S, ps) {
  const U = c.userData || (c.userData = {});
  const sf = () => U.sert || (U.sert = sertifikat(3));
  const pasang = (par, pos, rot, sc = 1.5) => { const f = sf(); f.visible = true; if (f.parent !== par) par.add(f); f.position.set(...pos); f.rotation.set(...rot); f.scale.setScalar(sc); };
  const diTangan = () => pasang(c.handOf(-1), [0, -0.1, 0.1], [Math.PI / 2, 0, Math.PI / 2], 1.3);
  if (ps === 'antarSert') { // berjalan dari pagar ke teras (langkah berbasis jarak) membawa sertifikat di tangan kanan
    const ex = U.ex ??= c.root.position.x, ez = U.ez ??= c.root.position.z, r1 = U.r1 ??= c.root.rotation.y;
    const J = U.J ??= jalur([{ x: -3.0, z: 2.6 }, { x: -1.8, z: 2.2 }, { x: ex, z: ez }]), q = (LT - 0.2) / Math.max(1.5, LD - 1.6);
    const sj = trap(Math.max(0, Math.min(1, q))) * J.L, ps2 = diJalur(J, sj); c.root.position.x = ps2.x; c.root.position.z = ps2.z; c.root.rotation.y = q >= 1 ? r1 : arahJalur(J, Math.max(0.01, sj), r1);
    if (q > 0 && q < 1) p = lp(c, sj, J.L); diTangan(); p = campur(p, { shR: [-0.35, 0, 0.1], elR: -0.9, gripR: 0.7 }, 1);
  }
  if (ps === 'serahkanSert') { // Agus: ulurkan sertifikat → Gelly memegang → lepas → tangan turun
    const ulur = mulus(0.15, 0.7, LT) * (1 - mulus(1.45, 1.95, LT)); p = campur(p, { shR: [-0.35, 0, 0.1], elR: -0.9, gripR: 0.7 }, 1 - ulur); p = campur(p, { ...SR_A, gripR: 0.7, torsoX: 0.08 }, ulur);
    if (LT < 1.2) diTangan(); else if (U.sert) U.sert.visible = false;
    if (globalThis.CEK_SR) { const v = new THREE.Vector3(); c.handOf(-1).getWorldPosition(v); console.warn('SR', name, LT.toFixed(2), v.x.toFixed(2), v.y.toFixed(2), v.z.toFixed(2)); }
  }
  if (ps === 'terimaSertG') { // Gelly: dua tangan meraih → memegang → membawa ke depan dada
    const raih = mulus(0.55, 1.0, LT) * (1 - mulus(1.35, 1.9, LT)), pegang = mulus(1.4, 1.95, LT);
    p = campur(p, { ...SR_G, gripR: 0.7, gripL: 0.7, torsoX: 0.06 }, raih); p = campur(p, SERT_POSE, pegang);
    if (LT < 1.2) { if (U.sert) U.sert.visible = false; } else if (LT < 1.6) pasang(c.handOf(-1), [0, -0.1, 0.1], [Math.PI / 2, 0, -Math.PI / 2], 1.3); else pasang(c.torso, SERT_DADA, [-0.12, 0, 0]);
    if (globalThis.CEK_SR) { const v = new THREE.Vector3(); c.handOf(-1).getWorldPosition(v); console.warn('SR', name, LT.toFixed(2), v.x.toFixed(2), v.y.toFixed(2), v.z.toFixed(2)); }
  }
  if (ps === 'bacaSert' || ps === 'pegangSert') { // sertifikat di depan dada; membaca = kepala menunduk ke kertas
    pasang(c.torso, SERT_DADA, [-0.12, 0, 0]); p = campur(p, SERT_POSE, 1);
    if (ps === 'bacaSert') p = campur(p, { headX: 0.42, headY: 0 }, mulus(0.1, 0.6, LT));
  }
  return p;
}
// TINGGAL | SATU NAMA: guru di mimbar, Aldo berjalan ke pintu aula & mendorong daun pintu, Gelly menatap Aldo pergi, Gelly menunjuk aula
let POS_ALDO = null;
function aksiAula(name, c, p, t, LT, LD, S, ps) {
  const U = c.userData || (c.userData = {});
  if (ps === 'mimbar') p = campur(p, { shR: [-0.55, 0, 0.18], elR: -0.8, shL: [-0.55, 0, -0.18], elL: -0.8, torsoX: 0.06, gripR: 0.3, gripL: 0.3 }, 1);
  if (ps === 'keAula') { // berbalik dari Gelly → berjalan (langkah berbasis jarak) ke pintu aula → berhenti → tangan kanan mendorong daun pintu
    const ex = U.ex ??= c.root.position.x, ez = U.ez ??= c.root.position.z, r0 = U.r0 ??= c.root.rotation.y;
    const J = U.J ??= jalur([{ x: ex, z: ez }, { x: ex + 0.25, z: ez - 1.7 }, { x: 0.35, z: -4.2 }]), tA = 0.55, tB = Math.max(tA + 2.2, LD - 1.0), q = (LT - tA) / (tB - tA);
    const sj = trap(Math.max(0, Math.min(1, q))) * J.L, ps2 = diJalur(J, sj); c.root.position.x = ps2.x; c.root.position.z = ps2.z;
    const ra = arahJalur(J, Math.max(sj, 0.01), Math.PI); let dr = ra - r0; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); c.root.rotation.y = q <= 0 ? r0 + dr * mulus(0.05, tA, LT) : ra;
    if (q > 0 && q < 1) p = lp(c, sj, J.L); else if (q <= 0) p = campur(p, { headY: dr * 0.4 * mulus(0, 0.3, LT) }, 1);
    const dorong = mulus(tB - 0.15, tB + 0.45, LT); p = campur(p, { shR: [-1.35, 0, -0.05], elR: -0.25, gripR: 0.1, torsoX: 0.08 }, dorong);
    const pr = S.scene.getObjectByName('pintuAulaR'); if (pr) pr.rotation.y = -1.25 * mulus(tB + 0.15, tB + 1.0, LT);
    POS_ALDO = { x: c.root.position.x, z: c.root.position.z };
  }
  if (ps === 'tetapTunggu') { // tetap berdiri menunggu; mata → kepala → bahu mengikuti Aldo yang pergi ke pintu aula
    const A = POS_ALDO || { x: -0.85, z: 0.6 }, rot = c.root.rotation.y; let ang = Math.atan2(A.x - c.root.position.x, A.z - c.root.position.z) - rot; ang = Math.atan2(Math.sin(ang), Math.cos(ang)); ang = Math.max(-1.3, Math.min(1.3, ang));
    U.ang = U.ang === undefined ? ang : U.ang + (ang - U.ang) * 0.12; const k = mulus(0.7, 1.4, LT);
    p = combine(p, { headY: (p.headY || 0) + U.ang * 0.7 * k, torsoY: (p.torsoY || 0) + U.ang * 0.25 * k });
  }
  if (ps === 'masukDepan' || ps === 'masukDepanB') { // masuk lewat pintu samping kanan → jalan (lp) ke barisan depan → berhenti → berbalik menghadap hadirin
    const ex = U.ex ??= c.root.position.x, ez = U.ez ??= c.root.position.z, r1 = U.r1 ??= c.root.rotation.y, ortu = ex > 3.3;
    const J = U.J ??= jalur(ortu ? [{ x: 7.85, z: -0.8 }, { x: 5.6, z: -1.5 }, { x: ex, z: ez }] : [{ x: 7.85, z: -1.55 }, { x: 5.4, z: -2.1 }, { x: ex, z: ez }]);
    const u = (ps === 'masukDepan' ? LT : LT + 2.35) - (ortu ? 0.55 : 0.35), q = u / 3.5; // 2.35 = panjang kalimat GURU "Peringkat tiga, Jillian." (tl1)
    const sj = trap(Math.max(0, Math.min(1, q))) * J.L, ps2 = diJalur(J, sj); c.root.position.x = ps2.x; c.root.position.z = ps2.z;
    c.root.rotation.y = q >= 1 ? r1 : arahJalur(J, Math.max(sj, 0.01), r1);
    if (q > 0 && q < 1) p = lp(c, sj, J.L); else if (q >= 1) p = campur(p, {}, 0);
  }
  if (ps === 'tunjukkanSert') { // "Bu, lihat": berbalik ke ibu di belakang-kanan, sertifikat diangkat sedikit
    const k = mulus(0.05, 0.6, LT); c.root.rotation.y += 1.7 * k; p = aksiTiga(name, c, p, t, LT, LD, S, 'sertifikat2');
    p = campur(p, { shR: [-1.05, 0, 0.3], shL: [-1.05, 0, -0.3], headY: 0.45, headX: -0.05 }, k);
  }
  if (ps === 'tatapAldo') { const k = mulus(0.3, 0.9, LT); p = combine(p, { headY: -0.75 * k, torsoY: -0.3 * k, headX: 0.12 * k }); } // ibu menoleh ke Aldo di depan-kirinya
  if (ps === 'periksaRapor') { // guru membaca rapor terbuka; di akhir kalimat mengangkat kepala (menyadari kekeliruan)
    if (!U.rpB) { const g = new THREE.Group(); for (const sd of [-1, 1]) { g.add(box(0.24, 0.02, 0.32, '#7a1f2b', [sd * 0.125, 0, 0], { rot: [0, 0, -sd * 0.12] })); g.add(box(0.22, 0.012, 0.3, '#fbf8ee', [sd * 0.12, 0.014, 0], { rot: [0, 0, -sd * 0.12] }));
        for (let i = 0; i < 5; i++) g.add(box(0.15, 0.002, 0.012, '#777', [sd * 0.12, 0.022, -0.1 + i * 0.05], { cast: false })); }
      U.rpB = g; c.torso.add(g); g.position.set(0, 0.42, 0.62); g.rotation.set(-1.0, 0, 0); }
    const sadar = mulus(LD - 1.4, LD - 0.7, LT);
    p = campur(p, { shR: [-0.95, 0, 0.22], elR: -1.15, shL: [-0.95, 0, -0.22], elL: -1.15, gripR: 0.6, gripL: 0.6, headX: 0.38 - 0.3 * sadar, torsoX: 0.08 }, 1);
  }
  if (ps === 'ambilTelepon' || ps === 'teleponAgus') { // rapor di meja; tangan ke saku → ponsel keluar → diangkat ke telinga
    if (!U.rpM) { const g = new THREE.Group(); for (const sd of [-1, 1]) { g.add(box(0.24, 0.02, 0.32, '#7a1f2b', [sd * 0.125, 0, 0])); g.add(box(0.22, 0.012, 0.3, '#fbf8ee', [sd * 0.12, 0.014, 0])); }
      g.position.set(c.root.position.x - 0.2, 0.85, c.root.position.z - 0.6); g.rotation.y = 0.15; S.scene.add(g); U.rpM = g; }
    let ph = U.ph; if (!ph) { ph = U.ph = phone(); c.handOf(-1).add(ph); ph.position.set(0, -0.12, 0.1); ph.rotation.set(0, 0, Math.PI); }
    const TEL = { shR: [-0.35, 0, 0.55], elR: -2.5, headZ: -0.1 };
    if (ps === 'teleponAgus') p = campur(p, TEL, 1);
    else { const saku = mulus(0.15, 0.55, LT) * (1 - mulus(0.95, 1.35, LT)), angkat = mulus(1.0, 1.9, LT);
      p = campur(p, { shR: [0.12, 0, 0.14], elR: -0.4, headX: 0.15 }, saku); p = campur(p, TEL, angkat); ph.visible = LT > 0.7; }
  }
  if (ps === 'tunjukAula') { // "Maju, Do": tangan kanan menunjuk ke arah pintu aula sebentar, lalu turun
    const w = mulus(0.35, 0.75, LT) * (1 - mulus(LD - 0.9, LD - 0.3, LT));
    p = campur(p, { shR: [-0.5, 0, -1.35], elR: -0.12, gripR: 0.5, torsoY: -0.45, headY: -0.2 }, w);
  }
  return p;
}
function aksiTiga(name, c, p, t, LT, LD, S, ps) {
  const U = c.userData || (c.userData = {});
  const HPM = ['hpMeja', 'taruhHp', 'raihHp', 'tepukHp', 'berdiriCepat', 'berdiriTahan'];
  if (HPM.includes(ps) || (ps === 'jabatDuduk' && name === 'aldo')) {
    let ph = U.hpM; if (!ph) { ph = phone(); U.hpM = ph; }
    const r0 = c.root.rotation.y, fx = Math.sin(r0), fz = Math.cos(r0), rx = -Math.cos(r0), rz = Math.sin(r0); // depan & kanan tokoh
    const ax = U.ax0 ??= c.root.position.x, az = U.az0 ??= c.root.position.z; // titik duduk (meja tidak ikut bergeser saat berdiri)
    const deskPos = [ax + fx * 0.42 + rx * 0.3, 0.968, az + fz * 0.42 + rz * 0.3];
    const diMeja = () => { if (ph.parent !== S.scene) S.scene.add(ph); ph.position.set(...deskPos); ph.rotation.set(-Math.PI / 2, 0, r0 + 0.25); };
    const diTangan = () => { const h = c.handOf(-1); if (ph.parent !== h) h.add(ph); ph.position.set(0, -0.12, 0.1); ph.rotation.set(0, 0, Math.PI); };
    if (ps === 'taruhHp') { // lihat ponsel -> turunkan ke meja -> lepas -> tangan kembali -> duduk lebih tegak
      const tahan = 1 - mulus(0.3, 0.9, LT), turun = Math.sin(Math.PI * mulus(0.3, 1.6, LT)), tegak = mulus(1.75, 2.45, LT);
      p = campur(p, POSES.tanganMeja, mulus(1.2, 1.7, LT));
      p = campur(p, POSES.hp, tahan);
      p = campur(p, { shR: [-0.85, 0, 0.2], elR: -0.55, torsoX: 0.16, headX: 0.32, gripR: 0.5 }, turun);
      p = tambah(p, { torsoX: -0.1, hipsY: 0.025, headX: -0.08 }, tegak);
      if (LT < 0.95) diTangan(); else diMeja();
    } else if (ps === 'raihHp') { // lihat -> raih -> genggam -> angkat ke depan dada
      const lihat = mulus(0.45, 0.75, LT), raih = mulus(0.7, 1.15, LT) * (1 - mulus(1.25, 1.75, LT)), angkat = mulus(1.25, 1.75, LT);
      p = campur(p, POSES.tanganMeja, 1 - mulus(0.7, 1.0, LT));
      p = tambah(p, { headX: 0.3 }, lihat * (1 - angkat));
      p = campur(p, { shR: [-0.85, 0, 0.2], elR: -0.55, torsoX: 0.2, headX: 0.32, gripR: 0.7 }, raih);
      p = campur(p, { ...POSES.hp, torsoX: 0.05 }, angkat);
      if (LT < 1.2) diMeja(); else diTangan();
    } else {
      diMeja();
      if (ps === 'hpMeja') p = campur(p, { ...POSES.tanganMeja, torsoX: -0.06 }, 1);
    }
    if (ps === 'berdiriCepat' || ps === 'berdiriTahan') { // bangkit tergesa, lutut membentur kolong meja, kursi terdorong ke belakang
      const t0 = ps === 'berdiriCepat' ? 0.28 : -9, naik = mulus(t0, t0 + 0.42, LT), hit = t0 + 0.16;
      const mundur = 0.3 * mulus(t0 + 0.12, t0 + 0.5, LT);
      c.root.position.x = ax - fx * mundur; c.root.position.z = az - fz * mundur;
      p = combine(p, mixPose(POSES.duduk, POSES.berdiri, naik));
      p = tambah(p, { torsoX: 0.4, headX: -0.1, shR: [-0.35, 0, 0], shL: [-0.35, 0, 0] }, Math.sin(Math.PI * naik));
      const sakit = ps === 'berdiriCepat' ? mulus(t0 + 0.3, t0 + 0.8, LT) : 1 - mulus(1.3, 1.9, LT);
      p = tambah(p, { torsoX: 0.3, headX: 0.25, legL: -0.4, kneeL: 0.55, shL: [-0.5, 0, 0.12], elL: -0.15, gripL: 0.4 }, sakit); // tangan kiri memegang lutut kiri
      const meja = S.scene.children.find(o => /^meja_/.test(o.name) && Math.abs(o.position.x - (ax + fx * 0.75)) < 1.0 && Math.abs(o.position.z - (az + fz * 0.75)) < 0.4);
      if (meja) { U.mj ??= [meja.position.x, meja.position.z]; const dt = LT - hit, k = ps === 'berdiriCepat' && dt > 0 ? Math.exp(-dt * 7) : 0;
        meja.position.y = 0.035 * k * Math.abs(Math.cos(dt * 26)); meja.rotation.z = 0.03 * k * Math.sin(dt * 26); meja.position.z = U.mj[1] + fz * 0.05 * (ps === 'berdiriTahan' ? 1 : mulus(hit, hit + 0.08, LT)); }
      const kursi = S.scene.children.find(o => /^kursi_/.test(o.name) && Math.hypot(o.position.x - ax, o.position.z - az) < 0.3);
      if (kursi) { U.ks ??= [kursi.position.x, kursi.position.z]; kursi.position.x = U.ks[0] - fx * mundur * 0.7; kursi.position.z = U.ks[1] - fz * mundur * 0.7; }
      if (ph.parent === S.scene && meja) ph.position.y = 0.968 + meja.position.y;
    }
  }
  if (ps === 'tepukTangan' || ps === 'tepukHp') { const o = 0.5 + 0.5 * Math.sin(t * Math.PI * 2 * 3.2 + c.root.position.x);
    p = combine(p, POSES.tepukTangan); p = tambah(p, { shR: [0, 0, -0.16], shL: [0, 0, 0.16] }, o); }
  if (/^salam\d?$/.test(ps)) { // salaman berjarak: lengan kanan terjulur ke tengah, dua kali goyang ringan
    const gy = Math.sin(Math.PI * 2 * 2.2 * LT) * mulus(0.5, 0.8, LT) * (1 - mulus(1.3, 1.6, LT));
    p = campur(p, { shR: [(c.root.rotation.y > 0 ? -0.92 : -1.08) + gy * 0.07, 0, c.root.rotation.y > 0 ? SALAM_ZL : SALAM_Z], elR: -0.05, gripR: 0.65, torsoX: 0.06, headY: -c.root.rotation.y * 0.85, headX: -0.04 }, mulus(0.05, 0.45, LT)); }
  const mS = /^(sertifikat|salam|terimaSert)(\d)?$/.exec(ps);
  if (mS || ps === 'beriSert') {
    const n = mS?.[2] || (ps === 'beriSert' ? 3 : ''); let sf = U.sert; if (!sf) { sf = U.sert = sertifikat(n); }
    const pasang = (par, pos, rot) => { sf.scale.setScalar(1); if (sf.parent !== par) par.add(sf); sf.position.set(...pos); sf.rotation.set(...rot); };
    const keDada = () => { pasang(c.torso, SERT_DADA, [-0.12, 0, 0]); sf.scale.setScalar(1.5); };
    if (mS?.[1] === 'sertifikat') { keDada(); p = campur(p, SERT_POSE, 1); }
    else if (mS?.[1] === 'salam') pasang(c.handOf(1), [0.0, -0.14, 0.06], [0, Math.PI / 2, 0.15]); // dipegang tangan kiri di samping badan
    else if (ps === 'beriSert') { // guru: ambil sertifikat dari atas rapor -> ulurkan ke kanan -> lepas -> tangan kembali
      const ulur = mulus(0.35, 1.0, LT) * (1 - mulus(1.45, 2.0, LT));
      p = campur(p, { shR: [SERT_G[0], 0, SERT_G[1]], elR: SERT_G[2], gripR: 0.7, torsoY: -0.15, headY: -0.35 }, ulur);
      if (LT < 1.3) pasang(c.handOf(-1), [0, -0.12, 0.08], [Math.PI / 2, 0, Math.PI / 2]); else sf.visible = false;
    } else if (mS?.[1] === 'terimaSert') { // murid: menoleh & berputar ke guru -> terima -> kembali menghadap kelas memegang sertifikat
      const putar = mulus(0.0, 0.5, LT) * (1 - mulus(1.6, 2.2, LT)), raih = mulus(0.7, 1.15, LT) * (1 - mulus(1.45, 1.9, LT)), pegang = mulus(1.55, 2.1, LT);
      c.root.rotation.y += SERT_PUTAR * putar;
      p = campur(p, { shR: [SERT_M[0], 0, SERT_M[1]], elR: SERT_M[2], gripR: 0.7, headX: 0.05 }, raih);
      p = campur(p, SERT_POSE, pegang);
      if (LT < 1.3) sf.visible = false; else if (LT < 1.9) { sf.visible = true; pasang(c.handOf(-1), [0, -0.12, 0.08], [Math.PI / 2, 0, -Math.PI / 2]); } else { sf.visible = true; keDada(); }
    }
    if (globalThis.CEK_SERT) { const v = new THREE.Vector3(), w = new THREE.Vector3(), q = new THREE.Vector3(); c.handOf(-1).getWorldPosition(v); c.handOf(1).getWorldPosition(w); sf.getWorldPosition(q); console.warn('SERT', name, ps, LT.toFixed(2), [v, w, q].map(o => [o.x, o.y, o.z].map(k => k.toFixed(2)).join(',')).join(' | ')); }
  }
  if (ps === 'potretDslr') { // fotografer: angkat kamera ke mata -> bidik -> jepret (kilat) -> turunkan sedikit
    if (!U.dslr) { const g = new THREE.Group(); g.add(box(0.15, 0.1, 0.075, '#1d1d1f', [0, 0, 0])); g.add(box(0.05, 0.035, 0.05, '#2b2b2e', [0.03, 0.065, 0]));
      const ln = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.038, 0.09, 16), new THREE.MeshBasicMaterial({ color: '#111' })); ln.rotation.x = Math.PI / 2; ln.position.set(0, 0, 0.075); g.add(ln);
      const fl = box(0.04, 0.02, 0.012, '#dfe6ee', [0.03, 0.09, 0.022]); g.add(fl); U.kilat = fl;
      const L2 = new THREE.PointLight('#ffffff', 0, 6, 1.2); L2.position.set(0, 0.1, 0.3); g.add(L2); U.kilatL = L2; U.dslr = g;
      c.handOf(-1).add(g); g.position.set(-0.12, -0.1, 0.16); g.rotation.set(0, Math.PI, 0); g.scale.setScalar(1.7); }
    const angkat = mulus(0.05, 0.6, LT), tJ = U.tJ ?? 99, k = LT > tJ && LT < tJ + 0.12 ? 1 : 0;
    p = campur(p, POSES.berdiri, 1); p = campur(p, { ...POSES.potret, headX: 0.1 }, angkat); p = tambah(p, { torsoX: -0.04 }, k);
    U.kilatL.intensity = k * 4; U.kilat.material.color.set(k ? '#ffffff' : '#dfe6ee');
    if (S.scene.userData) S.scene.userData.kilatFoto = k;
  }
  // IBU | SATU KELAS (tn2): datang membawa rapor, salaman sambil duduk, mendorong kursi
  if (/^(datangRapor|raporSatu)$/.test(ps)) {
    if (!U.rp1) { const g = new THREE.Group(); g.add(box(0.24, 0.024, 0.32, '#7a1f2b', [0, 0, 0])); g.add(box(0.1, 0.003, 0.05, '#d8b14a', [0, 0.014, -0.06])); U.rp1 = g; c.handOf(1).add(g); g.position.set(0.02, -0.08, 0.1); g.rotation.set(Math.PI / 2 - 0.25, 0, 0.1); }
    if (ps === 'datangRapor') { // dari depan kelas berjalan ke samping meja (langkah berbasis jarak), lalu berhenti menghadap meja
      const ex = U.ex ??= c.root.position.x, ez = U.ez ??= c.root.position.z, r1 = U.r1 ??= c.root.rotation.y;
      const J = jalur([{ x: ex < 0 ? -1.6 : 1.6, z: 1.9 }, { x: ex < 0 ? -1.6 : 1.6, z: ez + 0.5 }, { x: ex, z: ez }]), q = (LT - 0.1) / Math.max(1, LD - 0.5);
      if (q < 1) { const sj = trap(q) * J.L, ps2 = diJalur(J, sj); c.root.position.x = ps2.x; c.root.position.z = ps2.z; c.root.rotation.y = arahJalur(J, sj, r1); if (q > 0) p = lp(c, sj, J.L); else p = POSES.berdiri; }
    }
    p = campur(p, { shL: [-0.55, 0, 0.12], elL: -1.35, gripL: 0.8 }, 1);
  }
  if (ps === 'ulurTangan' || ps === 'jabatDuduk') { // duduk berdampingan: tangan kanan terulur ke teman sebangku
    const kiri = c.root.position.x < 0, w = ps === 'ulurTangan' ? mulus(LD - 1.2, LD - 0.5, LT) : 1, gy = ps === 'jabatDuduk' ? Math.sin(Math.PI * 2 * 2 * LT) * mulus(0.2, 0.4, LT) * (1 - mulus(1.0, 1.3, LT)) : 0;
    p = campur(p, { shR: [(kiri ? JD_A[0] : JD_G[0]) + gy * 0.07, 0, kiri ? JD_A[1] : JD_G[1]], elR: kiri ? JD_A[2] : JD_G[2], gripR: 0.6, torsoX: kiri ? 0.05 : JD_LEAN, torsoY: kiri ? 0.12 : -0.15, headY: kiri ? 0.35 : -0.35 }, w);
    if (globalThis.CEK_JD) { const v = new THREE.Vector3(); c.handOf(-1).getWorldPosition(v); console.warn('JD', name, ps, LT.toFixed(2), v.x.toFixed(2), v.y.toFixed(2), v.z.toFixed(2)); }
  }
  if (ps === 'dorongKursi' || ps === 'kursiRapi') { // kursi yang menghalangi didorong ke samping, Stefan melangkah mengikuti
    let k = U.kd; if (!k) { k = U.kd = chair(); S.scene.add(k); }
    const ex = U.ex ??= c.root.position.x, ez = U.ez ??= c.root.position.z, D = 0.95, q = ps === 'kursiRapi' ? 1 : (LT - 0.35) / Math.max(1, LD - 0.6), sj = trap(q) * D;
    c.root.position.x = ex + sj; c.root.position.z = ez; k.position.set(ex + 0.62 + sj, 0, ez); k.rotation.y = Math.PI / 2;
    if (q > 0 && q < 1) p = lp(c, sj, D, { A: 0.3 });
    p = campur(p, { shR: [-0.95, 0, 0.1], elR: -0.35, shL: [-0.95, 0, -0.1], elL: -0.35, gripR: 0.7, gripL: 0.7, torsoX: 0.22, headX: 0.15 }, ps === 'kursiRapi' ? 0 : mulus(0.0, 0.35, LT) * (1 - mulus(LD - 0.2, LD + 0.3, LT)));
  }
  if (ps === 'rapor' || ps === 'beriSert') { // guru memeluk tumpukan rapor dengan tangan kiri
    if (!U.rapor) { const g = new THREE.Group(); for (let i = 0; i < 4; i++) { g.add(box(0.24, 0.022, 0.32, ['#7a1f2b', '#6d1a25'][i % 2], [0, i * 0.024, 0])); }
      g.add(box(0.1, 0.003, 0.05, '#d8b14a', [0, 0.096, -0.06])); U.rapor = g; const h = c.handOf(1); h.add(g); g.position.set(0.02, -0.1, 0.12); g.rotation.set(Math.PI / 2 - 0.2, 0, 0.1); }
    p = tambah(p, { shL: [-0.55, 0, 0.12], elL: -1.35, gripL: 0.8 }, 1);
  }
  return p;
}

function aksiKembali(name, c, p, t, LT, LD, S, ps) {
  const bk = c.userData?.buku, B2 = bk?.userData, mode = B2?.mode || ps;
  const rak = S.scene.getObjectByName('bukuRak'); if (rak && bk && mode !== 'ambilBuku') rak.visible = false;
  if (mode === 'ambilBuku' && bk) {
    const lihat = mulus(0, 0.35, LT) * (1 - mulus(1.3, 1.9, LT)), raih = mulus(0.3, 1.1, LT) * (1 - mulus(1.3, 2.1, LT)), bawa = mulus(1.3, 2.0, LT) * (1 - mulus(2.25, 2.7, LT)), buka = mulus(2.35, 2.9, LT) * (1 - mulus(3.25, 3.8, LT));
    p = tambah(p, { headY: 0.38, headX: 0.12 }, lihat);
    p = tambah(p, { torsoX: 0.3, torsoY: 0.22, torsoZ: -0.05, shL: [-1.3, 0, 0.12], elL: 0.0, gripL: 0.7 }, raih);
    p = tambah(p, { torsoX: 0.1, shL: [-0.75, 0, -0.25], elL: -0.85, gripL: 0.7, headX: 0.28 }, bawa);
    p = tambah(p, { shR: [-0.8, 0, 0.32], elR: -0.65, headX: 0.28, torsoX: 0.06, gripR: 0.5 }, buka);
    p = tambah(p, { headX: 0.18 }, mulus(2.0, 2.4, LT));
    if (rak) rak.visible = LT < 1.2;
    const h = c.handOf(1);
    if (LT >= 1.2 && LT < 2.3) { if (bk.parent !== h) h.add(bk); bk.visible = true; bk.position.set(0.02, -0.16, 0.06); bk.rotation.set(0.1, Math.PI / 2, -1.5); B2.piv.rotation.z = -Math.PI * 0.985; B2.piv.position.y = 0.03; }
    else { if (bk.parent !== S.scene) S.scene.add(bk); bk.position.copy(B2.home); bk.rotation.set(0, B2.homeR, 0); bk.visible = LT >= 2.3; const kk = 1 - mulus(2.55, 3.2, LT); B2.piv.rotation.z = -Math.PI * 0.985 * kk; B2.piv.position.y = kk * 0.03; }
  }
  if (mode === 'balikSatu' && bk) { // satu halaman dibalik dari kanan ke kiri, tangan kanan mengangkat ujung halaman
    if (!B2.hal) { const hal = new THREE.Group(); hal.add(box(0.19, 0.004, 0.27, '#fdfdf5', [0.1, 0, 0])); for (let i = 0; i < 4; i++) hal.add(box(0.13, 0.002, 0.01, '#888', [0.1, 0.003, -0.08 + i * 0.05])); hal.position.y = 0.016; bk.add(hal); B2.hal = hal; }
    const f0 = Math.max(0.4, LD * 0.5), q = mulus(f0, f0 + 0.85, LT); B2.hal.rotation.z = Math.PI * 0.98 * q;
    p = tambah(p, { shR: [-0.75, 0, 0.3], elR: -0.8, headX: 0.25, gripR: 0.4 }, Math.sin(Math.PI * mulus(f0 - 0.4, f0 + 1.1, LT)));
  }
  if (ps === 'rapikanKamera') { const k = S.scene.getObjectByName('kameraMeja'); const raih = mulus(0.15, 0.8, LT) * (1 - mulus(1.9, 2.5, LT));
    p = tambah(p, { torsoX: 0.2, torsoY: -0.12, shR: [-1.25, 0, -0.05], elR: -0.35, gripR: 0.55, headX: 0.15, headY: -0.15 }, raih);
    p = tambah(p, { headX: -0.06 }, mulus(2.4, 2.9, LT)); // lalu menatap ke depan (ke kamera)
    if (k) k.rotation.y = 0.45 * (1 - mulus(0.9, 1.8, LT)) + 0.05 * Math.sin(LT * 9) * mulus(0.9, 1.1, LT) * (1 - mulus(1.6, 1.9, LT)); }
  if (ps === 'kursiJauh' || ps === 'geserKursi') { // Gelly menggeser kursinya mendekat ke meja Aldo
    const P0 = [0.6, -1.6], P1 = [c.root.position.x, c.root.position.z], q = ps === 'kursiJauh' ? 0 : mulus(0.15, 1.45, LT);
    const x = P0[0] + (P1[0] - P0[0]) * q, z = P0[1] + (P1[1] - P0[1]) * q; c.root.position.x = x; c.root.position.z = z;
    const kt = S.scene.getObjectByName('kursiTamu'); if (kt) { kt.position.x = x; kt.position.z = z; }
    if (ps === 'geserKursi') { const dorong = Math.sin(Math.PI * mulus(0.05, 1.55, LT)); p = tambah(p, { torsoX: 0.14, legR: 0.28, legL: 0.22, kneeR: -0.25, kneeL: -0.2, gripL: 0.6, shL: [0.25, 0, 0.1] }, dorong); }
  }
  return p;
}
function gerakLuwes(p, { d, name, t, talking, chars, faceX, sit, jalan }) {
  if (jalan) return p;
  if ((d.pose?.[name] || '') === 'tutupBuku') { const LTb = d.tl ? t - d.tl[0] : t - d.t0, kb = Math.max(0, Math.min(1, (LTb - 0.2) / 0.95)); // tangan mengangkat sampul lalu menekan buku tertutup
    p = tambah(p, { shR: [-0.3, 0, 0.12], elR: -0.35, torsoX: 0.04, headX: 0.08 }, Math.sin(Math.PI * EZ.io(kb))); p = tambah(p, { torsoX: 0.03, bahu: -0.01 }, denyut(LTb, 1.1, 0.08, 0.4)); }
  const pn = d.pose?.[name] || ''; const bebas = POSE_BEBAS.test(pn.split('>')[0]);
  const t0s = d.tl ? d.tl[0] : d.t0, lts = t - t0s;
  // postur ekspresi, masuk perlahan sejak awal kalimat
  const sk = SIKAP[d.expr?.[name]]; if (sk) { const k = EZ.out(Math.max(0, Math.min(1, lts / 0.4))); p = tambah(p, sk, k * (d.expr?.[name] === 'kaget' ? 0.4 + 0.6 * denyut(lts, 0, 0.1, 0.9) + 0.4 : 1)); }
  // gestur bicara dari ketukan kata (kepala, bahu, tangan bila bebas; pindah tumpuan saat berdiri)
  const kt = d.ketukan?.[name];
  if (kt) { const bt = []; for (const b of kt) { if (b.t > t + 1.2) break; if (b.t > t - 1.6) bt.push({ t: b.t, kuat: b.k, tangan: bebas && b.h, tanya: b.q, g: b.g }); }
    if (bt.length) p = tambah(p, gesturBicara(t, bt, { tangan: (Math.round(bt[0].t * 3) % 3 === 0 && !sit) ? 'L' : 'R' }), 1);
    if (!sit) { const mulai = (d.talk || []).find(([a, b, w]) => w === name && t >= a - 0.6 && t <= b + 0.8); if (mulai) { const kw = EZ.io(Math.max(0, Math.min(1, (t - mulai[0] + 0.5) / 0.6))) * (1 - EZ.io(Math.max(0, Math.min(1, (t - mulai[1]) / 0.8)))); const sd = (Math.round(mulai[0] * 7) % 2) ? 1 : -1; p = tambah(p, { hipsXp: 0.03 * sd, hipsZ_rot: 0.03 * sd, torsoZ: -0.025 * sd }, kw); } } }
  // SEMUA: semua tokoh mengucap bersama sambil melambai (fase berbeda per tokoh)
  const sm = (d.talk || []).find(([a, b, w]) => w === 'semua' && t >= a - 0.5 && t <= b + 2.5);
  if (sm && !sit) { const ph = (name.length * 1.7 + name.charCodeAt(0)) % 6.28, k = EZ.out(Math.max(0, Math.min(1, (t - sm[0] + 0.5) / 0.5))), osc = Math.sin(t * 7.5 + ph);
    p = tambah(p, { shR: [-1.25, 0, -0.5 + osc * 0.22], elR: -1.25 + osc * 0.1, headX: -0.04, torsoZ: osc * 0.015 }, k); }
  // pendengar: angguk pelan di ujung frasa lawan bicara
  if (!talking) { const ujung = (d.talk || []).filter(([a, b, w]) => w !== name && chars[w] && b > t - 1.2 && b < t + 0.2).map(x => x[1]); if (ujung.length) p = tambah(p, gesturDengar(t, ujung), 0.8); }
  if (/^(lipatTangan|silang)$/.test(pn)) for (const k of ['shR', 'shL', 'elR', 'elL', 'gripR', 'gripL']) p[k] = POSES.silang[k]; // lipat tangan dikunci: gestur/sikap tidak menggeser lengan
  // tawa: guncangan badan yang mereda setelah cue sfx tawa (untuk tokoh yang senang)
  if (d.sfx && /senang|tertawa/.test(d.expr?.[name] || '')) for (const c of d.sfx) if (c.nama === 'tawa' && t > c.t - 0.2 && t < c.t + 1.4) {
    p = tambah(p, { bahu: 0.025, headX: -0.06 }, denyut(t, c.t - 0.2, 0.15, 0.25));
    [0, 0.2, 0.38].forEach((o, i) => { p = tambah(p, { torsoX: 0.09, headX: 0.05, bahu: -0.015 }, denyut(t, c.t + o, 0.07, 0.14) * (1 - i * 0.3)); }); faceX.mouth = 'open_smile'; faceX.eyes = 'happy'; }
  return p;
}
export function autoEpisode(data) {
  data.shots.forEach(d => { d.amp = data.amp; d.ketukan = data.ketukan; d.sfx = data.sfx; });
  const shots = data.shots.map(autoShot);
  if (data.endcard) shots.push({ t0: data.endcard, t1: data.duration, endcard: true });
  return { shots, duration: data.duration };
}
