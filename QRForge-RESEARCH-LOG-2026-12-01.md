# QRForge Research Log: primary sources only

Read date for every source: 1 December 2026.
Method: primary sources only. A vendor's own page, gs1.org, EUR-Lex,
ISO, DENSO WAVE, Fraunhofer, Google, Apple, the FBI, Microsoft, or
APWG. A comparison blog is not a primary source. Where a claim could
not be verified that way, it is in section B, not in section A.
No sign-ins, no accounts created, no Gmail used, nothing pushed or
deployed, QRForge repo untouched except for the GS1 fix and plan
corrections that this research forced (see section C).

## A. Verified facts

### GS1 Digital Link and Sunrise 2027

- GS1 Digital Link URI Syntax, Release 1.4.1, ratified Jul 2023.
  GTINs SHALL be a 14-digit string; GTIN-8/12/13 get leading zeros
  as filler. Key qualifiers in the path, in this order: /01/<gtin>
  then optional 22 consumer product variant, 10 lot, 21 serial.
  Data attributes (expiry 17, production 11, best-before 15, etc.)
  SHALL be expressed in the URI query string as key=value pairs,
  NOT in the path. Example: https://example.com/01/09506000134352?17=301231.
  Source: https://ref.gs1.org/standards/digital-link/uri-syntax/1.4.1/
- Sunrise 2027 ambition: "initial goal is for retail point-of-sale
  (POS) scanning to be globally capable of reading and processing
  the GTIN from both existing linear and 2D barcodes by the end of
  2027." Linear barcodes "will not go away and will coexist with
  2D barcodes for as long as there are uses for them." It is a
  "smooth, voluntary transition", not a law, not a switch-off.
  Source: https://ref.gs1.org/guidelines/2d-in-retail/
- Print quality for 2D at retail is based on ISO/IEC 15415 plus GS1
  General Specifications; verification is "highly recommended".
  "Barcode verification does not do any validation on how or where
  a 2D barcode directs a user to a web experience." 2D types in
  scope: QR Code with GS1 Digital Link URI, GS1 DataMatrix, Data
  Matrix with GS1 Digital Link URI.
  Source: https://ref.gs1.org/guidelines/2d-in-retail/

### EU Digital Product Passport and batteries

- Regulation (EU) 2024/1781 (ESPR), 13 June 2024, OJ 28.6.2024,
  applied since 18 July 2024. Framework regulation: ecodesign and
  DPP requirements are set per product group by delegated act
  (Art. 4); no product group has a DPP obligation until its
  delegated act is adopted. Recitals 36-37: DPP linked to a unique
  product identifier; data carrier "such as a watermark or a quick
  response (QR) code"; carrier on the product itself where possible.
  Art. 9: DPP requirements per delegated act; Art. 10(1): DPP
  connected through a data carrier to a persistent unique product
  identifier; data on open standards, interoperable, machine-readable,
  structured, searchable, transferable without vendor lock-in; no
  customer personal data without consent; back-up copy via an
  independent DPP service provider (Art. 10(4)). Art. 11:
  interoperability, free access per access rights, authentication
  and integrity, high security and privacy, fraud avoided. Art. 13:
  Commission shall set up the DPP registry by 19 July 2026.
  Source: https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A32024R1781
  Summary: https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=legissum:4761760
- Regulation (EU) 2023/1542 (Batteries). Art. 13(6): "From 18 February
  2027, all batteries shall be marked with a QR code as described in
  Part C of Annex VI." Art. 77(1): same date; the battery passport
  applies only to LMT, industrial above 2 kWh and EV batteries.
  Art. 77(3): the passport is accessible through the Art. 13(6) QR
  linking to a unique identifier. "The QR code and the unique
  identifier shall comply with the ISO/IEC standards 15459-1:2014,
  15459-2:2015, 15459-3:2014, 15459-4:2014, 15459-5:2014 and
  15459-6:2014 or their equivalent." GS1 Digital Link is NOT
  mandated; it is one possible identifier scheme. Annex VI Part C:
  "The QR code shall be in high contrast to the background colour
  and of a size that is easily readable by a commonly available QR
  reader, such as those integrated in hand-held communication
  devices." No numeric print grade is stated there.
  Source: https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A02023R1542-20230728

