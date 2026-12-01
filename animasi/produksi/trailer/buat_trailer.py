#!/usr/bin/env python3
"""Full trailer "SATU TANGKAPAN LAYAR" (episode tz4, lagu "Ponsel di Atas Buku" utuh) — landscape 1280x720.
Pemakaian (dari folder animasi/produksi): python3 trailer/buat_trailer.py [--render]"""
import os, sys, subprocess, numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'tools'))
import sfx
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
LAGU = 'teaser3/lagu_ponsel_di_atas_buku.mp3'; DUR = 186.0
LIRIK = [(12.3, 15.5, "Kupasang ponsel di atas buku"), (15.6, 18.6, "Kucari nada, kuulang dulu"), (18.7, 22.1, "Seekor kucing tertidur dekat kaki"), (22.2, 25.5, "Malam itu aku senang bernyanyi"),
 (25.6, 28.2, "Tak kupikir harus sempurna"), (28.3, 32.0, "Ada yang sumbang, kubiarkan saja"), (32.1, 35.2, "Lalu kuunggah sebelum tidur"), (35.3, 38.9, "Paginya ingin kuhapus suaraku"),
 (39.0, 42.6, "Namaku ramai di layar kalian"), (42.7, 45.5, "Aku tak sanggup membacanya"), (45.6, 47.4, "Seragam masih di gantungan"), (47.5, 50.9, "“Ma, boleh di rumah saja?”"),
 (51.1, 54.6, "Aku bernyanyi di kamar sendiri"), (54.7, 57.3, "Kenapa malu sampai ke sini?"), (57.4, 61.2, "Kututup pintu, kumatikan layar"), (61.3, 64.4, "Tawa kalian masih terdengar"),
 (64.5, 67.1, "Kau bilang hanya bercanda"), (67.2, 69.1, "Aku menghapus semua lagunya"), (69.2, 70.5, "Sekarang saat ingin bersuara"), (70.6, 74.5, "Aku teringat kalian tertawa"),
 (75.6, 78.9, "Dua hari tak kubuka jendela"), (79.0, 82.3, "Pesan temanku kubaca saja"), (82.4, 85.0, "Ukulele masih dekat kasur"), (85.1, 88.7, "Kupindahkan agar bisa tidur"),
 (88.8, 91.6, "Datang ke kelas mengambil buku"), (91.7, 94.8, "Kuharap tak bertemu siapa pun"), (94.9, 98.0, "Tapi kau duduk di tangga itu"), (98.1, 101.6, "Bertanya apa boleh menunggu"),
 (101.7, 104.6, "Kau bilang menyesal, aku percaya"), (104.7, 108.1, "Tapi aku masih menunduk"), (108.2, 110.6, "Belum tahu harus jawab apa"), (110.7, 114.5, "Selain, “Aku mau pindah dulu.”"),
 (115.1, 118.8, "Aku bernyanyi di kamar sendiri"), (118.9, 121.6, "Kenapa malu sampai ke sini?"), (121.7, 125.2, "Kututup pintu, kumatikan layar"), (125.3, 128.2, "Tawa kalian masih terdengar"),
 (128.3, 131.1, "Kau bilang hanya bercanda"), (131.2, 133.2, "Aku menghapus semua lagunya"), (133.3, 134.5, "Sekarang saat ingin bersuara"), (134.6, 138.0, "Aku teringat kalian tertawa"),
 (138.5, 140.4, "Tak langsung hilang rasa maluku"), (140.5, 142.0, "Kutaruh ponsel, kuambil gitarku"), (142.1, 143.8, "Baru satu bait, berhenti dulu"), (143.9, 145.2, "Besok malam kucoba lagi"),
 (145.3, 146.9, "Kucingku bangun, mendekat perlahan"), (147.0, 149.2, "Lagu yang putus akhirnya kuselesaikan"),
 (149.3, 151.4, "Aku bernyanyi di kamar sendiri"), (151.5, 152.6, "Masih gemetar, tetap kumulai"), (152.7, 154.9, "Kupasang ponsel di atas buku"), (155.0, 156.0, "Kali ini tak kuhapus dulu"),
 (156.1, 157.9, "Ada komentarmu di bawah sana"), (158.0, 161.2, "Lama kupandang sebelum kubaca"), (161.3, 163.4, "Belum tahu bisa seperti semula"), (163.5, 165.8, "Tapi malam ini aku bersuara"),
 (165.9, 169.0, "Kucingku tidur dekat kaki"), (169.1, 172.0, "Petikan terakhir pelan berhenti"), (172.1, 175.6, "Kubuka pesan, kutulis untukmu"), (175.7, 179.3, "“Tadi lagunya sampai habis, kan?”")]
