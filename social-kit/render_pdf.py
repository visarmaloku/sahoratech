#!/usr/bin/env python3
"""Render the 30 artboards with local headless Chrome and build PDF + ZIP."""
from pathlib import Path
from PIL import Image
import subprocess, json, zipfile, shutil, time

ROOT = Path(__file__).resolve().parent
OUT = ROOT / "output_v2"
OUT.mkdir(exist_ok=True)
CHROME = Path(r"C:\Program Files\Google\Chrome\Application\chrome.exe")
if not CHROME.exists():
    CHROME = Path(r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe")

posts = json.loads((ROOT / "posts.json").read_text(encoding="utf-8"))
SIZES = {"square": (1080, 1080), "portrait": (1080, 1350), "landscape": (1200, 627)}
PLAT = {"square": "ig", "portrait": "ig", "landscape": "li"}
page = (ROOT / "generator.html").as_uri().replace(" ", "%20")

images = []
for i, post in enumerate(posts, 1):
    n = f"{i:02d}"
    w, h = SIZES[post["fmt"]]
    dst = OUT / f"{n}-{PLAT[post['fmt']]}-{post['kind']}.png"
    cmd = [
        str(CHROME), "--headless=new", "--disable-gpu", "--hide-scrollbars",
        "--force-device-scale-factor=1", "--virtual-time-budget=7000",
        f"--window-size={w},{h}", f"--screenshot={dst}", f"{page}#post-{n}",
    ]
    subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=60)
    if not dst.exists():
        raise SystemExit(f"Chrome did not render post {n}")
    with Image.open(dst) as im:
        size = im.size
    if size != (w, h):
        with Image.open(dst) as im:
            im.convert("RGB").resize((w, h), Image.LANCZOS).save(dst, "PNG")
    images.append(dst)
    print(f"{n}  {dst.name:28s} {w}x{h}")

# PDF
pdf_path = ROOT / "SahoraTech-Social-30.pdf"
pages = []
for p in images:
    with Image.open(p) as im:
        pages.append(im.convert("RGB"))
pages[0].save(pdf_path, "PDF", resolution=144.0, save_all=True,
              append_images=pages[1:], title="SahoraTech — 30 creative social post designs")
print(f"\nPDF: {pdf_path} ({pdf_path.stat().st_size/1024/1024:.1f} MB)")

# ZIP (images only)
zip_path = ROOT / "SahoraTech-Social-30.zip"
with zipfile.ZipFile(zip_path, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as z:
    for p in images:
        z.write(p, p.name)
print(f"ZIP: {zip_path} ({zip_path.stat().st_size/1024/1024:.1f} MB)")
