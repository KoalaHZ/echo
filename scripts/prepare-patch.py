"""Render a review-only Echo 1.2.x workflow to stdout. Never push, sign or publish."""
from hashlib import sha256
from pathlib import Path
import argparse
import re
import sys

BUILD = "echo-patch-build.yml"
RELEASE = "echo-patch-release.yml"
BUILD_SHA = "1dd1de8846dbe786fd24deafaf71238b58aecbafc97aedddd669a90b391f6dba"
RELEASE_SHA = "2d35a17ec2730e9d175846e9d256657def84d1a07386fb91541a4264ff446186"
OLD_APK = "7f78cbb9bf8a5f317e76292f6e7899bfee79888a403aa9b0f7d17fb96c447a65"
OLD_SOURCE = "af13957bd23b89264ef3972e67fdee5469408b66"
OLD_ZIP = "d76da41e5cf180331b4cf5e77928bac1cb2a0e1e4858366bd9911c2eabf07fc0"
OLD_UNSIGNED = "5482c885e5dfa4f24cd349e84c8c657567d04b1d42eec1fb3c6f64b8f49d0f6d"


def require(ok, message):
    if not ok:
        raise ValueError(message)


def template(path, digest):
    data = Path(path).read_bytes().replace(b"\r\n", b"\n")
    require(sha256(data).hexdigest() == digest, "Unrecognized 1.2.2 template")
    return data.decode()


def check_trigger(text, name, branch):
    # Enforce the exact single-file push filter used by the reviewed templates.
    paths = re.findall(r"^    paths: (.+)$", text, re.M)
    branches = re.findall(r"^    branches: (.+)$", text, re.M)
    require(paths == [f"['.github/workflows/{name}']"], "Wrong workflow path")
    require(branches == [f"['{branch}']"], "Wrong workflow branch")


def render(args):
    release = args.phase == "release"
    require(re.fullmatch(r"1\.2\.[1-9][0-9]{0,4}", args.previous), "Expected previous 1.2.x")
    patch = int(args.previous.split(".")[-1])
    require(patch >= 2 and 34 <= args.code < 2_100_000_000, "Invalid previous version")
    version = f"1.2.{patch+1}"
    name = RELEASE if release else BUILD
    branch = "codex/echo-cloud-release" if release else "codex/echo-maintenance"
    require(args.output_name == name, f"Use {name}")
    require(re.fullmatch("[a-f0-9]{64}", args.previous_sha), "Invalid previous APK digest")
    if args.previous == "1.2.2":
        require(args.code == 34 and args.previous_sha ==
                "368b39940bf0d1d865f226c5dfbe8bd1f127f07a0b68175ecb5fab2c1e05974b",
                "1.2.2 baseline mismatch")
    if release:
        text = template(args.reference, RELEASE_SHA)
        for value, size in [(args.source, 40), (args.zip_sha, 64), (args.apk_sha, 64)]:
            require(re.fullmatch(f"[0-9a-f]{{{size}}}", value or ""), "Missing or invalid source/digest")
        for value in [args.run, args.artifact]:
            require(re.fullmatch("[1-9][0-9]{0,18}", value or ""), "Invalid build ID")
        require(args.source != OLD_SOURCE and args.run != "51737885915"
                and args.artifact != "17828964472" and args.zip_sha != OLD_ZIP
                and args.apk_sha != OLD_UNSIGNED, "Do not reuse 1.2.2 build inputs")
        text = re.sub(r"^# Source: .*\n", "", text, flags=re.M)
        # Strip obsolete change notes. Keep source links and the in-place update notice.
        text = text[:text.index("          - 在跟读页")] + text[text.index("          - 使用 1.2.1"):]
        text = text.replace("runs/51737885915", "runs/" + args.run)
        text = text.replace("artifacts/17828964472/", "artifacts/" + args.artifact + "/")
        text = text.replace(OLD_SOURCE, args.source).replace(OLD_ZIP, args.zip_sha)
        text = text.replace(OLD_UNSIGNED, args.apk_sha)
        text = text.replace("echo-1-2-2-release.yml", name)
    else:
        text = template(".github/workflows/echo-1-2-2.yml", BUILD_SHA)
        text = text.replace("echo-1-2-2.yml", name)
        text = text.replace("[codex/echo-1-2-2]", f"['{branch}']")
        text = text.replace("echo-production-122-build", "echo-patch-build")
        text = text.replace("APP_VERSION_CODE: '34'", f"APP_VERSION_CODE: '{args.code+1}'")
    versions = {"1.2.2": version, "1.2.1": args.previous}
    text = re.sub(r"1\.2\.[12](?!\d)", lambda m: versions[m.group()], text)
    text = text.replace(OLD_APK, args.previous_sha)
    text = text.replace("versionCode='34'", f"versionCode='{args.code+1}'")
    check_trigger(text, name, branch)
    return text


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("phase", choices=["build", "release"])
    cli.add_argument("output_name", help="Expected workflow filename, not a destination path")
    cli.add_argument("--previous", required=True)
    cli.add_argument("--code", required=True, type=int, help="Previous versionCode")
    cli.add_argument("--previous-sha", required=True, help="Previous signed APK SHA-256")
    for key in ["reference", "source", "run", "artifact", "zip-sha", "apk-sha"]:
        cli.add_argument("--" + key)
    args = cli.parse_args()
    if args.phase == "release" and not args.reference:
        cli.error("Supply the reviewed signing workflow with --reference")
    try:
        sys.stdout.write(render(args))
    except (OSError, ValueError) as exc:
        cli.error(str(exc))
