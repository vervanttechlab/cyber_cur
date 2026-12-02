"""Prepare shared image assets for the Day 1/2 decks from resources on drive D:."""
import os, zipfile, io
from PIL import Image, ImageDraw, ImageFilter

A = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'assets')
os.makedirs(A, exist_ok=True)

def from_pptx(pptx, member):
    return Image.open(io.BytesIO(zipfile.ZipFile(pptx).read(member))).convert('RGB')

# Photos reused from the trainer's earlier decks on D:
from_pptx('D:/CTML-DAY-1.pptx', 'ppt/media/image56.png').save(f'{A}/photo_soc_room.png')
from_pptx('D:/Cybersecurity-in-the-Philippines-A-Proactive-Approach.pptx', 'ppt/media/image2.png').save(f'{A}/photo_city_locks.png')
from_pptx('D:/Cybersecurity-in-the-Philippines-A-Proactive-Approach.pptx', 'ppt/media/image10.png').save(f'{A}/photo_analysts.png')
from_pptx('D:/Cybersecurity-in-the-Philippines-A-Proactive-Approach.pptx', 'ppt/media/image4.png').save(f'{A}/photo_phished_user.png')

# Logos from D:
for src, dst in [('D:/TESDA_Logo_official-removebg-preview.png', 'logo_tesda.png'),
                 ('D:/Bagong_Pilipinas_logo.png', 'logo_bagong_pilipinas.png'),
                 ('D:/vervant-logo.png', 'logo_vervant.png')]:
    im = Image.open(src).convert('RGBA')
    if dst == 'logo_vervant.png':  # crop white margin
        bbox = Image.eval(im.convert('L'), lambda p: 255 - p).point(lambda p: 255 if p > 20 else 0).getbbox()
        im = im.crop(bbox)
    im.save(f'{A}/{dst}')

# Dark "SOC console" background: navy gradient + faint dot grid + soft glow
W, H = 2667, 1500
def dark_bg(path, glow_xy):
    top, bot = (31, 56, 100), (12, 24, 48)
    bg = Image.new('RGB', (W, H))
    px = bg.load()
    for y in range(H):
        for x in range(0, W, 1):
            t = min(1, max(0, (x / W) * 0.35 + (y / H) * 0.65))
            px[x, y] = tuple(int(top[i] + (bot[i] - top[i]) * t) for i in range(3))
    glow = Image.new('L', (W, H), 0)
    gx, gy = glow_xy
    ImageDraw.Draw(glow).ellipse((gx - 900, gy - 700, gx + 900, gy + 700), fill=70)
    glow = glow.filter(ImageFilter.GaussianBlur(260))
    bg = Image.composite(Image.new('RGB', (W, H), (46, 117, 182)), bg, glow)
    d = ImageDraw.Draw(bg, 'RGBA')
    for y in range(30, H, 56):
        for x in range(30, W, 56):
            d.ellipse((x - 2, y - 2, x + 2, y + 2), fill=(255, 255, 255, 22))
    bg.save(path)

dark_bg(f'{A}/bg_dark.png', (W - 300, 200))
dark_bg(f'{A}/bg_dark_close.png', (300, H - 200))
print(sorted(os.listdir(A)))
