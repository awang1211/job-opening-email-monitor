# Privacy and data flow

Saved URLs, page snippets/hashes, settings, email address, and API keys are stored in `chrome.storage.local`. Local extension storage is not an encrypted secrets vault. Do not share your browser profile or screenshots containing credentials.

Monitoring contacts the sites you save, using your browser session where available. Alert messages send recipient, secret, page URLs/titles, timestamps and related page information to your configured Apps Script endpoint, which sends email through your Google account.

Optional AI research sends relevant JD/profile text and research context to Google Gemini. Brave receives search queries; Hunter receives names and company domains. Those providers process requests under their own terms. Disabling AI use does not disable ordinary monitoring.

The supplied code contains no developer analytics endpoint or central account database. This does not mean all data stays on your computer: websites, mail services, and optional API providers receive the requests described above.

Remove saved pages in the popup. Uninstalling the extension removes its local storage; emails, provider-side records, and Apps Script properties require separate deletion in their respective services. API keys can be revoked in provider dashboards.

Public professional email leads and generated email patterns may be incorrect. Review sources and respect applicable website terms and contact preferences.
