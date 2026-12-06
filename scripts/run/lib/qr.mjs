/**
 * QR-code detection for listing photos. Agencies often put a Zalo/WhatsApp QR
 * poster in a post; such images must never appear on a listing.
 * Pure JS (jsQR), runs on the decoded pixels; no network, no API cost.
 */
import sharp from "sharp";
import jsQR from "jsqr";

const PASSES = [900, 1600]; // longest side in px; the larger pass finds small QR codes

/** True if a decodable QR code is visible anywhere in the image. */
export async function hasQrCode(buffer) {
  for (const side of PASSES) {
    const { data, info } = await sharp(buffer)
      .rotate()
      .resize({ width: side, height: side, fit: "inside", withoutEnlargement: true })
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    const hit = jsQR(new Uint8ClampedArray(data), info.width, info.height, { inversionAttempts: "attemptBoth" });
    if (hit && hit.data) return true;
  }
  return false;
}
