#!/usr/bin/env python3
"""Music video "Satu Nama di Daftar Penonton" (episode mv + mvk untuk layar terbelah), landscape 1280x720.
Pemakaian (dari folder animasi/produksi): python3 mv_satu_nama/buat_mv.py [--render]"""
import os, sys, subprocess
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
LAGU = 'mv_satu_nama/lagu.mp3'; DUR = 186.0; SPLIT = (102.6, 115.3)
LIRIK = [(12.9, 16.1, "Hujan mengetuk jendela"), (16.2, 19.2, "Kamar redup, malam terjaga"), (19.3, 22.3, "Kukirim senja yang hampir padam"), (22.4, 25.8, "Dengan lagu yang menyimpan pesan"),
 (25.9, 29.8, "Satu per satu mereka datang"), (29.9, 33.5, "Meninggalkan tanda, bertanya kabar"), (33.6, 36.2, "Namun mataku terus mencari"), (36.3, 39.2, "Nama yang tak pernah menghampiri"),
 (39.3, 42.7, "Kusegarkan layar berkali-kali"), (42.8, 45.8, "Seolah kau mungkin muncul nanti"), (45.9, 49.1, "Padahal sejak awal cerita ini"), (49.2, 51.1, "Hanya untuk kau sadari"),
 (51.2, 54.7, "Seratus nama di daftar penonton"), (54.8, 57.5, "Tetap terasa sepi tanpa namamu"), (57.6, 61.0, "Ramai layar, tapi kosong di hati"), (61.1, 64.0, "Sebab yang kutunggu tak pernah hadir di sini"),
 (64.1, 67.0, "Kupilih lagu, kurangkai kata"), (67.1, 69.9, "Berharap kau mengerti semuanya"), (70.0, 72.4, "Namun bagimu mungkin hanya senja"), (72.5, 77.2, "Sedang bagiku, itu cara menyapamu tanpa suara"),
 (77.3, 80.2, "Tadi kita bertukar senyum"), (80.3, 83.0, "Sebentar saja di ujung koridor"), (83.1, 86.7, "Tapi cukup membuatku percaya"), (86.8, 89.8, "Mungkin ada arti di baliknya"),
 (89.9, 93.0, "Teman-temanku datang bertanya"), (93.1, 96.4, "Mengapa malam ini aku berbeda"), (96.5, 99.1, "Bagaimana bisa kujelaskan"), (99.2, 102.5, "Yang hilang justru tak pernah kugenggam?"),
 (102.6, 105.9, "Seratus nama di daftar penonton"), (106.0, 108.8, "Tetap terasa sepi tanpa namamu"), (108.9, 112.0, "Ramai layar, tapi kosong di hati"), (112.1, 115.2, "Sebab yang kutunggu tak pernah hadir di sini"),
 (115.3, 118.1, "Kupilih lagu, kurangkai kata"), (118.2, 121.2, "Berharap kau mengerti semuanya"), (121.3, 123.5, "Namun bagimu mungkin hanya senja"), (123.6, 127.8, "Sedang bagiku, itu cara menyapamu tanpa suara"),
 (127.9, 129.9, "Mungkin kau tak pernah tahu"), (130.0, 132.0, "Semua itu kutujukan padamu"), (132.1, 134.5, "Mungkin aku yang terlalu berharap"), (134.6, 136.3, "Pada senyum singkat yang tak menetap"),
 (136.4, 138.1, "Kini kukunci layar perlahan"), (138.2, 139.6, "Membiarkan malam menelan pesan"), (139.7, 141.1, "Tak semua yang kita tunggu"), (141.2, 144.3, "Harus datang untuk membuat kita sembuh"),
 (144.4, 147.1, "Seratus nama di daftar penonton"), (147.2, 150.3, "Kini tak lagi kucari namamu"), (150.4, 152.8, "Bukan karena rasa ini menghilang"), (152.9, 156.4, "Aku hanya lelah menunggu seorang diri terlalu panjang"),
 (156.5, 157.9, "Biarlah lagu dan senja berlalu"), (158.0, 159.6, "Tak perlu lagi sampai kepadamu"), (159.7, 163.0, "Sebab akhirnya aku mengerti"), (163.1, 166.2, "Ketenangan bukan saat kau melihatku"),
 (166.3, 168.0, "Tapi saat aku berhenti menunggumu"), (168.0, 170.0, "Hujan telah reda di luar jendela"), (170.1, 172.7, "Layar pun gelap tanpa cerita"), (172.8, 176.2, "Dari seratus nama yang pernah datang"),
 (176.3, 180.0, "Hanya satu yang harus kulepaskan.")]
def ts(t): return f"{int(t // 3600)}:{int(t % 3600 // 60):02d}:{t % 60:05.2f}"
open('mv.ass', 'w').write("""[Script Info]
ScriptType: v4.00+
PlayResX: 1280
PlayResY: 720
WrapStyle: 0

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Lirik,Oswald,32,&H00FFFFFF,&H0030C2F2,&H00000000,&H64000000,-1,0,0,0,100,100,1,0,1,2,0,2,40,40,26,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
""" + ''.join(f"Dialogue: 0,{ts(a)},{ts(b)},Lirik,,0,0,0,,{{\\fad(200,200)}}{l}\n" for a, b, l in LIRIK))
P = [('a', 0, 47), ('b', 47, 94), ('c', 94, 140), ('d', 140, DUR)]
if '--render' in sys.argv:
    env = {**os.environ, 'LAND': '1'}
    job = [('mv', f'tmp/mv_{p}.mp4', a, b) for p, a, b in P] + [('mvk', 'tmp/mvk.mp4', SPLIT[0], SPLIT[1])]
    ps = [subprocess.Popen(['node', '../engine/render.cjs', ep, o, '30', str(a), str(b)], env=env) for ep, o, a, b in job if not os.path.exists(o)]
    for p in ps: p.wait()
open('tmp/mv_list.txt', 'w').write(''.join(f"file 'mv_{p}.mp4'\n" for p, _, _ in P))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', 'tmp/mv_list.txt', '-c', 'copy', 'tmp/mv_video.mp4'], check=True)
a, b = SPLIT; en = f"between(t,{a},{b - 0.001})"
vf = (f"[0:v]split[m][m2];[m2]crop=640:720:320:0[l];[1:v]crop=640:720:320:0,setpts=PTS-STARTPTS+{a}/TB[r];"
      f"[m][l]overlay=0:0:enable='{en}'[x];[x][r]overlay=640:0:enable='{en}':eof_action=pass[y];"
      f"[y]drawbox=x=638:y=88:w=4:h=544:color=black@0.9:t=fill:enable='{en}',ass=mv.ass:fontsdir=../tools/fonts[v]")
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'tmp/mv_video.mp4', '-i', 'tmp/mvk.mp4', '-i', LAGU, '-filter_complex',
    vf + f';[2:a]aresample=48000,apad,atrim=0:{DUR},afade=t=out:st={DUR - 4}:d=3.8,loudnorm=I=-14:TP=-1.5:LRA=11[a]',
    '-map', '[v]', '-map', '[a]', '-t', str(DUR), '-c:v', 'libx264', '-preset', 'slow', '-crf', '23', '-maxrate', '5M', '-bufsize', '10M', '-pix_fmt', 'yuv420p',
    '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '../output/MV Satu Nama di Daftar Penonton.mp4'], check=True)
print('Selesai: output/MV Satu Nama di Daftar Penonton.mp4')
