#!/bin/zsh
# install.sh -> one-time machine setup for vsl-editor (macOS). Safe to re-run.
#   ffmpeg + node (Homebrew), Python venv at ~/.cache/vsl-tools/.venv, Remotion browser outside ~/Downloads.
set -e
V=~/.cache/vsl-tools; K="${0:A:h:h}"
command -v brew >/dev/null || { echo "Install Homebrew first: https://brew.sh"; exit 1; }
command -v ffmpeg >/dev/null || brew install ffmpeg
command -v node >/dev/null || brew install node
command -v python3 >/dev/null || brew install python
mkdir -p $V
[[ -x $V/.venv/bin/python ]] || python3 -m venv $V/.venv
P=$V/.venv/bin/python
$P -m pip --version >/dev/null 2>&1 || $P -m ensurepip -q
$P -m pip install -q --upgrade pip
$P -m pip install -q numpy scipy soundfile opencv-python-headless faster-whisper gdown
[[ "$(uname -m)" == "arm64" ]] && $P -m pip install -q mlx-whisper
# Remotion's headless browser, kept outside ~/Downloads (it fails to launch from there)
if [[ ! -x $V/browser/chrome-headless-shell ]]; then
  T=$(mktemp -d); rsync -a --exclude node_modules "$K/template/remotion/" "$T/"; (cd "$T" && npm install --silent && npx remotion browser ensure >/dev/null)
  B=$(find "$T/node_modules/.remotion" -type f -name chrome-headless-shell -perm -u+x | head -1)
  [[ -n "$B" ]] && { mkdir -p $V/browser; rsync -a "$(dirname "$B")/" $V/browser/; }
  rm -rf "$T"
fi
echo "vsl-editor ready. Python: $V/.venv/bin/python"
