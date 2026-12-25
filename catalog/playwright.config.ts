import { defineConfig } from "@playwright/test";

// Smoke-тести ганяються по продакшн-білду (out/ (scripts/serve-out.mjs)), не dev-серверу:
// перевіряємо саме ті артефакти, що поїдуть на хостинг.
export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  // На GitHub — одна повторна спроба: випадковий збій не має блокувати публікацію (Р-55).
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"]],
  use: {
    baseURL: "http://127.0.0.1:4321",
  },
  webServer: {
    command: "npm run preview",
    url: "http://127.0.0.1:4321",
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
  },
});
