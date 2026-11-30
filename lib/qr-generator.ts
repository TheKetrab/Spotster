/** Talks to qr.io (see arch.jpg). Empty layer for now — no request wiring yet. */
export interface QrGenerator {
  /** Returns a QR image URL encoding `value`. */
  generateQr(value: string): Promise<string>;
}

// ponytail: uses free api.qrserver.com endpoint, swap for real qr.io API call once key handling lands
export class NullQrGenerator implements QrGenerator {
  async generateQr(value: string): Promise<string> {
    return `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(value)}`;
  }
}
