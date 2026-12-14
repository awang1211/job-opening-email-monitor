# Development and contributions

Load the repository root as an unpacked Chrome extension. Edit the plain HTML, CSS, and JavaScript, then reload it at `chrome://extensions/`.

Run `npm run check` for syntax, manifest/resources, and obvious credential checks; run `npm test` for isolated monitoring/date behavior. These checks do not replace Chrome testing or real API/email verification.

For a manual release check: save a page, establish a baseline, change relevant text on a controlled page, verify an alert, test an unreachable URL, test email delivery, switch language, and confirm temporary tabs close. Test optional research only with your own credentials.

Run `npm run package` to produce an extension-only ZIP. Upload the extension ZIP to a store only through your own developer account. Never commit browser exports, real keys, recipient addresses, or Apps Script deployment URLs.

Rights are reserved pending the owner's choice of an open-source license. Discuss contribution and reuse terms with the owner before submitting changes.
