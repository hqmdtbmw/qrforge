// How much text a QR code can hold, and a plain warning when it is too
// long. Until now nothing checked this, so a long paste made a code that
// was dense, hard to scan, or failed outright, with no word about it.

export type QrErrorCorrectionLevel = "L" | "M" | "Q" | "H";

// The most bytes a version 40 code holds in byte mode, per error correction
// level. Version 40 is the biggest QR code there is, 177 by 177 modules,
// so these are the hard ceilings for the format. They are the figures from
// the QR capacity tables in ISO/IEC 18004, not guesses. The app renders
// with qr-code-styling, which defaults to level M, and the picker in the
// create form lets the user choose another level, so the check takes the
// level the code is actually made at.
export const BYTE_MODE_CAPACITY: Record<QrErrorCorrectionLevel, number> = {
  L: 2953,
  M: 2331,
  Q: 1663,
  H: 1273,
};

// How many bytes a string takes as UTF-8. A plain letter is 1 byte, an
// accented letter is 2, most emoji are 4, so counting characters would
// lie about what the code has to hold.
export function utf8ByteLength(content: string): number {
  return new TextEncoder().encode(content).length;
}

export function byteModeCapacity(level: QrErrorCorrectionLevel = "M"): number {
  return BYTE_MODE_CAPACITY[level] ?? BYTE_MODE_CAPACITY.M;
}

// True when the content fits in the biggest code at this level. Empty
// content fits, it just makes an empty code, and that is the form's job
// to refuse, not this check's.
export function qrContentFits(content: string, level: QrErrorCorrectionLevel = "M"): boolean {
  return utf8ByteLength(content) <= byteModeCapacity(level);
}

// Plain words for when the content will not fit, or null when it does.
// The number is in there so the person typing can see how far over they
// are instead of guessing.
export function qrTooLongMessage(content: string, level: QrErrorCorrectionLevel = "M"): string | null {
  const bytes = utf8ByteLength(content);
  const capacity = byteModeCapacity(level);
  if (bytes <= capacity) return null;
  return `This is ${bytes.toLocaleString()} bytes, but the most a code at level ${level} holds is ${capacity.toLocaleString()}. It will come out dense and hard to scan, if it scans at all. Shorten it, or switch to a dynamic code and the pattern stays short.`;
}