### ISO/IEC 18004:2024 (QR Code symbology)

- Published 2024-08, Edition 4, 111 pages, CHF 227, status Published.
  Abstract: symbology characteristics, data encoding, symbol formats,
  dimensions, error correction, reference decoding algorithm,
  production quality, user-selectable application parameters. Full
  text is PAID; detailed clauses NOT read.
  Source: https://www.iso.org/standard/83389.html
- Foreword, from the standard's own text (iTeh redline preview of
  the final draft): this fourth edition cancels and replaces the
  third edition (ISO/IEC 18004:2015), technically revised. Exactly
  two main changes: (1) continuous grading according to ISO/IEC
  15415 adopted for fixed pattern damage; (2) clarification of the
  reference decoding algorithm. Four members of the QR family:
  Model 1, Model 2, QR code, Micro QR. Micro QR versions M1-M4
  (11x11 to 17x17 modules); QR versions 1-40 (21x21 to 177x177).
  Source: https://cdn.standards.iteh.ai/samples/83389/27afac12fd40426a9b6e7aa191676ce7/ISO-IEC-PRF-18004.pdf

### Competitors, each on its own site

- Uniqode, https://www.uniqode.com/pricing — Essential $9/mo billed
  yearly (15 dynamic QR, 50,000 scans/yr, 60 days analytics, 5
  Linkpages, 1 user); Core $49/mo (250 dyn, 1,000,000 scans/yr,
  90 days, 10 Linkpages, Una AI assistant); Plus $99/mo (500 dyn,
  2,000,000 scans/yr, 180 days, 25 Linkpages, custom domain, 3
  users); Business+ custom pricing ($399/mo in their docs/blog).
  No free tier on the pricing page; static codes free per their
  docs; 14-day free trial. Bulk: 15/250/500 per batch by plan,
  Business+ 10,000/batch. API rate limits 10/25/100 req/s
  (Core/Plus/Business+). SSO add-on $500/yr, custom domain add-on
  $500/yr (Plus). Compliance badges shown: SOC 2, GDPR, ISO 27001,
  HIPAA, GS1. Features: realtime scannability scores, geolocation
  QR, Smart Rules, age-gated and password-protected QR, Linkpages,
  forms, digital business cards (Business+ only), GPS scan map,
  CSV export, malware and phishing URL detection (ScanGuard), 2FA,
  white-label, GA, Zapier/Make/Workato, Canva/Figma/Adobe Express,
  Slack, Google Ads/Meta Pixel, Salesforce/HubSpot/Pipedrive.
  GS1 Digital Links listed as a Business+ module. Caveat:
  checkmark columns in the comparison table did not render
  reliably in text extraction, so per-plan availability of some
  rows is only partially verified.
- QR TIGER, https://www.qrcode-tiger.com/software-subscription —
  Freemium lifetime, no expiry, no card: unlimited static, 3
  dynamic QR with 500 scans each. Regular $7 (12 dynamic, 5 MB
  file upload, API 500 req/mo, 1 user). Advanced $16 billed
  annually (200 dynamic, 10 MB, API 3,000/mo, bulk creation,
  Google Analytics, Zapier + HubSpot, password protection,
  retargeting, expiry, UTM, email scan reports). Premium $37
  billed annually (600 dynamic, 20 MB, API 10,000/mo, own domain
  and white label, redirect by number/time/location/language,
  precise geolocation, geofence). Professional $89 billed annually
  (1,200 dynamic, another sub-user). Enterprise custom. GS1:
  vendor blog pages confirm a GS1 Digital Link generator; QR TIGER
  hosted a GS1 webinar 26 Feb 2025 with GS1 US. Which plan includes
  GS1 is NOT stated. Sources:
  https://www.qrcode-tiger.com/barcode-types and
  https://www.qrcode-tiger.com/gs1-digital-link-webinar-recap
