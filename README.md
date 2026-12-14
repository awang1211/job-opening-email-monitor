# Job Opening Email Monitor

A Chrome extension for following the job opportunities **you choose**.
Save career pages or job descriptions, monitor text changes, and receive email summaries. Optional AI tools help research a role and locate public professional contact leads.

**Choose the opportunities yourself. Let the extension handle repeat checks.**

[中文说明](README.zh-CN.md) · [Setup guide](docs/SETUP.md) · [Architecture](docs/ARCHITECTURE.md) · [Privacy](PRIVACY.md)

## User guides (PDF)

Click a PDF below for illustrated installation, configuration, and usage instructions:

- [English User Guide (PDF)](docs/USER-GUIDE.en.pdf)
- [中文用户指南（PDF）](docs/USER-GUIDE.zh-CN.pdf)

The guides currently use demo screenshots rendered from the extension interface.

## Features

- Save, edit, pin, and remove monitored URLs; optionally filter text by keywords.
- Scheduled checks around 9 AM and 9 PM, plus manual checks.
- Gmail summaries through your own Google Apps Script deployment.
- Initial checks establish a baseline; later text changes trigger alerts.
- Failed-page alerts, limited to once per URL per 24 hours; pending change emails retry later.
- Posting-age estimates from structured data, metadata, and page text.
- Optional company/role research with Gemini and Brave Search; optional Hunter email lookup.
- Chinese / English interface and alert emails.

## Install from source

1. Download this repository as a ZIP and extract it (or clone it).
2. Open `chrome://extensions/` in Chrome and enable **Developer mode**.
3. Click **Load unpacked** and select the folder containing `manifest.json`.
4. Pin the extension, open its settings, and configure your own email service.
5. Open a career page, use the current URL, and save it.

No build step or npm dependencies are required. The source at the repository root is the loadable extension.

## Configuration

Email uses your own Apps Script URL, recipient, and secret. AI research requires your own Gemini and Brave keys; Hunter is optional. No credentials are included. See the [setup guide](docs/SETUP.md).

## How monitoring works

A background service worker opens a temporary inactive tab (or fetches HTML), normalizes the page text, optionally filters it by keywords, and compares its SHA-256 hash with the last saved baseline. Changed pages are grouped into email summaries.

## Limitations

- Chrome must be running and the computer awake and online. This is local browser monitoring.
- Alarms start at local 9 AM / 9 PM and repeat every 24 hours. Sleep may delay checks; save settings again after timezone or daylight-saving changes.
- A text change is a signal to review a page, not proof of a new vacancy. Dynamic content can cause false alerts.
- Sites requiring login or blocking automation may fail; there is no universal job-site compatibility guarantee.
- Posting age is an estimate. HTTP Last-Modified is a low-confidence fallback, not necessarily the posting date.
- AI-generated conclusions and email patterns require verification. AI report prompts remain primarily Chinese.
- Third-party API pricing and quotas depend on your accounts.

## Development

Requires Node.js 20+ and Python 3 for the supplied checks and packaging tools.

```sh
npm run check
npm test
npm run package
```

The package command produces `dist/job-monitor-v1.3.7.zip` using an explicit allowlist. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Repository map

| Path | Purpose |
| --- | --- |
| `manifest.json` | Chrome Manifest V3 entry points and permissions |
| `background.js` | Scheduling, monitoring, email, dates, and API research |
| `popup.html`, `popup.js` | Monitoring list and research interface |
| `options.html`, `options.js` | Local settings and language selection |
| `styles.css` | Shared interface styles |
| `apps-script/Code.gs` | Self-hosted Gmail relay |
| `docs/` | Setup and architecture |
| `scripts/` | Validation, behavior checks, release packaging |

## Source and licensing

This repository organizes the supplied v1.3.7 source. No Chrome Web Store listing or published GitHub URL is assumed. See [LICENSE](LICENSE) for the current rights notice.
