# QRForge: the plan to become the most standards-faithful open-source QR studio

Date: 1 Dec 2026. Status: Phase 1 built and corrected locally, not pushed yet.
Repo: https://github.com/hqmdtbmw/qrforge

Correction note, 1 Dec 2026: the first version of this plan was written
from secondary comparison pages in minutes, and it was wrong in places.
It has been corrected after a primary-source redo (see
QRForge-RESEARCH-LOG-2026-12-01.md). The standards themselves are
owned by ISO, GS1 and DENSO WAVE. QRForge cannot become "the global
standard for QR code". What it can honestly be is the most
standards-faithful, best-verified open-source QR studio: a compliant
implementation, not the standard itself.

## The claim we are building toward

"The open-source QR studio that builds GS1 Digital Links correctly,
verifies every code it makes, and works from any AI assistant.
Static codes are yours forever. Dynamic codes depend on the redirect
service staying up, and we say that plainly instead of promising
that codes never die."

No commercial rival owns that in one product. QR TIGER and Uniqode
ship GS1 Digital Link but are closed and paywalled. The open-source
apps are mostly just a styled-code generator. QRForge already has the
platform: styled QR, dynamic QR, bulk, analytics, teams, Social Studio,
a real API in server.ts, and 275 tests. The gaps are standards depth,
trust, and AI-era distribution, not "can it make a QR code".

## What the research found

Checked 1 Dec 2026 from primary sources only (vendor's own pages,
gs1.org, EUR-Lex, ISO, DENSO WAVE, FBI, Microsoft, APWG). No sign-ins,
no accounts created. Full sourced log:
QRForge-RESEARCH-LOG-2026-12-01.md. Prices change constantly, so
re-verify any price on the vendor site before quoting it or
publishing it. Sixteen items could not be verified from a primary
source and are listed as unverified in that log, including
QRCodeChimp's exact plan prices, Scanova's true prices, Flowcode
Growth billing, and QR TIGER's GS1 plan tier.

Leaders and what they prove, each verified on the vendor's own site:

- Uniqode (ex Beaconstac): Essential $9/mo billed yearly, Core $49,
  Plus $99, Business+ custom. ScanGuard malware and phishing URL
  detection, Smart Rules, API up to 100 req/s, bulk up to 10,000 per
  batch on Business+. GS1 Digital Links are a Business+ module.
  SSO add-on $500/yr, custom domain add-on $500/yr on Plus.
- QR TIGER: Freemium lifetime, 3 dynamic codes with 500 scans each.
  Regular $7, Advanced $16, Premium $37, Professional $89, all
  billed annually. A GS1 Digital Link generator exists, but no vendor
  page states which plan it is on. That is unverified.
- Flowcode: Free $0 (2 Flowcodes, 500 scans), Pro Plus $25/mo billed
  annually, Growth $250 "Annual only", Growth Plus usage-based.
  Smart routing, video QR, webhooks, email report scheduling.
- QRCodeChimp: plan prices unverified, the pricing grid did not
  render. MCP integration added Oct 2026. GS1 Digital Link with
  custom Application Identifiers, NFC business cards.
- Scanova: pricing page says Basic $5, Lite $9, Standard $35, Pro
  $75 per month billed annually, but Scanova's own support article
  disagrees. True prices unverified. Bot traffic filtering on all
  plans, QR Code Health Center, conditional redirection.
- QRCodeKIT: Free $0 (2 dynamic codes), Starter $20/mo, Pro $50/mo,
  Enterprise $150/mo, all billed annually. MCP server at
  mcp.v2.qrcodekit.com, OAuth 2.1, "included on every plan at no
  extra cost" on its AI page, though a help article disagrees, so
  that is unverified. Threat protection via PhishLabs, Google
  Phishing Protection API and Amazon Security Team.
- Bitly: Free $0 with ads, Core $10/mo, Premium $199/mo, annual
  only. No GS1 support found on Bitly's pages, no malware checking
  claimed on the pricing page.

Open source: the encoder is a commodity. qr-code-styling, node-qrcode,
Segno, ZXing-C++ all pick the same symbol for the same payload.
Differentiation is renderer, styling, symbology breadth,
decode-verification, and the platform around it. QRForge should not
rebuild an encoder. It should own the platform layer.

## The next ten years, fact versus hype

Real and shipping, build for these first:

1. GS1 Sunrise 2027. The initial goal is for retail point-of-sale
   scanning to be globally capable of reading a GTIN from both
   linear and 2D barcodes by the end of 2027. It is a voluntary
   transition, not a law and not a switch-off. Linear barcodes
   coexist for as long as there are uses for them. GS1 Digital Link
   is not legally mandated anywhere found: the battery regulation
   mandates ISO/IEC 15459 or equivalent for the identifier. So
   GS1-first is a market positioning choice, not a compliance
   requirement.