- Flowcode, https://www.flowcode.com/pricing — Free $0 (up to 2
  Flowcodes, analytics for up to 500 scans, ad free). Pro Plus
  $25/mo billed annually (up to 50 Flowcodes and Landing Pages,
  analytics up to 6,000 scans, 3 collaboration seats). Growth $250,
  "Annual only" (starts at 150 Flowcodes and Landing Pages,
  analytics for first 10,000 scans with geo-location, CRM
  integrations and API access, custom seat packages, priority
  support); the page shows "$250 / Annual only", do NOT convert
  to a monthly figure. Growth Plus usage-based (price not shown).
  Enterprise custom. Comparison table: bulk creation 50 (Pro Plus)
  / 1,000 (Growth); smart routing (day, device, location); video
  QR template; white-label; webhooks/S3 data integrations; UTM
  traffic charts; email report scheduling; CSV reports; PDF
  exports; CCPA, GDPR, SOC-II; SSO and audit logs on enterprise
  plans.
- Scanova, https://scanova.io/pricing/ — Basic $5/mo billed
  annually, annual only (3 QR codes, unlimited scans); Lite $9/mo
  billed annually (10 codes, all 26 QR categories); Standard $35/mo
  billed annually (50 codes, advanced analytics); Pro $75/mo billed
  annually (500 codes, 5 users, 1 custom domain); Enterprise custom.
  Features: lead generation, password protection, QR scheduling
  and expiry, conditional redirection (country/device/OS), age
  restriction, custom landing pages, AI Studio, AI-generated
  design, QR Code Health Center, bulk operations (Standard+),
  folders (Pro+), bot traffic filtering (all plans), UTM, Google
  Analytics, webhooks (Lite+), analytics email reports, Slack,
  Zapier, export PNG/JPG/SVG/PDF/EPS/PS, advanced analytics (time,
  city/country, device, handset, browser, OS, exact GPS on Pro).
  See section B, item 2: Scanova's own support article disagrees
  on prices.
- QRCodeChimp — pricing page opened but the plan grid did not
  render, only the FAQ text was captured (verified from the vendor
  page: 15-day full refund on first purchase, USD only, card or
  PayPal, free-plan scans paused at the 1,000/month limit and
  reopening next month, codes valid forever, paid codes stay active
  while the plan is renewed, on downgrade all dynamic codes beyond
  the last 10 are paused). Features from the vendor's own pages:
  GS1 Digital Link with custom Application Identifiers, bulk
  creation, hosted product pages; MCP integration added Oct 2026
  (ChatGPT/Claude, view QR list/folders/analytics/form responses
  and contacts, create and update individual dynamic QR codes;
  access follows the plan; bulk creation and updates not
  supported); SOC 2 Type II, GDPR, MFA for main and sub-accounts,
  sub-accounts from Pro, native HubSpot/Salesforce, Zapier/Make
  and webhooks, Microsoft Entra ID integration, NFC business cards,
  passcode-protected landing pages, geofencing for form QR codes.
  Sources: https://www.qrcodechimp.com/pricing ;
  https://www.qrcodechimp.com/qrlynx-alternative/ ;
  https://help.qrcodechimp.com/article/460-qrcodechimp-product-updates-2026 ;
  https://www.qrcodechimp.com/marketing-agency
- QRCodeKIT — pricing page verified directly:
  https://qrcodekit.com/pricing/ — Free $0 (2 dynamic QR codes,
  100 scans per QR/month; every account starts as a 7-day Pro
  trial, no card); Starter $20/mo billed annually (100 codes,
  10,000 scans per code/month, advanced analytics and design, page
  templates, bulk creation); Pro $50/mo billed annually or $65
  monthly (1,000 codes, unlimited scans, 10 team members, 1 custom
  domain, premium support); Enterprise $150/mo (5,000 codes, 50
  team members, custom domains, SSO, API access). A 50%-off
  first-year Black Friday promo was running (ends 30 Nov 2026).
  AI-info page: https://qrcodekit.com/about/ai-info/ — MCP server
  at mcp.v2.qrcodekit.com, OAuth 2.1 with PKCE, four scopes
  (read/create/update/delete), for Claude/ChatGPT/Cursor/VS Code
  and Windsurf, "included on every plan at no extra cost", plus a
  ChatGPT app; Cleo AI assistant inside the scan (40+ languages);
  GS1 Digital Link QR type; 23 QR types; REST API v2 with full CRUD
  and analytics endpoints (Enterprise); bulk creation from CSV up
  to 1,000 codes from Starter; SSO via Okta/Microsoft ADFS;
  ISO/IEC 27001, ISO 9001, ISO 14001 certified, GDPR, EU hosting
  (AWS Frankfurt, eu-central-1); threat protection: PhishLabs,
  Google Phishing Protection API and Amazon Security Team; abuse
  reports reviewed within 6 hours.
