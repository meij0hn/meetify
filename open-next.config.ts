import { defineCloudflareConfig } from "@opennextjs/cloudflare";

export default defineCloudflareConfig({
  // Default sudah cukup untuk app ini (tanpa ISR/cache eksternal).
  // Lihat https://opennext.js.org/cloudflare untuk opsi cache R2/D1 dll.
});
