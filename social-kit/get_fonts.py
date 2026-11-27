#!/usr/bin/env python3
"""Download local font files so the artboards render identically offline."""
from pathlib import Path
import re, urllib.request

ROOT = Path(__file__).resolve().parent
FONTS = ROOT / "fonts"
FONTS.mkdir(exist_ok=True)

UA = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"}
URL = ("https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700;800"
       "&family=Inter:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500&display=swap")
css = urllib.request.urlopen(urllib.request.Request(URL, headers=UA), timeout=30).read().decode()

# Keep latin + latin-ext subsets only
parts = re.split(r"/\*\s*(.*?)\s*\*/", css)
out, seen = [], {}
for i in range(1, len(parts), 2):
    subset = parts[i]
    block = parts[i + 1] if i + 1 < len(parts) else ""
    if subset not in ("latin", "latin-ext"):
        continue
    fam = re.search(r"font-family:\s*'([^']+)'", block).group(1)
    wt = re.search(r"font-weight:\s*(\d+)", block).group(1)
    url = re.search(r"url\((https://[^)]+\.woff2)\)", block).group(1)
    key = f"{fam.replace(' ', '')}-{wt}-{subset}"
    dest = FONTS / f"{key}.woff2"
    if dest not in seen:
        urllib.request.urlretrieve(url, dest)
        seen[dest] = True
    out.append(block.replace(url, f"fonts/{dest.name}"))

(ROOT / "fonts.css").write_text("\n".join(out), encoding="utf-8")
print(f"Saved {len(seen)} font files + fonts.css")
