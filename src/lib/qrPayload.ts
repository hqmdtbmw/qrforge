// The text that actually goes into the QR code, for every type the app
// supports. This used to live inside CreateQRModal, mixed in with the
// form state. It is pure string building, so it lives here now where the
// test suite can reach it without a browser.

import type { QRType } from "../constants/qrTypes";
import { crc16 } from "./utils";

// Every field the form can hold. They are all optional here because the
// tests pass just the ones a case needs, and the form fills in the rest
// with its own defaults before it calls this.
export interface QrFields {
  [key: string]: any;
  text?: string;
  url?: string;
  phone?: string;
  message?: string;
  email?: string;
  subject?: string;
  body?: string;
  ssid?: string;
  password?: string;
  encryption?: string;
  firstName?: string;
  lastName?: string;
  org?: string;
  title?: string;
  jobTitle?: string;
  website?: string;
  address?: string;
  notes?: string;
  eventTitle?: string;
  location?: string;
  description?: string;
  amount?: string;
  currency?: string;
  bankStandard?: string;
  bankName?: string;
  bankAccount?: string;
  bankIban?: string;
  bankBic?: string;
  bankUpiId?: string;
  bankPixKey?: string;
  bankPaynowProxyType?: string;
  bankPaynowProxy?: string;
  bankPromptpayProxyType?: string;
  bankPromptpayProxy?: string;
  bankReference?: string;
  bankCity?: string;
  nqrPayload?: string;
  fileUrl?: string;
  profileName?: string;
  socialLinks?: unknown;
  menuItems?: unknown;
  flowSteps?: unknown;
}

// Pix static QR code (BRCode, the EMVCo format Brazilian banks scan).
// Built field by field: 00 is the format marker, 26 holds the Pix key,
// 52 to 62 are the merchant details, and 63 is the CRC16 checksum over
// everything before it.
export function buildPixPayload(fields: QrFields): string {
  const pixKey = fields.bankPixKey || "";
  const name = (fields.bankName || "QRForge").substring(0, 25).toUpperCase();
  const city = (fields.bankCity || "CITY").substring(0, 15).toUpperCase();
  const amount = fields.amount ? parseFloat(fields.amount).toFixed(2) : "0.00";

  let payload = "000201";
  payload += "26" + (22 + pixKey.length).toString().padStart(2, "0");
  payload += "0014BR.GOV.BCB.PIX";
  payload += "01" + pixKey.length.toString().padStart(2, "0") + pixKey;
  payload += "52040000";
  payload += "5303986";
  if (parseFloat(amount) > 0) {
    payload += "54" + amount.length.toString().padStart(2, "0") + amount;
  }
  payload += "5802BR";
  payload += "59" + name.length.toString().padStart(2, "0") + name;
  payload += "60" + city.length.toString().padStart(2, "0") + city;
  payload += "62070503***";
  payload += "6304";

  return payload + crc16(payload);
}

// PayNow static QR code (Singapore, EMVCo format like Pix). Field 26 holds
// the proxy: 00 is the SG.PAYNOW marker, 01 is the proxy type (0 mobile,
// 1 NRIC/FIN, 2 UEN, 3 virtual payment address), 02 is the proxy value,
// and 03 says the amount is fixed. 53 is the SGD currency code 702.
export function buildPaynowPayload(fields: QrFields): string {
  const proxy = (fields.bankPaynowProxy || "").replace(/\s+/g, "");
  const proxyType = fields.bankPaynowProxyType || "0";
  const name = (fields.bankName || "QRForge").substring(0, 25).toUpperCase();
  const city = (fields.bankCity || "SINGAPORE").substring(0, 15).toUpperCase();
  const amount = fields.amount ? parseFloat(fields.amount).toFixed(2) : "0.00";

  const accountInfo =
    "0009SG.PAYNOW" +
    "0101" + proxyType +
    "02" + proxy.length.toString().padStart(2, "0") + proxy +
    "03010";
  let payload = "000201010211";
  payload += "26" + accountInfo.length.toString().padStart(2, "0") + accountInfo;
  payload += "52040000";
  payload += "5303702";
  if (parseFloat(amount) > 0) {
    payload += "54" + amount.length.toString().padStart(2, "0") + amount;
  }
  payload += "5802SG";
  payload += "59" + name.length.toString().padStart(2, "0") + name;
  payload += "60" + city.length.toString().padStart(2, "0") + city;
  payload += "6304";

  return payload + crc16(payload);
}

