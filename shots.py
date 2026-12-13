#!/usr/bin/env python3
"""Ambil 4 screenshot deterministik: Chromium headless + konversi JPEG <=256KiB."""
import os
import subprocess
import sys
import time

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
CHROME = os.path.expanduser("~/.cache/ms-playwright/chromium-1148/chrome-linux/chrome")
SHOTS = [("cover", "1-cover.jpg"), ("bite", "2-bite.jpg"),
         ("catch", "3-catch.jpg"), ("night", "4-night.jpg")]

PORT = "8977"
server = subprocess.Popen(
    ["node", os.path.join(HERE, "serve.ts")],
    env={**os.environ, "PORT": PORT},
    stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
)
try:
    time.sleep(1.0)
    import urllib.request
    html = urllib.request.urlopen(f"http://127.0.0.1:{PORT}/", timeout=5).read().decode()
    assert "Lentera Danau" in html, "server di port ini bukan game kita!"
    os.makedirs(os.path.join(HERE, "screenshots"), exist_ok=True)
    for name, fname in SHOTS:
        png = f"/tmp/shot-{name}.png"
        subprocess.run(
            [CHROME, "--headless=new", "--no-sandbox", "--disable-gpu",
             "--hide-scrollbars", "--window-size=1280,760",
             "--virtual-time-budget=2500", f"--screenshot={png}",
             f"http://127.0.0.1:{PORT}/?shot={name}&seed=1"],
            check=True, capture_output=True, timeout=60,
        )
        img = Image.open(png).convert("RGB").crop((0, 0, 1280, 720))
        assert img.size == (1280, 720), img.size
        out = os.path.join(HERE, "screenshots", fname)
        quality = 88
        while True:
            img.save(out, "JPEG", quality=quality, optimize=True)
            size = os.path.getsize(out)
            if size <= 250 * 1024 or quality <= 40:
                break
            quality -= 8
        print(fname, "q%d" % quality, size, "bytes")
finally:
    server.terminate()
