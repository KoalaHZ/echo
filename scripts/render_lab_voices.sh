#!/usr/bin/env bash
# Render missing voices without changing the production voice cache.
set -euo pipefail
sentences=$1
cache=$2
if [ "$(python3 scripts/render_voices.py --missing "$sentences" "$cache")" != 0 ]; then
  python3 -m pip install -q sherpa-onnx==1.13.8 soundfile==0.14.0
  tmp=$(mktemp -d)
  trap 'rm -rf "$tmp"' EXIT
  curl -fsSL --retry 3 https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/kokoro-int8-multi-lang-v1_0.tar.bz2 -o "$tmp/voice.tar.bz2"
  echo "72c347230107ef8a31098ec4d468a605244beef5f1ed00db97efa13518800653  $tmp/voice.tar.bz2" | sha256sum -c -
  tar xjf "$tmp/voice.tar.bz2" -C "$tmp"
  export RENDER_JOBS="${RENDER_JOBS:-4}"
  model="$tmp/kokoro-int8-multi-lang-v1_0"
fi
python3 scripts/render_voices.py "$sentences" "$cache" public/voice "${model:-}"
test "$(python3 scripts/render_voices.py --missing "$sentences" public/voice)" = 0
