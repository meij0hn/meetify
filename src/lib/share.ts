/**
 * Token "share" bertanda-tangan (HMAC-SHA256) untuk halaman publik timeline.
 * Tidak perlu tabel DB: payload menyimpan tanggal & waktu kadaluarsa, lalu
 * ditandatangani agar tidak bisa dipalsukan. Edge-safe (Web Crypto) sehingga
 * aman dipakai dari middleware maupun route handler.
 */

import { b64urlDecode, b64urlEncode, hmac } from "./session";

export type SharePayload = {
  /** tanggal timeline yang dibagikan, format YYYY-MM-DD */
  date: string;
  /** waktu kadaluarsa (epoch ms) */
  exp: number;
};

/** masa berlaku link share: 1 hari */
export const SHARE_MAX_AGE_MS = 24 * 60 * 60 * 1000;

const enc = new TextEncoder();
const dec = new TextDecoder();

export async function signShareToken(payload: SharePayload): Promise<string> {
  const body = b64urlEncode(enc.encode(JSON.stringify(payload)));
  const sig = await hmac(body);
  return `${body}.${sig}`;
}

export async function verifyShareToken(
  token: string | undefined | null,
): Promise<SharePayload | null> {
  if (!token) return null;
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  if ((await hmac(body)) !== sig) return null;
  try {
    const payload = JSON.parse(dec.decode(b64urlDecode(body))) as SharePayload;
    if (typeof payload.exp !== "number" || payload.exp < Date.now()) return null;
    if (typeof payload.date !== "string") return null;
    return payload;
  } catch {
    return null;
  }
}
