import { execFileSync } from 'node:child_process';
import { defineConfig } from '@playwright/test';

// 接続先とキーは、起動中の手元の Supabase から取る。本番には接続しない
const status = execFileSync('npx', ['supabase', 'status', '-o', 'env'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
const read = (name: string) => {
  const value = status.match(new RegExp(`^${name}="?([^"\\n]+)`, 'm'))?.[1];
  if (!value) throw new Error('手元の Supabase が見つかりません。npx supabase start を実行してください');
  return value;
};
process.env.E2E_SUPABASE_URL = read('API_URL');
process.env.E2E_ANON_KEY = read('ANON_KEY');
process.env.E2E_SERVICE_ROLE_KEY = read('SERVICE_ROLE_KEY');

const PORT = 5174; // 普段の開発サーバー(5173)とは分ける

export default defineConfig({
  testDir: 'e2e',
  workers: 1,
  use: { baseURL: `http://localhost:${PORT}` },
  webServer: {
    command: `npm run dev -- --port ${PORT} --strictPort --bypass-lock`,
    url: `http://localhost:${PORT}`,
    // テスト専用のユーザーを使う(手で付けた★は、消さない)
    env: {
      VITE_SUPABASE_URL: process.env.E2E_SUPABASE_URL,
      VITE_SUPABASE_ANON_KEY: process.env.E2E_ANON_KEY,
      VITE_TEST_EMAIL: 'e2e-a@example.com,e2e-b@example.com',
      VITE_TEST_PASSWORD: 'local-test-password',
    },
  },
});
