#!/usr/bin/env bash
# Compare signed APKs without opening a keystore. Restricted to the independent lab namespace.
# This check covers single-signer releases without certificate rotation.
set -euo pipefail
test "$#" -eq 3 || { echo "Usage: bash scripts/check_lab_upgrade.sh independent|upgrade previous.apk candidate.apk" >&2; exit 2; }
identity() {
  local info verified package version cert
  info=$(aapt dump badging "$1")
  package=$(sed -n "s/^package: name='\([^']*\)'.*/\1/p" <<<"$info")
  version=$(sed -n "s/^package: .*versionCode='\([0-9]*\)'.*/\1/p" <<<"$info")
  verified=$(apksigner verify --print-certs "$1")
  cert=$(sed -n 's/^Signer #1 certificate SHA-256 digest: //p' <<<"$verified")
  [[ "$package" =~ ^com\.hz\.echo\.pronlab[0-9]+$ && "$version" =~ ^[0-9]+$ && "$cert" =~ ^[0-9a-fA-F]{64}$ ]] || exit 1
  if grep -q '^Signer #2 certificate' <<<"$verified"; then exit 1; fi
  echo "$package $version $cert"
}
previous=$(identity "$2")
candidate=$(identity "$3")
read -r old_id old_version old_cert <<<"$previous"
read -r new_id new_version new_cert <<<"$candidate"
case "$1" in
  independent) [[ "$old_id" != "$new_id" && "$old_cert" != "$new_cert" ]] ;;
  upgrade) [[ "$old_id" = "$new_id" && "$old_cert" = "$new_cert" && "$new_version" -gt "$old_version" ]] ;;
  *) exit 2 ;;
esac
echo "Lab package check passed ($1): $old_id ($old_version) -> $new_id ($new_version)"
