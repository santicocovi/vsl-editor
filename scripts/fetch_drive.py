"""fetch_drive.py LINK DEST_DIR -> downloads a Google Drive file or folder shared as 'anyone with the link' (large files OK, resumable).
Uses gdown (installed by install.sh). Private links fail: ask the owner to share it, or download it by hand."""
import sys, os, re, gdown
link, dest = sys.argv[1], sys.argv[2]
os.makedirs(dest, exist_ok=True)
m = re.search(r"/(?:file/d|folders)/([\w-]+)", link) or re.search(r"[?&]id=([\w-]+)", link)
if not m: sys.exit("No reconozco el link de Drive.")
fid = m.group(1)
try:
    if "/folders/" in link:
        out = gdown.download_folder(id=fid, output=dest, quiet=False, use_cookies=False, resume=True, retries=3)
    else:
        out = gdown.download(id=fid, output=dest.rstrip("/") + "/", quiet=False, use_cookies=False, resume=True, retries=3)
except Exception as e:
    sys.exit(f"No se pudo descargar ({type(e).__name__}): el link tiene que estar compartido como 'cualquiera con el link'.")
if not out: sys.exit("No se pudo descargar: el link tiene que estar compartido como 'cualquiera con el link'.")
print("OK ->", out)