// PromptPay static QR code (Thailand, EMVCo format like Pix). Field 29
// holds the proxy: 00 is the PromptPay application id, 01 is the proxy
// type (01 mobile, 02 national id, 03 e-wallet, 04 bank account), and 02
// is the proxy value. A mobile number is stored as 0066 plus the number
// without its leading zero, 13 digits in total. 53 is the THB code 764.
export function buildPromptpayPayload(fields: QrFields): string {
  const digits = (fields.bankPromptpayProxy || "").replace(/\D/g, "");
  const proxyType = fields.bankPromptpayProxyType || "01";
  const proxy = proxyType === "01" ? "0066" + digits.replace(/^0/, "") : digits;
  const name = (fields.bankName || "QRForge").substring(0, 25).toUpperCase();
  const city = (fields.bankCity || "BANGKOK").substring(0, 15).toUpperCase();
  const amount = fields.amount ? parseFloat(fields.amount).toFixed(2) : "0.00";

  const accountInfo =
    "0016A000000677010111" +
    "0102" + proxyType +
    "02" + proxy.length.toString().padStart(2, "0") + proxy;
  let payload = "000201010211";
  payload += "29" + accountInfo.length.toString().padStart(2, "0") + accountInfo;
  payload += "52040000";
  payload += "5303764";
  if (parseFloat(amount) > 0) {
    payload += "54" + amount.length.toString().padStart(2, "0") + amount;
  }
  payload += "5802TH";
  payload += "59" + name.length.toString().padStart(2, "0") + name;
  payload += "60" + city.length.toString().padStart(2, "0") + city;
  payload += "6304";

  return payload + crc16(payload);
}

// A WiFi network name or password can hold the very characters that
// split the WIFI payload apart, a semicolon ends a field and a colon
// ends the type, so they have to be escaped with a backslash. Without
// this a password like "p;ss" scans as a password of "p" and the rest
// of the code is garbage the phone ignores.
export function escapeWifiValue(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/:/g, "\\:")
    .replace(/"/g, '\\"');
}

