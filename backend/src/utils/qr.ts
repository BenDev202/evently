import QRCode from "qrcode";

/**
 * Creates a QR code (as a PNG data URL) for an opaque ticket reference or a
 * secure verification URL. Never put personal data in the payload.
 * Ticket validity is always checked against the database, not the QR code.
 */
export const generateQrDataUrl = (payload: string): Promise<string> =>
  QRCode.toDataURL(payload);
