# QRForge

A free, open source QR code studio. Make branded QR codes, track every scan, and keep your data yours.

I built this because every QR tool I tried was either ugly, locked behind a paywall, or kept my data. QRForge does the job properly: styled codes, dynamic links you can change after printing, bulk creation, scan analytics, teams and organisations, and a social profile studio. No account needed to try it.

## What it does

- Styled QR codes: colours, shapes, logos, frames, and templates. Export as PNG, SVG or PDF. The SVG download is a proper standalone file now, with the xml declaration and namespace included, and it waits for the code to finish redrawing before saving, so turning on a transparent background no longer hands you a blank file. That one bit me: the old download grabbed the picture before the redraw had finished.
- Print sheet: pick your codes, choose A4 or US Letter and a code size, and print a page of codes with the name under each one. It works with no server at all, and one code can fill a whole page when every table needs the same code. I added a download zip button to the selection toolbar too, so I can grab every code I picked as PNGs in one zip instead of saving them one by one.
- I can sort the codes on the dashboard by newest, oldest, name or most scanned, and the choice I pick is still there when I come back.
- Dynamic QR codes: change the destination any time after printing, without reprinting.
- GS1 Digital Link (new, 1 Dec 2026): build and validate product QR codes for GS1 Sunrise 2027, GTIN with its check digit, batch, serial, production, best before and expiry dates, plus a readiness check. See `src/lib/gs1.ts` and `QRForge-2027-PLAN.md`.
- Every kind of code: URL, WiFi, vCard, text, email, SMS, app store links, and more.
- Bulk creation: upload a list, get a zip of codes. A CSV second column names each code, and so does typing a name after a comma on a pasted line, like `https://example.com, My Site`. The names stick to their lines even if you edit the list or move lines around.
- Scan analytics: scans over time, countries, devices, browsers, and campaigns. I can also download the scans I am looking at as a CSV, straight from the browser, with the date range in the file name.
- Social Studio: a shareable profile page with your links and a vCard download.
- Teams and organisations: roles, shared folders, and shared analytics.
- AI help (optional): Gemini suggests content for vCards and campaigns when you add a key.
- Works offline as a PWA once installed.

## Run it

You need Node.js 20 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:5173. The dev server runs the Express backend with Vite.

To build for production:

```bash
npm run build
npm run preview
```

## Run it without any setup

Clone it, install, run it. That is all. With no Firebase config the app runs in local demo mode: the full studio works and your data stays in your browser. Add your own Firebase project when you want accounts, cloud storage and real analytics.

## Configure it

Copy `.env.example` to `.env.local` and fill in what you use. Every value is optional except the Firebase ones, and those are only needed if you want the cloud backend.

| Variable | What it is for |
| --- | --- |
| `VITE_FIREBASE_API_KEY` | Your Firebase web API key |
| `VITE_FIREBASE_AUTH_DOMAIN` | Your Firebase auth domain |
| `VITE_FIREBASE_PROJECT_ID` | Your Firebase project ID |
| `VITE_FIREBASE_STORAGE_BUCKET` | Your Firebase storage bucket |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Your Firebase sender ID |
| `VITE_FIREBASE_APP_ID` | Your Firebase app ID |
| `VITE_FIREBASE_DATABASE_ID` | Named Firestore database, if you use one |
| `VITE_FIREBASE_VAPID_KEY` | Web push key for notifications |
| `FIREBASE_SERVICE_ACCOUNT` | Minified service account JSON, for the server only |
| `GEMINI_API_KEY` | Gemini key, for the AI features |
| `VITE_PAYSTACK_PUBLIC_KEY` | Paystack public key, for payments |
| `PAYSTACK_SECRET_KEY` | Paystack secret key, server side only |
| `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_PHONE_NUMBER` | SMS, if you use it |
| `RESEND_API_KEY` | Email, if you use it |

Never commit `.env.local`. It is in `.gitignore` for a reason. There is no config file with secrets in this repo, and there never should be.

## Deploy it

The app ships with a `vercel.json`. Connect the repo to Vercel, set the same environment variables there, and deploy. The Express server also runs as a Vercel function through `api/index.ts`.

## What it can't do yet

- Payments only work with Paystack, and only when you add your own keys.
- Push notifications need Firebase Cloud Messaging configured.
- The Python analytics service under `api/python` is optional. The app works without it.
- Long content gets a warning now: if what you paste is too big for the code to hold, I tell you while you type, before the code is made.
- The test suite in `test/` covers the permission rules, the persistent device id, the image sizing maths, the logo checks, type, size, dimensions and shape, including reading an SVG logo's size from the file itself, from its width and height or its viewBox, instead of trusting the size the browser guesses when it loads one, the small helpers in `src/lib`, the AI prompt building and response checks, the bulk forge list, pasted lines and CSV files, which rows are links and which are plain text, repeats, blank lines and the 500 row cap, and how names from a CSV or typed after a comma stay with their line when the list is edited or reordered, and the QR payloads: every type from plain text and WiFi to vCard and the bank codes, SEPA, UPI, Pix, PayNow and PromptPay, with the CRC checked. WiFi names and passwords, vCard fields and event fields escape the characters that would split the payload apart, so a semicolon in a password or a comma in a company name still scans right, and an open network leaves the password field out. Run it with `npm test`. I also cover `optimizeImage` now, with stand-in browser bits for the file reader, the image and the canvas, so the resize, the draw and the jpeg call are all checked, along with every way it can fail. I also fixed the sizing maths behind it: it used to scale by the long side only, so a wide photo could come out taller than the height limit when the two limits were different, and the tests now check a photo against different width and height limits, both ways round. The SVG download helper is covered too: the file gets its declaration and namespace, the shapes survive untouched, and a blank svg is refused instead of being saved. I check the suggestion calls now, the request each one builds and what it does with the reply, and the two wrappers in gemini.ts that make the call: the request is stubbed and the signed-in user is a stand-in, so the token, the post, the unwrapping and the null on a failed request or a failed token fetch are all checked, with no network call and no Firebase project involved. To make that test load at all I had firebase.ts read process.env when import.meta.env is missing under Node, which it is in the test runner, while the browser build still uses import.meta.env as before. The analytics dashboard maths is covered too: the date filter, the daily trend, and the device, browser, operating system, location and hourly counts. The date filter now counts the whole last day, so scans from today show up instead of being dropped after midnight. The CSV download is covered too: commas, quotes and line breaks in a field get quoted properly, an empty list still gives a header, and the file name carries the code name and the date range. I cover the print sheet maths now too: how many codes fit on a page for each size and layout, how the pages split, how long names get cut, and how one code fills a page when you print a sheet of it. I also fixed the App type: picking it used to show no field at all, so the code came out empty and could not be saved, and now it asks for the store link, the same as the Link type does. Pasting a profile link into the Instagram, Twitter or LinkedIn field now keeps the link as it is, instead of gluing it onto the base address, which used to make a dead link. Phone numbers get cleaned up too now: typing +234 813 299 6542 into the WhatsApp, phone or SMS type used to put the spaces and the plus straight into the link, and wa.me does not accept that, so the code scanned to a dead page, and now the number is stripped down to digits first, with the plus kept for a plain call or text, and a WhatsApp code with no message leaves the empty text part off. Links typed without a scheme get https:// put in front of them now, so mdtbmw.com still scans as a link you can tap instead of plain text, and the same goes for an app store link or a file link.

## Contributing

See CONTRIBUTING.md. Short version: fork it, make the change, run the typecheck and the build, open a pull request. Every change gets reviewed by a human.

## License

MIT. See LICENSE.
