/**
 * Penyimpanan password aman dengan hashing satu arah (scrypt) + salt acak.
 * Memakai node:crypto bawaan (tanpa dependency). Hanya untuk runtime Node
 * (route handler / script seed), bukan edge/middleware.
 *
 * Tambahan "pepper": kunci rahasia dari env (AUTH_SECRET) yang digabung ke
 * salt saat derivasi. Pepper TIDAK ikut tersimpan di DB, jadi kalau hanya DB
 * yang bocor (tanpa env), hash lebih sulit ditembus.
 *
 * Format tersimpan: "scrypt$<saltHex>$<hashHex>"
 */
import { randomBytes, scryptSync, timingSafeEqual } from "crypto";

const KEY_LENGTH = 64;
const PREFIX = "scrypt";

// pepper rahasia — sama dengan kunci tanda tangan session.
const PEPPER = process.env.AUTH_SECRET ?? "meetify-dev-secret-change-me";

/** Derivasi scrypt dengan salt + pepper. */
function derive(plain: string, salt: string, pepper: string): Buffer {
  return scryptSync(plain, salt + pepper, KEY_LENGTH);
}

/** Bandingkan buffer hasil derivasi dengan hash hex secara timing-safe. */
function safeEqual(actual: Buffer, expectedHex: string): boolean {
  const expected = Buffer.from(expectedHex, "hex");
  if (expected.length !== actual.length) return false;
  return timingSafeEqual(expected, actual);
}

/** Hash password plaintext menjadi string siap simpan ke DB (ber-pepper). */
export function hashPassword(plain: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = derive(plain, salt, PEPPER).toString("hex");
  return `${PREFIX}$${salt}$${hash}`;
}

/** Apakah nilai tersimpan sudah dalam format hash kita? */
export function isHashed(stored: string): boolean {
  return typeof stored === "string" && stored.startsWith(`${PREFIX}$`);
}

export type VerifyResult = {
  /** Password cocok. */
  ok: boolean;
  /** Cocok lewat format lama (plaintext / hash tanpa pepper) → sebaiknya di-rehash. */
  needsRehash: boolean;
};

/**
 * Verifikasi password plaintext terhadap nilai tersimpan.
 * Mendukung transisi mulus:
 *  1. hash ber-pepper (format terbaru)
 *  2. hash lama tanpa pepper  → ok + needsRehash
 *  3. plaintext legacy        → ok + needsRehash
 */
export function verifyPassword(plain: string, stored: string): VerifyResult {
  if (!stored) return { ok: false, needsRehash: false };

  if (isHashed(stored)) {
    const [, salt, hash] = stored.split("$");
    if (!salt || !hash) return { ok: false, needsRehash: false };

    // format terbaru: scrypt dengan pepper
    if (safeEqual(derive(plain, salt, PEPPER), hash)) {
      return { ok: true, needsRehash: false };
    }
    // format lama: scrypt tanpa pepper
    if (PEPPER && safeEqual(derive(plain, salt, ""), hash)) {
      return { ok: true, needsRehash: true };
    }
    return { ok: false, needsRehash: false };
  }

  // format paling lama: plaintext legacy
  if (stored === plain) return { ok: true, needsRehash: true };
  return { ok: false, needsRehash: false };
}
