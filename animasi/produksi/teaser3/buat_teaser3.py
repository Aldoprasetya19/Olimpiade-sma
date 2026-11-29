#!/usr/bin/env python3
"""Teaser "SATU TANGKAPAN LAYAR" (episode tz3 + tz3k untuk layar terbelah), lagu "Di Kamar Sendiri" (indie folk)
disunting jadi 90 dtk: intro+verse 1 sebagian, chorus 1, bridge, outro. Landscape 1280x720.
Pemakaian (dari folder animasi/produksi): python3 teaser3/buat_teaser3.py [--render]"""
import os, sys, subprocess, numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'tools'))
import sfx
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
LAGU = 'teaser3/lagu_ponsel_di_atas_buku.mp3'; DUR = 90.0
# potongan lagu (detik lagu asli) -> disambung berurutan
POTONG = [(0.0, 25.3), (31.8, 38.8), (50.7, 74.9), (138.2, 152.8), (165.5, 181.55)]
SPLIT = (22.2, 32.3)  # layar terbelah: kiri tz3 (Nikita), kanan tz3k (Kharan)
LIRIK = [(12.3, 15.5, "Kupasang ponsel di atas buku"), (15.6, 18.6, "Kucari nada, kuulang dulu"), (18.7, 22.1, "Seekor kucing tertidur dekat kaki"),
 (22.2, 25.3, "Malam itu aku senang bernyanyi"), (25.6, 28.7, "Lalu kuunggah sebelum tidur"), (28.8, 32.2, "Paginya ingin kuhapus suaraku"),
 (32.7, 36.2, "Aku bernyanyi di kamar sendiri"), (36.3, 38.9, "Kenapa malu sampai ke sini?"), (39.0, 42.8, "Kututup pintu, kumatikan layar"),
 (42.9, 46.0, "Tawa kalian masih terdengar"), (46.1, 48.7, "Kau bilang hanya bercanda"), (48.8, 50.7, "Aku menghapus semua lagunya"),
 (50.8, 52.1, "Sekarang saat ingin bersuara"), (52.2, 55.8, "Aku teringat kalian tertawa"),
 (56.8, 58.7, "Tak langsung hilang rasa maluku"), (58.8, 60.3, "Kutaruh ponsel, kuambil gitarku"), (60.4, 62.1, "Baru satu bait, berhenti dulu"),
 (62.2, 63.5, "Besok malam kucoba lagi"), (63.6, 65.2, "Kucingku bangun, mendekat perlahan"), (65.3, 67.5, "Lagu yang putus akhirnya kuselesaikan"),
 (67.6, 69.7, "Aku bernyanyi di kamar sendiri"), (69.8, 71.1, "Masih gemetar, tetap kumulai"),
 (71.5, 74.6, "Kucingku tidur dekat kaki"), (74.7, 77.6, "Petikan terakhir pelan berhenti"), (77.7, 81.2, "Kubuka pesan, kutulis untukmu"), (81.3, 84.2, "\u201cTadi lagunya sampai habis, kan?\u201d"), (84.4, 88.6, "Tapi malam ini aku bersuara")]
# lirik resmi "Di Kamar Sendiri"
SFX = [('jepret', 27.95, 0.5), ('ding', 30.3, 0.25), ('ding', 30.8, 0.25), ('ding', 31.2, 0.25), ('ding', 31.6, 0.25), ('ding', 31.9, 0.25),
       ('getar', 32.4, 0.3), ('getar', 37.7, 0.3), ('ding', 73.0, 0.25), ('ding', 79.0, 0.25)]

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
""" + ''.join(f"Dialogue: 0,{ts(a)},{ts(b)},Lirik,,0,0,0,,{{\\fad(250,250)}}{l}\n" for a, b, l in LIRIK)
open('tz3.ass', 'w').write(ass)

SR = sfx.SR
song = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', LAGU, '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout, np.int16).astype(np.float32) / 32768
parts = []
for a, b in POTONG:
    x = song[int(a * SR):int(b * SR)].copy(); f = int(0.25 * SR); r = np.linspace(0, 1, f)
    if a > 0: x[:f] *= r
    x[-f:] *= r[::-1]; parts.append(x)
lagu = np.concatenate(parts); n = int(DUR * SR); out = np.zeros(n, np.float32); out[:min(n, len(lagu))] = lagu[:n]
print('panjang lagu suntingan:', round(len(lagu) / SR, 2))
pk = np.max(np.abs(song)) or 1
for nm, t, g in SFX:
    x = sfx.buat(nm); x = x / (np.max(np.abs(x)) or 1) * pk * g; i = int(t * SR); out[i:i + len(x)] += x[:max(0, n - i)]
out = out / max(1.0, np.max(np.abs(out)) / 0.98)
os.makedirs('tmp', exist_ok=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', 'tmp/tz3_audio.wav'], input=(out * 32767).astype(np.int16).tobytes(), check=True)

if '--render' in sys.argv:
    env = {**os.environ, 'LAND': '1'}
    job = [('tz3', 'tmp/tz3_a.mp4', 0, 30), ('tz3', 'tmp/tz3_b.mp4', 30, 60), ('tz3', 'tmp/tz3_c.mp4', 60, DUR), ('tz3k', 'tmp/tz3k.mp4', SPLIT[0], SPLIT[1])]
    ps = [subprocess.Popen(['node', '../engine/render.cjs', ep, o, '30', str(a), str(b)], env=env) for ep, o, a, b in job]
    for p in ps: p.wait()
open('tmp/tz3_list.txt', 'w').write(''.join(f"file 'tz3_{p}.mp4'\n" for p in 'abc'))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', 'tmp/tz3_list.txt', '-c', 'copy', 'tmp/tz3_video.mp4'], check=True)
a, b = SPLIT; en = f"between(t,{a},{b - 0.001})"
vf = (f"[0:v]split[m][m2];[m2]crop=640:720:320:0[l];[1:v]crop=640:720:320:0,setpts=PTS-STARTPTS+{a}/TB[r];"
      f"[m][l]overlay=0:0:enable='{en}'[x];[x][r]overlay=640:0:enable='{en}':eof_action=pass[y];"
      f"[y]drawbox=x=638:y=88:w=4:h=544:color=black@0.9:t=fill:enable='{en}',ass=tz3.ass:fontsdir=../tools/fonts[v]")
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'tmp/tz3_video.mp4', '-i', 'tmp/tz3k.mp4', '-i', 'tmp/tz3_audio.wav', '-filter_complex',
    vf + f';[2:a]aresample=48000,afade=t=out:st={DUR - 2.5}:d=2.4,loudnorm=I=-14:TP=-1.5:LRA=11[a]',
    '-map', '[v]', '-map', '[a]', '-t', str(DUR), '-c:v', 'libx264', '-preset', 'slow', '-crf', '23', '-maxrate', '5M', '-bufsize', '10M', '-pix_fmt', 'yuv420p',
    '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '../output/Teaser Satu Tangkapan Layar - Di Kamar Sendiri.mp4'], check=True)
print('Selesai: output/Teaser Satu Tangkapan Layar - Di Kamar Sendiri.mp4')
