import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

/** Needs the Firestore emulator: npx firebase-tools emulators:exec --only firestore --project demo-mutaurosiri "npm run test:rules" */
export default defineConfig({
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  test: { environment: 'node', include: ['tests/rules/*.test.ts'], testTimeout: 20_000, hookTimeout: 40_000 },
});
