/**
 * Session sederhana berbasis cookie ber-tanda-tangan (HMAC-SHA256).
 * File ini sengaja "murni" (tanpa next/headers atau better-sqlite3) agar
 * aman diimpor dari middleware (edge runtime) maupun route handler (node).
 */

export type UserRole = "admin" | "booker";

export type SessionUser = {
  uid: number;
  name: string;
  email: string;
  role: UserRole;
};

export const SESSION_COOKIE = "meetify_session";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 hari

const SECRET = process.env.AUTH_SECRET ?? "meetify-dev-secret-change-me";

const enc = new TextEncoder();
const dec = new TextDecoder();

export function b64urlEncode(bytes: Uint8Array): string {
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function b64urlDecode(str: string): Uint8Array {
  const norm = str.replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(norm);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

/** HMAC-SHA256 atas `payload`, dikembalikan sebagai b64url string. */
export async function hmac(payload: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(SECRET),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(payload));
  return b64urlEncode(new Uint8Array(sig));
}

export async function signSession(user: SessionUser): Promise<string> {
  const payload = b64urlEncode(enc.encode(JSON.stringify(user)));
  const sig = await hmac(payload);
  return `${payload}.${sig}`;
}

export async function verifySession(
  token: string | undefined | null,
): Promise<SessionUser | null> {
  if (!token) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;
  // verifikasi tanda tangan agar cookie tidak bisa dipalsukan
  if ((await hmac(payload)) !== sig) return null;
  try {
    return JSON.parse(dec.decode(b64urlDecode(payload))) as SessionUser;
  } catch {
    return null;
  }
}