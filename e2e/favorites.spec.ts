import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { expect, type Page, test } from '@playwright/test';
import { createClient } from '@supabase/supabase-js';

const url = process.env.E2E_SUPABASE_URL!;
const admin = createClient(url, process.env.E2E_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });

// 名前が他と重ならない API を、2件選ぶ
const apis: { name: string }[] = JSON.parse(readFileSync('data/apis.ja.json', 'utf8')).apis;
const [apiA, apiB] = apis.filter((a) => apis.filter((b) => b.name === a.name).length === 1).map((a) => a.name);

const userIds: Record<string, string> = {};

async function deleteTestUsers() {
  const { data, error } = await admin.auth.admin.listUsers({ perPage: 1000 });
  if (error) throw error;
  for (const user of data.users.filter((u) => u.email?.startsWith('e2e-'))) {
    await admin.auth.admin.deleteUser(user.id); // お気に入りも一緒に消える
  }
}

test.beforeAll(async () => {
  execFileSync('node', ['scripts/sync-apis.mjs'], {
    env: { ...process.env, SUPABASE_URL: url, SUPABASE_SERVICE_ROLE_KEY: process.env.E2E_SERVICE_ROLE_KEY },
  });
  await deleteTestUsers();
  for (const name of ['e2e-a', 'e2e-b']) {
    const { data, error } = await admin.auth.admin.createUser({
      email: `${name}@example.com`,
      password: 'local-test-password',
      email_confirm: true,
    });
    if (error) throw error;
    userIds[name] = data.user.id;
  }
});

test.afterAll(deleteTestUsers);

const login = (page: Page, name: string) => page.getByRole('button', { name: `テストログイン(${name})` }).click();
const logout = (page: Page) => page.getByRole('button', { name: 'ログアウト' }).click();
const star = (page: Page, api: string) => page.getByRole('button', { name: `${api} をお気に入りにする`, exact: true });

async function addFavorite(page: Page, api: string) {
  await page.getByPlaceholder('名前・説明で検索').fill(api);
  await star(page, api).click();
  await expect(star(page, api)).toHaveAttribute('aria-pressed', 'true');
  await page.getByPlaceholder('名前・説明で検索').fill('');
}

/** お気に入りページに、自分の1件だけが出る */
async function expectOnlyOwn(page: Page, own: string, other: string) {
  await page.goto('/#/favorites');
  await expect(star(page, own)).toBeVisible(); // 読み込みが終わってから、無いことを確かめる
  await expect(page.getByRole('listitem')).toHaveCount(1);
  await expect(star(page, other)).toHaveCount(0);
}

test('別のユーザーのお気に入りは、画面にも API の応答にも出ない', async ({ page }) => {
  await page.goto('/');

  await login(page, 'e2e-b');
  await addFavorite(page, apiB);
  await logout(page);

  // 同じタブで A に切り替える(B の表示が残らないことも確かめる)
  await login(page, 'e2e-a');
  await addFavorite(page, apiA);
  await expectOnlyOwn(page, apiA, apiB);
  await page.reload();
  await expectOnlyOwn(page, apiA, apiB);

  // 画面を通さず、A のトークンで API を直接呼ぶ
  const token = await page.evaluate(() => {
    const key = Object.keys(localStorage).find((k) => k.endsWith('-auth-token'))!;
    return JSON.parse(localStorage.getItem(key)!).access_token as string;
  });
  const get = async (query: string) => {
    const res = await page.request.get(`${url}/rest/v1/favorites?${query}`, {
      headers: { apikey: process.env.E2E_ANON_KEY!, Authorization: `Bearer ${token}` },
    });
    expect(res.status()).toBe(200);
    return (await res.json()) as { user_id: string }[];
  };

  // 2人分の行が DB にあることを、先に確かめる(無ければ、テストの意味がない)
  const all = await admin.from('favorites').select('user_id').in('user_id', Object.values(userIds));
  expect(all.data).toHaveLength(2);

  expect((await get('select=user_id')).map((r) => r.user_id)).toEqual([userIds['e2e-a']]);
  expect(await get(`select=user_id&user_id=eq.${userIds['e2e-b']}`)).toEqual([]);

  // B の側からも、A の分は見えない
  await logout(page);
  await login(page, 'e2e-b');
  await expectOnlyOwn(page, apiB, apiA);
});
