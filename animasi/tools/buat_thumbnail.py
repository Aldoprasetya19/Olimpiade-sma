#!/usr/bin/env python3
"""Thumbnail vertikal 1080x1920 untuk video cerita Harita.

Pakai: python3 tools/buat_thumbnail.py config.json
Config (JSON):
{
  "latar": "still.jpg",                 # frame render (node render.cjs ep --still t dir)
  "judul": ["UTANG", "LAMA"],           # baris 1 putih, baris 2 kuning
  "kait": {"jenis": "notif", ...},      # grafis kait (opsional): notif | sertifikat | teks
  "kutipan": "\"Do, utangmu belum lunas.\"",
  "inset": {"gambar": "still2.jpg", "crop": [x0,y0,x1,y1]},   # wajah tokoh, lingkaran berbingkai kuning
  "kait_bawah": ["PESAN DARI", "DIA AKHIRNYA!"],
  "label": "BERSAMBUNG  •  UTANG SEGELAS TEH",
  "keluar": "../output/thumbnail_nama.jpg"
}
Gaya: gradasi gelap atas & bawah, font Oswald-Bold, putih + kuning #ffd23f, garis tepi gelap.
"""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter

W, H = 1080, 1920
KUNING = '#ffd23f'
F = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fonts', 'Oswald-Bold.ttf')
f = lambda s: ImageFont.truetype(F, s)


def bayang(img, c, xy, r=12, a=140):
    sh = Image.new('RGBA', c.size, (0, 0, 0, 0)); sh.paste((0, 0, 0, a), (0, 0), c)
    img.alpha_composite(sh.filter(ImageFilter.GaussianBlur(r)), (xy[0] + 12, xy[1] + 16)); img.alpha_composite(c, xy)


def kait_notif(img, k):
    """Gelembung notifikasi ponsel: pengirim (bisa '???'), isi pesan, waktu."""
    w, h = k.get('lebar', 820), 250
    c = Image.new('RGBA', (w, h), (0, 0, 0, 0)); x = ImageDraw.Draw(c)
    x.rounded_rectangle((0, 0, w - 1, h - 1), 46, fill=(250, 250, 252, 245))
    x.ellipse((34, 50, 184, 200), fill='#3a3f55'); x.text((109, 125), k.get('ikon', '?'), font=f(96), fill='#ffffff', anchor='mm')
    x.text((214, 72), k.get('pengirim', '???'), font=f(56), fill='#1d2233', anchor='lm')
    x.text((w - 40, 72), k.get('waktu', 'baru saja'), font=f(34), fill='#7a8095', anchor='rm')
    uk = 50
    while uk > 30 and x.textlength(k.get('isi', '1 pesan baru'), font=f(uk)) > w - 214 - 90: uk -= 2  # jangan menabrak titik merah
    x.text((214, 160), k.get('isi', '1 pesan baru'), font=f(uk), fill='#4a5068', anchor='lm')
    x.ellipse((w - 70, 140, w - 34, 176), fill='#ff4757')
    c = c.rotate(k.get('miring', -3), resample=Image.BICUBIC, expand=True)
    bayang(img, c, ((W - c.width) // 2, k.get('y', 1150)))


def kait_sertifikat(img, k):
    def sert(nm):
        w, h = 360, 260; c = Image.new('RGBA', (w, h), (0, 0, 0, 0)); x = ImageDraw.Draw(c)
        x.rectangle((0, 0, w - 1, h - 1), fill='#fbf4e2'); x.rectangle((8, 8, w - 9, h - 9), outline='#c9a23a', width=12)
        x.text((w // 2, 62), 'SERTIFIKAT', font=f(40), fill='#8a1c2b', anchor='mm'); x.text((w // 2, 118), nm, font=f(48), fill='#2b2b5a', anchor='mm')
        x.text((w // 2, 180), k.get('baris', ''), font=f(44), fill='#333', anchor='mm'); return c
    for i, nm in enumerate(k['nama']):
        c = sert(nm).rotate(6 if i == 0 else -6, resample=Image.BICUBIC, expand=True)
        bayang(img, c, (40 if i == 0 else W - 400, k.get('y', 1150)))


def buat(cfg, dasar='.'):
    p = lambda s: s if os.path.isabs(s) else os.path.join(dasar, s)
    img = Image.open(p(cfg['latar'])).convert('RGB').resize((W, H), Image.LANCZOS).convert('RGBA')
    ov = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
    for y in range(600): d.line([(0, y), (W, y)], fill=(10, 14, 30, int(240 * (1 - y / 600) ** 1.1)))
    for y in range(H - 760, H): d.line([(0, y), (W, y)], fill=(10, 14, 30, int(245 * (y - (H - 760)) / 760)))
    img = Image.alpha_composite(img, ov)

    def teks(xy, s, font, fill, stroke=10, anchor='mm'):
        d = ImageDraw.Draw(img); x, y = xy
        d.text((x + 6, y + 8), s, font=font, fill=(0, 0, 0, 150), anchor=anchor, stroke_width=stroke, stroke_fill=(0, 0, 0, 150))
        d.text(xy, s, font=font, fill=fill, anchor=anchor, stroke_width=stroke, stroke_fill=(15, 20, 40))

    j = cfg['judul']
    teks((W // 2, 150), j[0], f(cfg.get('ukuran_judul', [130, 170])[0]), '#ffffff')
    if len(j) > 1: teks((W // 2, 320), j[1], f(cfg.get('ukuran_judul', [130, 170])[1]), KUNING)
    k = cfg.get('kait')
    if k:
        if k['jenis'] == 'notif': kait_notif(img, k)
        elif k['jenis'] == 'sertifikat': kait_sertifikat(img, k)
        elif k['jenis'] == 'teks': teks((W // 2, k.get('y', 1300)), k['teks'], f(k.get('ukuran', 150)), k.get('warna', '#ff5a5f'))
    if cfg.get('kutipan'): teks((W // 2, cfg.get('y_kutipan', 1530)), cfg['kutipan'], f(cfg.get('ukuran_kutipan', 70)), '#ffffff', stroke=8)
    ins = cfg.get('inset')
    if ins:
        g = Image.open(p(ins['gambar'])).convert('RGB').crop(tuple(ins['crop'])).resize((330, 330), Image.LANCZOS)
        m = Image.new('L', (330, 330), 0); ImageDraw.Draw(m).ellipse((0, 0, 329, 329), fill=255)
        ring = Image.new('RGBA', (370, 370), (0, 0, 0, 0)); ImageDraw.Draw(ring).ellipse((0, 0, 369, 369), fill=KUNING)
        img.alpha_composite(ring, (40, 1560)); img.paste(g, (60, 1580), m)
    kb = cfg.get('kait_bawah', [])
    if kb: teks((440, 1665), kb[0], f(84), '#ffffff', anchor='lm', stroke=8)
    if len(kb) > 1:
        uk = 96
        while uk > 50 and ImageDraw.Draw(img).textlength(kb[1], font=f(uk)) > W - 470: uk -= 4  # muat di samping inset
        teks((440, 1765), kb[1], f(uk), KUNING, anchor='lm', stroke=9)
    if cfg.get('label'): teks((442, 1858), cfg['label'], f(38), '#c9d6ff', anchor='lm', stroke=6)
    out = p(cfg['keluar']); img.convert('RGB').save(out, quality=92); return out


if __name__ == '__main__':
    cp = sys.argv[1]; print(buat(json.load(open(cp)), os.path.dirname(os.path.abspath(cp))))
