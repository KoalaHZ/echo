"""Local preflight. Optional argument is a pinned, public 1.2.2 release YAML file."""
from pathlib import Path
from subprocess import run
import sys

helper = [sys.executable, "scripts/prepare-patch.py"]
digest = "368b39940bf0d1d865f226c5dfbe8bd1f127f07a0b68175ecb5fab2c1e05974b"
base = ["--previous", "1.2.2", "--code", "34", "--previous-sha", digest]


def check(args, expect=True):
    result = run(helper + args, capture_output=True, text=True)
    if (result.returncode == 0) != expect or (not expect and result.stdout):
        raise RuntimeError(result.stderr or "Unexpected preflight result")
    return result.stdout


build = ["build", "echo-patch-build.yml"] + base
text = check(build)
assert "paths: ['.github/workflows/echo-patch-build.yml']" in text
assert "APP_VERSION_CODE: '35'" in text and "APP_VERSION_NAME: 1.2.3" in text
assert "apk-1.2.2/echo.apk" in text and digest in text
assert "secrets." not in text and "contents: write" not in text
check(["build", "echo-1-2-1.yml"] + base, False)
later = check(build[:2] + ["--previous", "1.2.9", "--code", "41", "--previous-sha", "a" * 64])
assert "APP_VERSION_NAME: 1.2.10" in later and "apk-1.2.9/echo.apk" in later
check(build[:-1] + ["0" * 64], False)
check(["release", "echo-patch-release.yml"] + base, False)
print("PASS unsigned template, version, path, digest and missing reference checks")

if len(sys.argv) == 2:
    release = ["release", "echo-patch-release.yml"] + base + [
        "--reference", sys.argv[1], "--run", "100", "--artifact", "200",
        "--source", "a" * 40, "--zip-sha", "b" * 64, "--apk-sha", "c" * 64]
    text = check(release)
    for item in ["paths: ['.github/workflows/echo-patch-release.yml']",
                 "branches: ['codex/echo-cloud-release']", "environment: echo-signing-prod",
                 "1.2.2 -> 1.2.3", "apk-1.2.3/echo.apk", digest, "runs/100", "artifacts/200/",
                 "a" * 40, "b" * 64, "c" * 64]:
        assert item in text, item
    check(release[:-1] + ["invalid"], False)
    check(release[:1] + ["echo-1-2-1-release.yml"] + release[2:], False)
    original = Path(sys.argv[1]).read_text()
    assert text.split("        env:\n          STORE_DATA:")[1].split("      - name: Android 16")[0] == original.split("        env:\n          STORE_DATA:")[1].split("      - name: Android 16")[0]
    print("PASS release template, unchanged signing step, upgrade path and bad-input checks")
