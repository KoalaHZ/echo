#!/usr/bin/env bash
# Isolated emulator smoke test for package updates. No production app, keys or artifacts.
set -euo pipefail
[[ "${GITHUB_ACTIONS:-}" == true && "${RUNNER_ENVIRONMENT:-}" == github-hosted ]]
umask 077
src="$(cd "$(dirname "$0")" && pwd)"
work="$(mktemp -d "$RUNNER_TEMP/rotation.XXXXXXXX")"
cd "$work"
export PATH="$ANDROID_HOME/build-tools/36.0.0:$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$PATH"
export ANDROID_AVD_HOME="$work/avds"
mkdir -p "$ANDROID_AVD_HOME" classes
export ANDROID_SERIAL=emulator-5554
image='system-images;android-36;google_apis;x86_64'
printf 'no\n' | avdmanager create avd -n probe -k "$image" --force
emulator -avd probe -port 5554 -no-window -no-boot-anim -no-snapshot -no-audio -gpu swiftshader_indirect -no-metrics >emulator.log 2>&1 &
pid=$!
cleanup() {
  kill "$pid" 2>/dev/null || true
  rm -f "$work/old.p12" "$work/new.p12"
}
trap cleanup EXIT
trap 'tail -25 emulator.log' ERR

jar="$ANDROID_HOME/platforms/android-36/android.jar"
javac --release 11 -classpath "$jar" -d classes "$src/Probe.java"
d8 --lib "$jar" --min-api 26 --output . classes/example/rotationprobe/*.class
for v in 1 2 3; do
  cat > AndroidManifest.xml <<XML
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="example.rotationprobe" android:versionCode="$v" android:versionName="$v">
  <uses-sdk android:minSdkVersion="26" android:targetSdkVersion="36"/>
  <application android:allowBackup="false">
    <activity android:name=".Probe" android:exported="true"/>
  </application>
</manifest>
XML
  aapt2 link -I "$jar" --manifest AndroidManifest.xml -o "base$v.apk"
  zip -q -0 "base$v.apk" classes.dex
  zipalign -f 4 "base$v.apk" "v$v.apk"
done
export FIXTURE_PASS="$(openssl rand -hex 24)"
for label in old new; do
  keytool -genkeypair -keystore "$label.p12" -storetype PKCS12 -storepass:env FIXTURE_PASS \
    -keyalg RSA -keysize 2048 -validity 2 -alias test -dname "CN=Disposable $label"
done
old=(--ks old.p12 --ks-pass env:FIXTURE_PASS)
new=(--ks new.p12 --ks-pass env:FIXTURE_PASS)
apksigner sign "${old[@]}" --out first.apk v1.apk
apksigner sign "${new[@]}" --out unrelated.apk v2.apk
apksigner rotate --out proof --old-signer "${old[@]}" --new-signer "${new[@]}"
apksigner sign "${old[@]}" --next-signer "${new[@]}" --lineage proof --rotation-min-sdk-version 33 --out rotated.apk v2.apk
apksigner sign "${old[@]}" --out retired.apk v3.apk
apksigner sign "${new[@]}" --out next.apk v3.apk
apksigner verify --verbose rotated.apk
timeout 180 adb wait-for-device
timeout 240 bash -c 'until [[ "$(adb shell getprop sys.boot_completed | tr -d "\r")" == 1 ]]; do sleep 2; done'
[[ "$(adb shell getprop ro.build.version.sdk | tr -d '\r')" == 36 ]]
adb shell wm dismiss-keyguard
probe() {
  adb install -r "$1"
  adb shell am start -W -n example.rotationprobe/.Probe
  for i in {1..45}; do
    if adb logcat -d -s RotationProbe:I | grep -F "PASS v$2 web-storage wav signer"; then
      sleep 4
      adb shell am force-stop example.rotationprobe
      return 0
    fi
    sleep 1
  done
  adb logcat -d -s AndroidRuntime:E RotationProbe:E | tail -50
  return 1
}
reject() {
  if adb install -r "$1" >result.log 2>&1; then echo "Unexpected accepted signer: $1"; return 1; fi
  cat result.log
  grep -q INSTALL_FAILED_UPDATE_INCOMPATIBLE result.log
  echo "PASS rejected $1"
}
probe first.apk 1
reject unrelated.apk
probe rotated.apk 2
reject retired.apk
probe next.apk 3