2. EU Digital Product Passport. Framework Regulation (EU) 2024/1781,
   in force since 18 July 2024. It sets no DPP obligation for any
   product by itself; each product group needs its own delegated
   act. First hard deadline 18 Feb 2027: battery passport, for LMT,
   industrial above 2 kWh and EV batteries, accessed via a QR code
   under Regulation (EU) 2023/1542 Art. 77. No delegated act for
   any other product group had been found by 1 Dec 2026, so
   detergent and toy dates from the first draft are dropped as
   unverified. No numeric print grade is stated in the battery
   regulation, so the "grade 1.5 (EN 18220:2026)" claim from the
   first draft is dropped too.
3. ISO/IEC 18004:2024, the QR spec itself, 4th edition, Aug 2024.
   Only two main changes versus 2015: continuous grading per
   ISO/IEC 15415 for fixed pattern damage, and clarification of
   the reference decoding algorithm. Full text is paid, CHF 227,
   and was not read. The actionable part is print verification,
   not encoding.
4. AI artistic QR. Stable Diffusion plus ControlNet, error
   correction H, mandatory automated decode check before shipping.
   About half of early generations look great and do not scan.
   This claim still rests on secondary sources and needs a primary
   check before it is built on.
5. Quishing (QR phishing). Verified from primary sources: FBI
   IC3 FLASH, 8 Jan 2026, documents state-sponsored quishing that
   bypasses MFA through session token theft. Microsoft, Q1 2026:
   QR phishing detections rose from 7.6 million in January to
   18.7 million in March, up 146%. APWG Q4 2025: QR phishing use
   fell 9% quarter on quarter, a different measure, site counts
   not blocked emails. No regulation found requires a generator
   to check destination safety. It is a genuine differentiator,
   not a compliance box.
6. MCP, AI-assistant native QR. QRCodeKIT shipped a production MCP
   server in 2026 and QRCodeChimp added MCP in Oct 2026. An MCP
   server for QRForge is now catch-up for AI-era distribution,
   not a breakthrough and not a moat.
7. Verifiable credentials via QR. OpenID4VCI 1.0, W3C credentials
   and mobile driving licences delivered as QR. EU digital identity
   wallets from end of 2026, acceptance from 2027. Small, cheap,
   standards-based. This still needs a primary-source check.
8. rMQR, Micro QR, JAB Code, SQRC. Verified: rMQR is ISO/IEC
   23941:2022 and JAB Code is ISO/IEC 23634:2022, both real, but
   no normal phone camera reads either. Micro QR is in ISO/IEC
   18004, Android stock cameras do not read it, iOS 15+ Vision
   supports it, whether the stock iOS Camera app does is
   unverified. SQRC is DENSO WAVE proprietary, not an ISO
   standard; any scanner reads its public part, only a dedicated
   reader reads the private part. Industrial or niche only.
   Never a consumer code.

Hype, do not bet the roadmap on these:

- A brand-new symbology replacing QR. No evidence. The base ISO QR
  stays the consumer default because every camera reads it.
  Evolution happens in payloads and verification, not symbology.
- Animated or video QR. Breaks most phone decoders and print.
- Executable QR, scripts inside the code. A security nightmare,
  directly against the verified and safe positioning.
- Blockchain-verified QR as a core feature. No standard, no readers.
  A signed payload (JWS in the URL) does the anti-counterfeit story
  without a chain.
- NFC as a QR replacement. A complement at most, for business cards.
  QR wins on cost, distance and universality.
- Chasing SOC 2 or HIPAA early. Months of audit and process cost,
  not a feature. Build the features enterprises need first, certify
  when revenue justifies it.

## The phases

### Phase 1: Trust and Standards (built locally, corrected 1 Dec 2026)

- GS1 Digital Link builder and validator, new file src/lib/gs1.ts,
  following GS1 Digital Link URI Syntax Release 1.4.1: GTIN padded
  to 14 digits, key qualifiers in the path in the order 22 consumer
  product variant, 10 batch, 21 serial, and dates 11 production,
  15 best before, 17 expiry as query attributes, never in the path.
  Parsing back, GS1 date validation, and a Sunrise 2027 readiness
  check. 18 tests. The first version of this file put dates in the
  path and used unpadded GTINs. That was non-conformant and was
  fixed after the primary research. It must not be presented as
  correct until Daniel reviews the research log.
- API docs fixed to match the real server. ApiDocs.tsx was showing
  /api/qrcodes with an X-API-Key header and a /analytics endpoint
  that does not exist. The real API is /api/v1/qrcodes with a Firebase
  Bearer token, and the single-code GET returns the scan stats.
  The docs now say that. The X-API-Key verify endpoint exists but
  does not authorise the QR endpoints yet, that is a Phase 2 fix.
- Verified: 275 tests pass (was 257), typecheck clean, build passes.