- Bitly, https://bitly.com/pages/pricing/ — Free $0 with ads (2 QR
  Codes/month, 5 links/month, 2 custom landing pages, unlimited
  clicks and QR Code scans, QR customizations); Core $10/mo annual
  only (5 QR/month, 100 links/month, 5 landing pages, 30 days click
  and scan data, UTM Builder, advanced QR customizations, link and
  QR redirects, Bitly Assist AI); Premium $199/mo annual (200
  QR/month, 3,000 links/month, 20 landing pages, 1 year data,
  custom campaign-level tracking, city-level and device-type data,
  mobile deep linking); Enterprise custom (multiple users and group
  permissions, at-scale link and QR generation, high-volume API and
  webhook access, 99.99% uptime, SSO logins, dedicated success
  manager). No GS1 support found on Bitly's pages; no malware or
  safety checking claimed on the pricing page. Growth plan ($29/mo
  annual / $35 monthly) did not render on the pricing-page
  extraction; it is consistent across Bitly's own blog pages, so
  treat as vendor-blog-sourced, not pricing-page-verified.
  Source: https://bitly.com/blog/how-to-get-a-qr-code-for-a-website/

### Open source, each on its own GitHub README

- qr-code-styling (kozakdenys), https://github.com/kozakdenys/qr-code-styling —
  MIT licence, 2,995 stars, 21 releases, created 2019-08-07.
  JavaScript library for generating QR codes with a logo and
  styling; canvas or SVG output; dots, corners and background
  styling, gradients, extensions; Node.js support via
  node-canvas/jsdom.
- node-qrcode (soldair, npm `qrcode`),
  https://github.com/soldair/node-qrcode — MIT licence, created
  2010-12-21, 0 GitHub releases, last push 2024-08-23, latest npm
  1.5.4 (over 2 years ago). Server and client (and React Native
  with SVG); CLI utility; PNG/SVG/canvas/data-URL/terminal output;
  Numeric, Alphanumeric, Kanji and Byte modes; error correction
  L/M/Q/H; a GS1 QR Codes section in the README. A Kanji-handling
  bug is reported in the project's own issue #301.
- Segno (heuer), https://github.com/heuer/segno — BSD 3-Clause
  licence, 823 stars, 13 releases. Pure Python QR Code and Micro
  QR Code encoder with no dependencies; implements ISO/IEC
  18004:2015(E); QR + Micro QR M1-M4; Structured Append; Hanzi
  mode; 1,500+ test cases, 98%+ coverage; serializers SVG, EPS,
  PNG, PDF, LaTeX, XBM, XPM with no external libs; helpers for
  vCard, MeCard, EPC and WiFi QR codes; CLI included.
- ZXing-C++ (zxing-cpp), https://github.com/zxing-cpp/zxing-cpp —
  Apache-2.0 licence, 2,122 stars, 29 releases. C++20 multi-format
  linear and matrix barcode library, reads and writes; since v3.0
  the default writing backend is the zint library. QR support:
  Model 1 (read only), Model 2, Micro QR Code, rMQR. Wrappers:
  Android, C, Go, iOS, Kotlin/Native, .NET, Python, Qt, Rust,
  WebAssembly, WinRT. The only library in this set that reads
  rMQR and Micro QR.

### QR variants: real standards? Can a normal phone camera read them?

