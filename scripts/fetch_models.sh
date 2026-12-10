#!/usr/bin/env bash
# Download the bundled speech engine (sherpa-onnx) and its models into the Android project.
# Run before building the APK. Everything here is downloaded, not committed (about 690 MB).
#   - sherpa-onnx Android library (Apache-2.0), arm64 only is packaged
#   - NVIDIA Parakeet TDT 0.6B v2, int8 (CC-BY-4.0) -> assets/models/asr  (about 630 MB)
#   - Piper en_US lessac medium, int8 (MIT model)   -> assets/models/tts-us
#   - Piper en_GB alba medium, int8                 -> assets/models/tts-gb
#   - espeak-ng-data (GPL-3.0)                      -> assets/models/espeak-ng-data
set -euo pipefail
SHERPA=1.13.8
BASE=https://github.com/k2-fsa/sherpa-onnx/releases/download
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
LIBS="$ROOT/android/app/libs"
ASSETS="$ROOT/android/app/src/main/assets/models"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

mkdir -p "$LIBS" "$ASSETS"
if [ ! -f "$LIBS/sherpa-onnx.aar" ]; then
  curl -fsSL --retry 3 -o "$LIBS/sherpa-onnx.aar" "$BASE/v$SHERPA/sherpa-onnx-static-link-onnxruntime-$SHERPA.aar"
fi

fetch() { curl -fsSL --retry 3 "$BASE/$1" | tar xj -C "$TMP"; }

if [ ! -f "$ASSETS/asr/encoder.int8.onnx" ]; then
  rm -rf "$ASSETS/asr"
  fetch asr-models/sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8.tar.bz2
  mkdir -p "$ASSETS/asr"
  P="$TMP/sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8"
  cp "$P"/encoder.int8.onnx "$P"/decoder.int8.onnx "$P"/joiner.int8.onnx "$P"/tokens.txt "$ASSETS/asr/"
  rm -rf "$P"
fi

voice() { # name dir
  if [ ! -f "$ASSETS/$2/tokens.txt" ]; then
    fetch "tts-models/vits-piper-$1.tar.bz2"
    mkdir -p "$ASSETS/$2"
    cp "$TMP/vits-piper-$1"/*.onnx "$TMP/vits-piper-$1"/tokens.txt "$ASSETS/$2/"
    if [ ! -d "$ASSETS/espeak-ng-data" ]; then cp -r "$TMP/vits-piper-$1/espeak-ng-data" "$ASSETS/"; fi
  fi
}
voice en_US-lessac-medium-int8 tts-us
voice en_GB-alba-medium-int8 tts-gb

du -sh "$LIBS/sherpa-onnx.aar" "$ASSETS"/*
