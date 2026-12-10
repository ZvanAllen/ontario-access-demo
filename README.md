# OpenDossier

An English/French navigator for finding and requesting health records in Ottawa.
Choose a record type and place of care, including an uncertain location, then
prepare a request for yourself or someone you help. Download a letter or a supported
official PDF filled in your browser. Examples, the directory and follow-up guidance
are also available. Describe a record and place in English or French to start locally.
My records brings saved plans, request tracking, calendar reminders and the encrypted
local inbox beta together. Settings offers optional installation and offline access.
About links to data quality and the prepared feedback page; collection is not open.
The request planner combines several records and places, with ready-to-send email
drafts and optional calendar downloads. Saving progress is an explicit local choice.
Suggested follow-up dates are separate from receipt-based response deadlines.
Plans include bilingual rights guides and correction/disagreement letters with local
tracking. Plans, guides and letters can be printed. Blank PDF templates load only
when requested; the initial page is checked against a slow-mobile performance budget.
The website runs from static files with no model calls or keys.

The project is led by Zack van Allen, Xin Ke Law-Gallagher and Max Lê.

OpenDossier is an independent project, not affiliated with or endorsed by a
hospital or the Government of Ontario. It helps people find and request records;
it does not give medical advice, log into portals or submit requests.

No accounts or application analytics. Form and letter fields stay in browser
memory; only an explicit download or print creates a copy. The tracker saves only
chosen non-identifying metadata. The inbox stores user-added records encrypted on
the device and makes no network requests after its initial page load. Each has its
own deletion control. Dates and official
source links show when an entry was checked. Team confirmation is recorded separately.

[Use OpenDossier](https://zackvanallen.com/ontario-access-demo/) ·
[Versioned registry](api/v1/custodians.json) · [Schema](api/v1/schema.json) ·
[Widget](widget/index.html) · [Agent guide](agents.md)

[Report a problem](https://github.com/ZvanAllen/ontario-access-demo/issues/new?title=Records-access%20information%20problem)
Please include the facility and the public information that needs correcting.
Do not include patient information in a public issue.

Contact details are being confirmed; the About page will carry the chosen method.

Code: MIT (see `LICENSE`). Registry data: CC BY 4.0 (see `DATA_LICENSE`),
crediting OpenDossier. Official source pages retain their owners' rights and
are not republished in bulk. The supported official blank PDF forms retain their
original rights; their inclusion does not imply endorsement. The bundled pdf-lib
library is MIT-licensed (see `PDF_LIB_LICENSE.md`).
Source Sans 3 is self-hosted under the SIL Open Font License
(`SOURCE_SANS_LICENSE.md`); Lucide icons under ISC with included upstream notices
(`LUCIDE_LICENSE.md`). Fonts and icons make no third-party requests. The self-contained inbox includes
PDF.js under Apache-2.0; its full licence is embedded in inbox.html.

Open `index.html`, or serve this folder with
`python -m http.server 8796 --bind 127.0.0.1`.
GitHub Pages publishes the root of `main`. Keep `.nojekyll`.