- rMQR (Rectangular Micro QR): yes, ISO/IEC 23941:2022. DENSO WAVE
  developed it, announced 25 May 2022, ISO-certified, free for
  anyone to use. Rectangular 7x43 to 17x139 modules, up to 361
  numeric / 219 alphanumeric / 150 bytes / 92 kanji. Built to
  replace Code 128/39 in narrow spaces. Normal phone camera: NO.
  It is in neither Google ML Kit's supported-format list nor
  Apple's Vision symbology list. It needs a dedicated reader or a
  library that supports it (ZXing-C++ reads it).
  Sources: https://www.denso-wave.com/en/adcd/info/detail__220525.html ;
  https://www.qrcode.com/en/codes/rmqr.html ;
  https://developers.google.com/ml-kit/vision/barcode-scanning
- Micro QR: yes, part of ISO/IEC 18004 (JIS X 0510, Nov 2004;
  DENSO WAVE, public domain, patent rights waived). M1-M4, 11x11
  to 17x17 modules, one finder pattern, 2-module margin, max 35
  numerals. Normal phone camera: NO on Android; yes on iOS 15+
  via Vision. Google ML Kit does not list Micro QR, so the Android
  stock stack cannot read it. Apple's Vision framework supports
  `.microQR` from iOS 15. Whether the stock iOS Camera app itself
  decodes Micro QR was not directly tested, that part is partial.
  Sources: https://www.qrcode.com/en/codes/microqr.html ;
  https://developers.google.com/ml-kit/vision/barcode-scanning ;
  https://nonstrict.eu/wwdcindex/wwdc2021/10041/
- JAB Code (Just Another Barcode): yes, ISO/IEC 23634:2022. Colour
  2D matrix symbology developed by Fraunhofer Institute for Secure
  Information Technology (SIT) for Germany's Federal Office for
  Information Security (BSI). 4 or 8 colours, spec allows up to
  256; LDPC error correction; reference implementation open source
  under LGPL v2.1. Normal phone camera: NO, not with a stock
  camera. It needs the dedicated JAB reader. Fraunhofer's own 2024
  paper notes colour recognition with a smartphone camera is a
  challenge and proposes calibration.
  Sources: https://www.sit.fraunhofer.de/en/news/pressemitteilungen/color-barcode-becomes-iso-standard-217 ;
  https://library.imaging.org/admin/apis/public/api/ist/website/downloadArticle/ei/36/3/MOBMU-312
- SQRC (Secure QR Code): NO, not an ISO standard. DENSO WAVE
  proprietary. A QR Code with a reading-restriction function; looks
  exactly like a normal QR Code; data has a public part and a
  private part. DENSO WAVE is explicit: "This functionality does
  not mean guaranteed securing of coded data." Public part: yes,
  any ordinary QR scanner reads it. Private part: no, only a
  dedicated reader holding the cryptographic key.
  Sources: https://www.qrcode.com/en/codes/sqrc.html ;
  https://www.denso-wave.com/en/system/qr/fundamental/qrcode/sqrc/index.html
- Standard QR, for reference: ISO/IEC 18004:2024, Edition 4. Yes,
  both Google ML Kit and Apple Vision list QR Code. Google ML Kit
  supports only Aztec, Data Matrix, PDF417 and QR Code as 2D
  formats. Source: https://developers.google.com/ml-kit/vision/barcode-scanning

### Quishing, primary advisories and data only

- FBI IC3 FLASH AC-000001-MW, 8 January 2026: "Quishing (QR Code
  Phishing) is a phishing technique in which adversaries embed
  malicious URLs inside QR codes to force victims to pivot from
  their corporate endpoint to a mobile device, bypassing
  traditional email security controls. Tracked by MITRE ATT&CK
  as [T1660]." QR images are delivered as email attachments or
  embedded graphics, evading URL inspection, rewriting and
  sandboxing. Victims are routed through attacker-controlled
  redirectors that fingerprint device/OS/IP/locale/screen size,
  then shown mobile-optimised credential-harvesting pages
  impersonating Microsoft 365, Okta or VPN portals. "Quishing
  operations frequently end with session token theft and replay
  [T1550.004], enabling attackers to bypass multi-factor
  authentication and hijack cloud identities." North Korean Kimsuky
  actors used it in spearphishing in May-June 2025. FBI
  recommendations: educate staff never to scan unsolicited QR
  codes; verify QR sources through secondary means; deploy
  MDM/endpoint security able to analyse QR-linked URLs before
  access; require phishing-resistant MFA; log and monitor activity
  after QR scans; report to the local FBI Cyber Squad or ic3.gov.
  Source: https://www.ic3.gov/CSA/2026/260108.pdf