// vCard and iCalendar text values use the same escaping: a backslash
// first, then a real line break becomes the two characters backslash
// and n, then commas and semicolons, which are field separators in
// both formats. Without this an org like "HeyTek, Ltd" or an address
// with a comma in it breaks the contact or the event when it is read
// back. A colon needs no escaping here.
export function escapeVcardValue(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\r\n?/g, "\\n")
    .replace(/\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

// People copy a profile link out of the app as often as they type a
// handle, so a pasted link has to survive untouched. Before this the
// social cases just glued the text onto the base URL, so pasting
// https://instagram.com/mdtbmw gave back
// https://instagram.com/https://instagram.com/mdtbmw, a dead link.
// A bare domain like instagram.com/mdtbmw gets its scheme back, and
// a plain handle still gets the base in front of it.
export function socialProfileUrl(base: string, raw: string): string {
  const value = (raw || "").trim().replace(/^@+/, "");
  if (!value) return base;
  if (/^https?:\/\//i.test(value)) return value;
  if (value.toLowerCase().startsWith("www.")) return `https://${value}`;
  const host = base.replace(/^https?:\/\//i, "");
  if (value === host || value.startsWith(`${host}/`)) return `https://${value}`;
  return `${base}/${value}`;
}

// A phone number typed the way people write it, with a plus, spaces,
// dashes, dots or brackets, is not what a link wants. wa.me only takes
// digits, and a tel: or SMSTO: link breaks on some phones when it holds
// spaces or brackets. So the number is cleaned up before it goes into
// the code. A leading plus stays for a plain call or text, and wa.me
// drops it too, because it wants digits only.
// A link typed as mdtbmw.com has no scheme, and most phone cameras
// read a scheme-less code as plain text, not a link you can tap. So a
// bare address gets https:// put in front of it before it goes into
// the code. A link that already has a scheme is left alone, and text
// with spaces in it is not a link at all, so it is left alone too.
export function normalizeUrl(value: string): string {
  const trimmed = (value || "").trim();
  if (!trimmed) return "";
  if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed)) return trimmed;
  if (/\s/.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function normalizePhoneNumber(value: string): string {
  const trimmed = (value || "").trim();
  const plus = trimmed.startsWith("+") ? "+" : "";
  return plus + trimmed.replace(/[^0-9]/g, "");
}

export function digitsOnlyPhoneNumber(value: string): string {
  return (value || "").replace(/[^0-9]/g, "");
}

export function buildQrPayload(qrType: QRType, fields: QrFields): string {
  switch (qrType) {
    case "text":
      return fields.text || "";
    case "link":
      return normalizeUrl(fields.url || "");
    case "app":
      // An app code is just the store link, there is no special scheme
      // for it. The form asks for the App Store or Play Store URL, and
      // this hands it back as the code, the same as a plain link.
      return normalizeUrl(fields.url || "");
    case "phone":
      return `tel:${normalizePhoneNumber(fields.phone || "")}`;
    case "sms":
      return `SMSTO:${normalizePhoneNumber(fields.phone || "")}:${fields.message || ""}`;
    case "email":
      return `mailto:${fields.email || ""}?subject=${encodeURIComponent(fields.subject || "")}&body=${encodeURIComponent(fields.body || "")}`;
    case "wifi": {
      const encryption = fields.encryption || "";
      const ssid = escapeWifiValue(fields.ssid || "");
      const password = escapeWifiValue(fields.password || "");
      // An open network has no password field at all. Sending an empty
      // P: field is harmless on most phones, but leaving it out is what
      // the format asks for.
      const passPart = encryption.toLowerCase() === "nopass" ? "" : `P:${password};`;
      return `WIFI:T:${encryption};S:${ssid};${passPart};`;
    }
    case "whatsapp": {
      const number = digitsOnlyPhoneNumber(fields.phone || "");
      const message = fields.message || "";
      // wa.me wants the number as digits only, no plus, no spaces. A
      // number typed as +234 813 299 6542 used to go straight into the
      // link and scan to a dead page. And with no message there is no
      // reason to leave an empty ?text= on the end.
      return message
        ? `https://wa.me/${number}?text=${encodeURIComponent(message)}`
        : `https://wa.me/${number}`;
    }
    case "instagram":
      return socialProfileUrl("https://instagram.com", fields.text || "");
    case "twitter":
      return socialProfileUrl("https://twitter.com", fields.text || "");
    case "linkedin":
      return socialProfileUrl("https://linkedin.com/in", fields.text || "");
    case "vcard":
      return `BEGIN:VCARD\\nVERSION:3.0\\nN:${escapeVcardValue(fields.lastName || "")};${escapeVcardValue(fields.firstName || "")}\\nORG:${escapeVcardValue(fields.org || "")}\\nTITLE:${escapeVcardValue(fields.jobTitle || fields.title || "")}\\nEMAIL:${escapeVcardValue(fields.email || "")}\\nTEL:${escapeVcardValue(fields.phone || "")}\\nURL:${escapeVcardValue(fields.website || "")}\\nADR:;;${escapeVcardValue(fields.address || "")}\\nNOTE:${escapeVcardValue(fields.notes || "")}\\nEND:VCARD`;
    case "social":
      return JSON.stringify({ type: "social", profileName: fields.profileName, links: fields.socialLinks });
    case "file":
      return normalizeUrl(fields.fileUrl || "");
    case "event":
      return `BEGIN:VEVENT\\nSUMMARY:${escapeVcardValue(fields.eventTitle || "")}\\nLOCATION:${escapeVcardValue(fields.location || "")}\\nDESCRIPTION:${escapeVcardValue(fields.description || "")}\\nEND:VEVENT`;
    case "crypto":
      return `${(fields.currency || "BTC").toLowerCase()}:${fields.address || ""}?amount=${fields.amount || ""}`;
    case "bank": {
      if (fields.bankStandard === "sepa") {
        // SEPA Credit Transfer (SCT) format
        return `BCD\\n001\\n1\\nSCT\\n${fields.bankBic || ""}\\n${fields.bankName || ""}\\n${fields.bankIban || ""}\\nEUR${fields.amount || "0.00"}\\n\\n${fields.bankReference || ""}`;
      }
      if (fields.bankStandard === "upi") {
        return `upi://pay?pa=${fields.bankUpiId || ""}&pn=${encodeURIComponent(fields.bankName || "")}&am=${fields.amount || ""}&cu=INR&tn=${encodeURIComponent(fields.bankReference || "")}`;
      }
      if (fields.bankStandard === "pix") {
        return buildPixPayload(fields);
      }
      if (fields.bankStandard === "paynow") {
        return buildPaynowPayload(fields);
      }
      if (fields.bankStandard === "promptpay") {
        return buildPromptpayPayload(fields);
      }
      if (fields.bankStandard === "nqr") {
        return fields.nqrPayload || `nqr://pay?acc=${fields.bankAccount || ""}&bank=${fields.bankName || ""}&name=${encodeURIComponent(fields.bankName || "")}&am=${fields.amount || ""}`;
      }
      return `Bank: ${fields.bankName || ""}\\nAccount: ${fields.bankAccount || ""}\\nAmount: ${fields.amount || ""} ${fields.currency || ""}\\nRef: ${fields.bankReference || ""}`;
    }
    case "menu":
      return JSON.stringify({ type: "menu", items: fields.menuItems });
    case "flow":
      return JSON.stringify({ type: "flow", steps: fields.flowSteps });
    default:
      return fields.text || fields.url || "";
  }
}
