# Setup

## Load the extension

Download and extract the repository, open `chrome://extensions/`, enable Developer mode, choose Load unpacked, and select the repository root. Open extension settings to choose English or Chinese.

## Gmail relay

1. Create a project at [Google Apps Script](https://script.google.com/).
2. Paste [`apps-script/Code.gs`](../apps-script/Code.gs) into the script editor.
3. In Project Settings → Script properties, add `EMAIL_SECRET` (a long random secret) and `EMAIL_TO` (your recipient address).
4. Deploy → New deployment → Web app. Execute as **Me**, access **Anyone**. Authorize Gmail access and copy the deployment URL ending in `/exec`.
5. In extension settings, enter that URL, the same secret, and the same recipient. Save and send a test email.

The script rejects recipients other than `EMAIL_TO`. Keep the secret private. If you edit script code, deploy a new version through Manage deployments. Script properties remain on Google's service and are never committed to this repository.

## Optional AI research

Get your own [Gemini key](https://aistudio.google.com/apikey) and [Brave Search key](https://api-dashboard.search.brave.com/app/keys). [Hunter](https://hunter.io/api-keys) is optional. Save them in research settings. Research sends relevant page text to Gemini and queries to Brave; Hunter receives names and company domains. Check provider pricing and quotas.

Enter a job URL and start research. Keep the popup open until results appear. For public professional contact leads, open a LinkedIn profile and use the current-profile lookup. Verify all sources and email guesses before use.

## Monitoring

Save a URL with an optional name and comma-separated keywords. The first check saves a baseline. Later changes generate a summary. Rendered mode opens temporary inactive browser tabs and is recommended for JavaScript-heavy career pages. Login must already work in Chrome; the extension does not bypass site restrictions.

## Troubleshooting

- No email: first send a test email, then run a manual check and inspect page statuses.
- Test email fails: verify deployment URL, script properties, matching recipient/secret, authorization, and Gmail quotas.
- No changes: this is expected when the text hash matches the baseline.
- Page errors: manually open the saved URL, check login, network, and whether the URL expired.
- API errors: check the relevant provider's dashboard. AI keys are not required for normal monitoring/email.
- Scheduling: Chrome must run while the computer is awake and online. Re-save settings after timezone/DST changes.
