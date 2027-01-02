// 手元の Supabase に、開発用のデータを入れる(テストユーザーと apis)。何度実行してもよい。
//
// 使い方: npm run seed
// ユーザーを増やすには、.env.local の VITE_TEST_EMAIL にカンマ区切りで足す。
import { execFileSync } from 'node:child_process';
import { createClient } from '@supabase/supabase-js';

try { process.loadEnvFile('.env.local'); } catch { /* 無ければ既定値を使う */ }

const emails = (process.env.VITE_TEST_EMAIL || 'test@example.com,userb@example.com')
  .split(',').map((s) => s.trim()).filter(Boolean);
const password = process.env.VITE_TEST_PASSWORD || 'local-test-password';

// 接続先とキーは、起動中の手元の Supabase から取る。本番には接続しない
const status = execFileSync('npx', ['supabase', 'status', '-o', 'env'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
const read = (name) => status.match(new RegExp(`^${name}="?([^"\\n]+)`, 'm'))?.[1];
const url = read('API_URL');
const serviceKey = read('SERVICE_ROLE_KEY');
if (!url || !serviceKey) throw new Error('手元の Supabase が見つかりません。npx supabase start を実行してください');

const supabase = createClient(url, serviceKey, { auth: { persistSession: false } });

for (const email of emails) {
  const { error } = await supabase.auth.admin.createUser({ email, password, email_confirm: true });
  if (error && error.code !== 'email_exists') throw error;
  console.log(`${email}: ${error ? '登録済み' : '作成'}`);
}

execFileSync('node', ['scripts/sync-apis.mjs'], {
  stdio: 'inherit',
  env: { ...process.env, SUPABASE_URL: url, SUPABASE_SERVICE_ROLE_KEY: serviceKey },
});
