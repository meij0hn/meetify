# Deploy Meetify ke Cloudflare (Workers + D1)

App ini di-deploy sebagai **Cloudflare Worker** memakai adapter
[`@opennextjs/cloudflare`](https://opennext.js.org/cloudflare), dengan database
**Cloudflare D1** (SQLite) menggantikan `better-sqlite3` yang tidak bisa jalan di
runtime Worker.

Ringkasan perubahan dari versi lokal:

- **DB**: `better-sqlite3` → **D1**. Koneksi diambil per-request lewat
  `getDb()` ([src/db/index.ts](../src/db/index.ts)); semua query kini `async`.
- **Password**: `node:crypto` scrypt → **PBKDF2 via Web Crypto**
  ([src/lib/password.ts](../src/lib/password.ts)), Edge/Worker-safe & async.
- **Middleware**: `src/proxy.ts` → `src/middleware.ts` (Edge runtime). Di Next 16
  `proxy.ts` dipaksa Node.js runtime yang tidak didukung Cloudflare.

---

## 0. Prasyarat (sekali saja)

```bash
npm install
npx wrangler login          # buka browser, login akun Cloudflare-mu
```

## 1. Buat database D1 & isi ID-nya

```bash
npx wrangler d1 create meetify-db
```

Salin `database_id` dari output, lalu tempel ke [wrangler.jsonc](../wrangler.jsonc)
menggantikan `REPLACE_WITH_YOUR_D1_DATABASE_ID`.

## 2. Set secret AUTH_SECRET (produksi)

`.dev.vars` hanya untuk lokal. Untuk produksi, simpan sebagai secret Worker:

```bash
npx wrangler secret put AUTH_SECRET
# tempel nilai yang sama seperti di .env.local / .dev.vars
```

> Penting: AUTH_SECRET dipakai sebagai pepper hashing **dan** kunci tanda tangan
> session. Kalau diganti, semua password hasil seed harus di-generate ulang dan
> semua cookie session lama jadi tidak valid.

## 3. Terapkan skema + seed ke D1 remote

```bash
npm run db:migrate:remote     # buat tabel (drizzle/migrations)
npm run db:seed:gen           # generate ulang drizzle/seed.sql (password ter-hash)
npm run db:seed:remote        # masukkan data awal (ruangan, user, booking)
```

## 4. Deploy

```bash
npm run deploy
```

Output akan memberi URL `https://meetify.<subdomain>.workers.dev`.

---

## Akun login awal (dari seed)

| Username         | Password         | Role   |
| ---------------- | ---------------- | ------ |
| `tmj`            | `123`            | admin  |
| `admingrafindo1` | `Grafindo@2026!` | admin  |
| `admingrafindo2` | `Grafindo@2026!` | admin  |
| `booker`         | `Grafindo@2026!` | booker |

---

## Alur kerja sehari-hari

| Perintah                  | Fungsi                                                    |
| ------------------------- | -------------------------------------------------------- |
| `npm run dev`             | Dev Next.js biasa (binding D1 lokal via open-next).       |
| `npm run preview`         | Build + jalankan Worker secara lokal (mirip produksi).    |
| `npm run deploy`          | Build + deploy ke Cloudflare.                             |
| `npm run cf-typegen`      | Regenerasi tipe binding ke `cloudflare-env.d.ts`.         |
| `npm run db:generate`     | Generate migrasi SQL dari `src/db/schema.ts`.             |
| `npm run db:migrate:local`| Terapkan migrasi ke D1 lokal (untuk `preview`/`dev`).     |
| `npm run db:migrate:remote`| Terapkan migrasi ke D1 produksi.                         |
| `npm run db:seed:gen`     | Generate `drizzle/seed.sql` (password di-hash PBKDF2).    |
| `npm run db:seed:local`   | Seed D1 lokal.                                            |
| `npm run db:seed:remote`  | Seed D1 produksi.                                         |

### Pertama kali setup lokal (untuk `preview`)

```bash
npm run db:migrate:local
npm run db:seed:gen
npm run db:seed:local
npm run preview
```

---

## Catatan

- **Ganti schema**: ubah `src/db/schema.ts` → `npm run db:generate` → apply
  migrasi (`db:migrate:local` / `db:migrate:remote`).
- **`database_id`** di `wrangler.jsonc` wajib diisi sebelum `deploy` atau
  `db:*:remote`. Untuk perintah `--local` placeholder masih bisa jalan.
- Login dengan password plaintext legacy masih didukung sekali dan otomatis
  di-rehash ke PBKDF2 saat berhasil login (lihat `verifyPassword`).