- Microsoft Security Blog, "Email threat landscape: Q1 2026 trends
  and insights", 30 April 2026: Microsoft Threat Intelligence
  detected about 8.3 billion email-based phishing threats in Q1
  2026. "QR code phishing emerged as the fastest-growing attack
  vector, more than doubling over the period", from 7.6 million in
  January to 18.7 million in March, a 146% increase, reaching "its
  highest monthly volume in at least a year". PDF attachments were
  the dominant delivery method (65% of QR attacks in January, 70%
  in March); QR codes embedded directly in email bodies surged
  336% in March (still only 5% of volume).
  Source: https://www.microsoft.com/en-us/security/blog/2026/04/30/email-threat-landscape-q1-2026-trends-and-insights/
- APWG Phishing Activity Trends Report, 4th Quarter 2025, published
  18 February 2026: APWG observed 853,244 phishing attacks in Q4
  2025 (down 4% from Q3); 3.8 million in 2025 (up from 3.76 million
  in 2024). "During Q4 2025, the use of SMS for phishing rose,
  while the use of QR codes for phishing decreased by 9%." QR Code
  Attacks section (Mimecast data): brands most attacked with QR
  codes in Q4 2025: Walmart 61%, AstraZeneca 23%, Microsoft 4%,
  other 12%. The two datasets measure different things (Microsoft
  counts blocked emails; APWG counts unique phishing sites), so
  the +146% and -9% do not contradict each other.
  Source: https://docs.apwg.org/reports/apwg_trends_report_q4_2025.pdf

## B. Everything NOT verified, and what would settle it

1. QRCodeChimp's exact plan prices and limits. The pricing page was
   opened but its plan grid did not render (only the FAQ). Four
   independent secondary reads all agree (Free $0 / 10 dyn / 1,000
   scans; Starter $6.99/mo annual; Pro $13.99 annual; Ultima $34.99
   annual; Enterprise custom), but that is not a direct
   verification. Settles it: re-opening qrcodechimp.com/pricing in
   a live browser and reading the rendered grid, or the vendor's
   pricing API or page data.
2. Scanova's true prices. The pricing page ($5/$9/$35/$75 per month,
   annual billing) and Scanova's own support article ("Scanova
   Plans": Lite $15/mo or $108/yr, Standard $50/mo or $420/yr, Pro
   $100/mo or $900/yr, plus a $150 one-time Ultra-Lite plan)
   disagree. Settles it: asking Scanova support which is current,
   or a live-browser check of the checkout price.
3. Flowcode Growth price and billing. The pricing page shows "$250 /
   Annual only" with no clear monthly figure; QRCodeKIT's comparison
   says $250/month appears in the page's structured data. Bulk limit
   also conflicts: comparison table says Growth 1,000, help centre
   says 500. Settles it: Flowcode's own help centre or pricing FAQ,
   or a live-browser check of the Growth card and structured data.
4. QRCodeKIT MCP availability. The vendor's ai-info page says the
   MCP is "included on every plan at no extra cost"; a QRCodeKIT
   help article says it is on some paid plans. Settles it:
   QRCodeKIT's help centre MCP article or the MCP docs page.
5. QRCodeChimp SSO availability. The vendor's marketing page says
   "SSO coming soon", its help centre documents Microsoft Entra ID
   / Active Directory integration, and a third-party tool page lists
   SSO as a higher-tier feature. Settles it: QRCodeChimp's
   pricing-page feature comparison or a support answer.
