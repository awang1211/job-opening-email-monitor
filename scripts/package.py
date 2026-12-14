"""Build the loadable extension from an explicit source allowlist."""
from pathlib import Path
import json
import zipfile

ROOT = Path(__file__).resolve().parents[1]
FILES = ["manifest.json", "background.js", "popup.html", "popup.js", "options.html", "options.js", "styles.css", "chrome-store-icon-128.png"]

def main():
    version = json.loads((ROOT / "manifest.json").read_text())["version"]
    output = ROOT / "dist" / f"job-monitor-v{version}.zip"
    output.parent.mkdir(exist_ok=True)
    with zipfile.ZipFile(output, "w", zipfile.ZIP_DEFLATED) as archive:
        for name in FILES:
            archive.write(ROOT / name, name)
    print(output)

if __name__ == "__main__":
    main()
