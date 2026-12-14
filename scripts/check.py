"""Offline structural checks; never prints credential values."""
from pathlib import Path
import json
import re
import subprocess

root = Path(__file__).resolve().parents[1]
manifest = json.loads((root / "manifest.json").read_text())
assert manifest["manifest_version"] == 3
for name in [manifest["background"]["service_worker"], manifest["action"]["default_popup"], manifest["options_page"]]:
    assert (root / name).is_file(), name
for path in root.glob("*.js"):
    subprocess.run(["node", "--check", str(path)], check=True)
for path in root.glob("*.html"):
    for resource in re.findall(r'(?:src|href)="([^"#]+)"', path.read_text()):
        if ":" not in resource:
            assert (root / resource).is_file(), resource
for name in ["background.js", "options.js"]:
    source = (root / name).read_text()
    for key in ["emailWebhookUrl", "emailTo", "emailSecret", "geminiApiKey", "braveApiKey", "hunterApiKey"]:
        assert re.search(r'\b' + key + r':\s*""', source), f"Nonempty default: {key}"
for path in root.rglob("*"):
    if not path.is_file() or "dist" in path.parts or path.suffix == ".png":
        continue
    content = path.read_text()
    assert not re.search(r'AIza[0-9A-Za-z_-]{35}', content), f"Possible Google key in {path.name}"
    assert not re.search(r'https://script\.google\.com/macros/s/[A-Za-z0-9_-]{20,}/exec', content), f"Deployment URL in {path.name}"
print("PASS: syntax, manifest resources, empty credential defaults, and bounded credential scan")