6. QR TIGER GS1 plan tier and bulk limit. The vendor confirms a GS1
   generator exists, but no vendor page states which plan it is on,
   and the "3,000 per batch" bulk figure from the fast pass was not
   on the vendor subscription page (it only says "produce QR codes
   in bulk"). Settles it: QR TIGER's GS1 product page or plan
   comparison, or a signed-in check (Daniel's decision only).
7. Malware and safety checking at QR TIGER, Flowcode, Scanova,
   Bitly and QRCodeChimp. Only Uniqode (malware/phishing URL
   detection, ScanGuard) and QRCodeKIT (PhishLabs, Google Phishing
   Protection API, Amazon Security Team) state a safety-checking
   mechanism on their own pages. For the others nothing was found;
   that may mean it does not exist or is not published. Settles it:
   each vendor's security or trust page or docs.
8. Scanova GS1 support. Not checked on Scanova's own site at all.
   Settles it: scanova.io GS1 page or feature list.
9. ESPR Annex III standards list. The EUR-Lex TXT fetch ends at the
   footnotes; the annex text was not in the copy read. Art. 10 only
   says the carrier and identifier "shall comply with one or more
   of the standards referred to in Annex III, second paragraph, or
   equivalent". Settles it: the Official Journal PDF of Regulation
   (EU) 2024/1781, or the EUR-Lex PDF/HTML view including the
   annexes.
10. ISO/IEC 18004:2024 full text. It is a paid standard (CHF 227).
    Only the foreword and introduction were confirmed (via the iTeh
    redline preview of the final draft). Detailed clauses were not
    read. Settles it: buying the standard, or a library copy.
11. Latest release dates for the open-source libraries.
    qr-code-styling v1.9.2 (11 Apr 2025), Segno 1.6.6 (12 Mar 2025),
    ZXing-C++ latest version, and node-qrcode 1.5.4 are from
    secondary trackers (npm/ecosyste.ms/elestia), not from the
    repos' own release pages, which did not render release dates in
    this pass. Settles it: each repo's Releases page.
12. Whether the stock iOS Camera app decodes Micro QR. Apple Vision
    supports `.microQR` from iOS 15, but the Camera app's own
    behaviour was not tested. Settles it: pointing a real iPhone
    camera at a real Micro QR code.
13. Detergent and toy DPP dates from the fast pass. Still
    unverified; no delegated act for either product group was found
    in this pass. Settles it: the Commission's ESPR working plan or
    delegated acts on EUR-Lex.
14. APWG/Mimecast absolute QR-code count for Q4 2025 (655,673). The
    figure appears in secondary summaries; the APWG PDF's QR section
    is chart-based and the number did not appear in the extracted
    text. The -9% quarter-on-quarter change and the brand shares
    (Walmart 61%, AstraZeneca 23%, Microsoft 4%) ARE verified from
    the PDF itself. Settles it: the APWG Q4 2025 PDF chart data or
    Mimecast's own publication.
15. Uniqode per-plan availability of some features. The pricing
    page's comparison-table checkmark columns did not render
    reliably, so a few rows (e.g. Smart Rules) are only partially
    verified per plan. Settles it: a live-browser read of
    uniqode.com/pricing with the table rendered.
16. Bitly Growth plan details. The pricing-page extraction skipped
    the Growth card; the figures are consistent across Bitly's own
    blog pages but are not pricing-page-verified. Settles it: a
    live-browser read of bitly.com/pages/pricing.

## C. What the primary sources support, and do not support, in the earlier plan

- GS1 first: SUPPORTED as the right priority, but with two
  corrections. Sunrise 2027 is real, the GS1 Digital Link standard
  is real and precisely specified, the battery regulation creates a
  hard 18 Feb 2027 QR deadline, and every serious competitor
  already ships a GS1 product (Uniqode Business+ module, QR TIGER
  GS1 generator, QRCodeChimp GS1, QRCodeKIT GS1 type). But:
  (1) Phase 1's gs1.ts was non-conformant and had to be fixed
  before any push: dates belong in the query string, GTINs must
  be 14-digit; (2) GS1 Digital Link is NOT legally mandated
  anywhere found. The battery regulation mandates ISO/IEC 15459
  (or equivalent), and ESPR points to its Annex III, not to GS1.
  So "GS1-first" is a market-positioning choice, not a compliance
  requirement, and the plan now says so honestly.
- Safety check: SUPPORTED as a real, current threat, NOT as a
  compliance requirement. The threat is large and growing on
  primary data: Microsoft 7.6M to 18.7M QR-phishing detections in
  one quarter (+146%); the FBI's Jan 2026 FLASH documents
  state-sponsored quishing that bypasses MFA via session-token
  theft; APWG counts it as an established, measured attack class.
  But no regulation or standard found requires a QR generator to
  check destination safety, and GS1's own guideline says
  verification "does not do any validation on how or where a 2D
  barcode directs a user". Uniqode and QRCodeKIT are the only
  vendors found that publish a concrete safety mechanism. A safety
  check is therefore a genuine differentiator, not a box to tick,
  and it must be built on a real reputation feed, not claimed from
  nothing.
- Scan-verification gate: PARTIALLY SUPPORTED. GS1's retail
  guideline "highly recommends" verification, and ISO/IEC
  18004:2024's only two changes versus 2015 include adopting
  continuous grading per ISO/IEC 15415 for fixed pattern damage,
  so a verification gate aligns with where the standards are
  going. But there is NO universal numeric grade threshold in the
  battery regulation or ESPR, and the earlier plan's "grade 1.5
  (EN 18220:2026)" claim is unverified and has been dropped. A
  verification gate is good practice backed by GS1 guidance, not
  a legal minimum; the plan must not present it as one.
- MCP server: SUPPORTED as a real 2026 trend, NOT as a
  breakthrough. QRCodeKIT shipped a production MCP server in 2026
  (OAuth 2.1 + PKCE, four scopes, all major AI clients) and
  QRCodeChimp added MCP in Oct 2026; QR TIGER's Professional plan
  includes MCP operations. An MCP server for QRForge is now table
  stakes for AI-era distribution: it is catch-up, not a moat, and
  the plan now says so.
- Headline claims, NOT supported as written:
  * "The open-source QR studio that is GS1 Sunrise 2027 and DPP
    ready": partly true once the GS1 code is fixed; "DPP ready"
    overstates it, because no product group has a DPP obligation
    until its delegated act is adopted, and the DPP's carrier
    standards sit in an Annex III list this research could not
    even locate yet.
  * "Codes never die": false as stated. Dynamic codes depend on
    the redirect service staying up and paid for: QRCodeChimp's
    own FAQ says codes pause when scan limits are hit and that on
    downgrade all codes beyond the last 10 are paused; QRCodeKIT's
    trial codes deactivate when the trial ends without a plan.
    QRForge must be honest about hosting dependence instead.
  * "Become the global standard for QR code": not supported as a
    goal. The standards are owned by ISO, GS1 and DENSO WAVE.
    What QRForge can honestly be is the most standards-faithful,
    best-verified open-source QR studio: a compliant
    implementation, not the standard itself.

## D. Corrections made because of this research

1. src/lib/gs1.ts fixed 1 Dec 2026: GTIN padded to 14 digits;
   key qualifiers in the path in the order 22, 10, 21; dates 11,
   15, 17 and other data attributes in the query string; a new
   consumer product variant field (AI 22); parse reads dates from
   the query string. Tests updated to the conformant form:
   18 GS1 tests.
2. QRForge-2027-PLAN.md corrected: headline claim rewritten;
   grade-1.5 claim dropped; detergent and toy DPP dates dropped;
   "GS1 mandated" corrected to a positioning choice; "codes never
   die" replaced with an honest statement about dynamic-code
   dependence; MCP reframed as catch-up; competitor prices and
   limits replaced with the vendor-page-verified figures above,
   with the unverified ones marked as such.
3. README.md still says GS1 in the feature list; the link form
   there is not specified, so no change was needed there.
4. Nothing has been pushed. Phase 1 stays local until Daniel
   reviews this log.
