# Architecture

Manifest V3 runs `background.js` as a service worker. The popup manages saved URLs and requests checks/research through runtime messages. The options page updates settings in `chrome.storage.local`.

Monitoring: Chrome alarm or manual request → load page in an inactive tab (or fetch HTML) → normalize and filter text → SHA-256 comparison → persist baseline/status → group changed pages → POST JSON to the user's Apps Script deployment → Gmail.

`jobs` holds saved URLs, baseline hashes, snippets, and statuses. `settings` holds language, reader mode, email settings, and API keys. `pendingEmailPages` stores changes awaiting email delivery; `lastFailureEmailByUrl` limits failure alerts to one per URL every 24 hours. These values are local extension storage, not a hosted database.

Research: read page → Gemini extracts role or identity → Brave searches public sources → Gemini generates a report → optional Hunter enrichment. See PRIVACY.md for data flows.

## Permissions

| Permission | Reason |
| --- | --- |
| `alarms` | Periodic checks |
| `storage` | Saved pages, settings, and pending notifications |
| `tabs` | Current page information and temporary inactive tabs |
| `scripting` | Read rendered page text |
| `<all_urls>` | Monitor user-selected sites and call configured services |

The broad host permission is inherited from v1.3.7; an optional per-site permission model would be a separate functional change. The supplied source has no content-script registration, remote executable code, or build pipeline.

## Release scope

Extension source behavior is preserved. This repository adds documentation, a configurable recipient-restricted Apps Script example, dependency-free checks, and allowlisted packaging. The script is separate deployment code and does not run inside the extension.