SFX = [('jepret', 39.05, 0.5)] + [('ding', 41.5 + i * 0.4, 0.22) for i in range(5)] + [('getar', 43.7, 0.3), ('getar', 44.6, 0.3), ('dengung', 61.35, 0.35), ('ding', 124.3, 0.2), ('ding', 130.0, 0.22), ('ding', 160.9, 0.2)]

def ts(t): return f"{int(t // 3600)}:{int(t % 3600 // 60):02d}:{t % 60:05.2f}"
ass = """[Script Info]
ScriptType: v4.00+
PlayResX: 1280
PlayResY: 720
WrapStyle: 0

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Lirik,Oswald,32,&H00FFFFFF,&H0030C2F2,&H00000000,&H64000000,-1,0,0,0,100,100,1,0,1,2,0,2,40,40,26,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
""" + ''.join(f"Dialogue: 0,{ts(a)},{ts(b)},Lirik,,0,0,0,,{{\\fad(200,200)}}{l}\n" for a, b, l in LIRIK)
open('tz4.ass', 'w').write(ass)
SR = sfx.SR
song = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', LAGU, '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout, np.int16).astype(np.float32) / 32768
n = int(DUR * SR); out = np.zeros(n, np.float32); out[:min(n, len(song))] = song[:n]
pk = np.max(np.abs(song)) or 1
for nm, t, g in SFX:
    x = sfx.buat(nm); x = x / (np.max(np.abs(x)) or 1) * pk * g; i = int(t * SR); out[i:i + len(x)] += x[:max(0, n - i)]
out = out / max(1.0, np.max(np.abs(out)) / 0.98)
os.makedirs('tmp', exist_ok=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', 'tmp/tz4_audio.wav'], input=(out * 32767).astype(np.int16).tobytes(), check=True)
P = [('a', 0, 47), ('b', 47, 94), ('c', 94, 140), ('d', 140, DUR)]
if '--render' in sys.argv:
    env = {**os.environ, 'LAND': '1'}
    ps = [subprocess.Popen(['node', '../engine/render.cjs', 'tz4', f'tmp/tz4_{p}.mp4', '30', str(a), str(b)], env=env) for p, a, b in P if not os.path.exists(f'tmp/tz4_{p}.mp4')]
    for p in ps: p.wait()
open('tmp/tz4_list.txt', 'w').write(''.join(f"file 'tz4_{p}.mp4'\n" for p, _, _ in P))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', 'tmp/tz4_list.txt', '-c', 'copy', 'tmp/tz4_video.mp4'], check=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'tmp/tz4_video.mp4', '-i', 'tmp/tz4_audio.wav', '-filter_complex',
    f'[1:a]aresample=48000,afade=t=out:st={DUR - 4}:d=3.8,loudnorm=I=-14:TP=-1.5:LRA=11[a];[0:v]ass=tz4.ass:fontsdir=../tools/fonts[v]',
    '-map', '[v]', '-map', '[a]', '-t', str(DUR), '-c:v', 'libx264', '-preset', 'slow', '-crf', '23', '-maxrate', '5M', '-bufsize', '10M', '-pix_fmt', 'yuv420p',
    '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '../output/Full Trailer Satu Tangkapan Layar - Ponsel di Atas Buku.mp4'], check=True)
print('Selesai: output/Full Trailer Satu Tangkapan Layar - Ponsel di Atas Buku.mp4')