Still to wire in Phase 1: a GS1 type in the Create QR form, using
buildGs1DigitalLink, plus a DPP-ready template (GS1 link plus a
resolver page). The grade check that was planned here is dropped:
no numeric grade threshold was found in the battery regulation or
ESPR, so it must not be presented as a legal minimum. That is the
next build step, not a new decision.

### Phase 2: Safety and verification (the trust release)

- Destination safety check at creation: Google Safe Browsing, block
  known-bad URLs, show the domain on the redirect interstitial,
  verified-code badge. Effort: small to medium.
- Scan-verification gate, "will it scan?": decode every generated
  code server-side with ZXing or ZBar, contrast and quiet-zone and
  size or distance check, ISO 15415 style grade estimate, warn or
  block on fail. GS1's retail guideline highly recommends
  verification, and ISO/IEC 18004:2024 adopted continuous grading
  per ISO/IEC 15415, so this is good practice backed by guidance,
  not a legal minimum. Do not present any grade number as a legal
  threshold. Effort: medium.
- Accept API keys in verifyAuth, so the documented X-API-Key flow
  actually works, plus webhooks on scan. Effort: medium.
- Smart Rules and conditional redirect: one code, different URL by
  time, device, country, language. Effort: medium.
- Password, expiry, scan limit, pause and schedule on any dynamic
  code. Effort: small to medium.

### Phase 3: AI-era distribution

- MCP server: Claude, ChatGPT and Cursor create, list, edit and
  delete codes and read scans in plain language. Effort: medium.
  This is catch-up now, QRCodeKIT and QRCodeChimp already ship it,
  not a breakthrough.
- AI-art QR with the scan check from Phase 2 as a hard gate, no
  download until the code decodes. Effort: medium to large, needs a
  hosted image model.
- OID4VCI credential-offer QR type, openid-credential-offer://
  payloads. Effort: small.
- Conversational QR, an AI assistant inside the scan. Phase 3 at
  the earliest, after MCP and the API exist. Hosted LLM, abuse and
  cost risk, do not build it first.

### Phase 4: Platform parity (match the leaders, then pass them)

- UTM builder, GA4 and GTM native, retargeting pixels. Small to medium.
- Landing pages, menus, forms, coupons, event tickets behind a code.
  Social Studio is the seed, extend it. Large.
- Analytics depth: unique scans, scan map, bot and preview filtering,
  language and referrer, scheduled PDF and email reports. Medium.
- A/B testing and app-store smart redirect, one code to App Store
  on iOS and Play on Android. Small to medium.
- White-label and agency mode: branded dashboard and redirect
  domain, sub-accounts, client scan reports. Finish the custom
  domain wizard, it exists as UI today. Medium to large.
- Bulk beyond the 500-row cap, API-driven batches, 1,000 to 5,000
  per batch. Small to medium.
- Performance: the main JS bundle is 1.4 MB, 382 KB gzipped. Split
  the admin, analytics and Social Studio routes out of the first
  load. The build warns about it today.
- Team business cards at scale, NFC-ready profiles. Medium to large.
- Compliance features first: SSO, MFA, RBAC audit log, data
  residency, privacy-first analytics mode. Certification later.

Suggested order: GS1, safety, verify-gate (one Trust and Standards
release) then MCP, then smart rules and gating, then AI-art, then
API and webhooks, then landing pages.

## What still needs Daniel

1. Push Phase 1 to GitHub? Local only right now. Say the word and
   it goes up as a normal commit, human-written message, no force
   push, no history rewrite.
2. Sign-ups. Most competitor features were verified from public
   pages. A sign-up is only needed to see inside paid features.
   Short list, pick which ones, and only those get an account with
   Daniel's Gmail: Uniqode, QR TIGER, Flowcode, QRCodeChimp,
   Scanova, QRCodeKIT. No account has been created yet.
3. A live deployment to test dynamic codes end to end. The app has
   a Vercel config, but no live deployment was verified in this pass.
   Firebase keys are needed for the cloud backend; without them it
   runs in local demo mode.
4. The GS1 form: which domain should the example use, and should
   the DPP template target batteries first (18 Feb 2027 deadline)
   or general products?

## What we will not build

SQRC (proprietary decoder), rMQR or JAB as consumer features,
a new symbology to replace QR, animated QR, executable QR,
blockchain provenance as a core feature, SOC 2 or HIPAA before
there is revenue to justify it, NFC as a QR replacement.

## Promise to keep, stated honestly

Static codes are yours forever: they carry their own content and
need no service. Dynamic codes depend on the redirect service
staying up, and on the plan that pays for it. Competitors pause
or deactivate dynamic codes when trials end or limits are hit.
QRForge will not hide that dependence. It will state it in the
README and in the product, and it will never claim that a dynamic
code can outlive its service.
