// data/apis.ja.json を Supabase の apis テーブルに反映する。
// 一覧から消えた API は、お気に入りが参照しているので削除せず、removed_at を入れる。
//
// 使い方: node scripts/sync-apis.mjs [JSON のパス]
// 環境変数 (どちらかが未設定なら、何もせず終了する):
//   SUPABASE_URL
//   SUPABASE_SERVICE_ROLE_KEY  RLS を通らないキー。画面側やリポジトリには置かない
import { readFile } from 'node:fs/promises';
import { createClient } from '@supabase/supabase-js';

try { process.loadEnvFile(); } catch { /* .env が無ければ既存の環境変数だけ使う (Actions など) */ }

const MIN_ITEMS = 1000; // これより少なければ、JSON が壊れているとみなす
const MIN_RATIO = 0.9;  // 掲載中の件数から 1 割を超えて減ったら、中止する
const PAGE = 1000;      // 1回で読み書きする行数

const { SUPABASE_URL: url, SUPABASE_SERVICE_ROLE_KEY: serviceKey } = process.env;
if (!url || !serviceKey) {
  console.log('SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY が未設定のため、同期をスキップします');
  process.exit(0);
}

const supabase = createClient(url, serviceKey, { auth: { persistSession: false } });
const keyOf = (a) => JSON.stringify([a.url, a.name, a.cat]);

function check({ data, error }) {
  if (error) throw new Error(`Supabase: ${error.message}`);
  return data;
}

// 掲載中の行を、すべて読む
async function readActive() {
  const rows = [];
  for (let from = 0; ; from += PAGE) {
    const page = check(await supabase.from('apis')
      .select('id, url, name, cat')
      .is('removed_at', null)
      .order('id')
      .range(from, from + PAGE - 1));
    rows.push(...page);
    if (page.length < PAGE) return rows;
  }
}

const { apis } = JSON.parse(await readFile(process.argv[2] ?? 'data/apis.ja.json', 'utf8'));
const rows = [...new Map(apis.map((a) => [keyOf(a), {
  name: a.name,
  url: a.url,
  cat: a.cat,
  description: a.desc,
  description_ja: a.descJa,
  auth: a.auth,
  https: a.https,
  cors: a.cors,
  removed_at: null, // 復活した API は、掲載中に戻る
}])).values()];

const active = await readActive();
if (rows.length < MIN_ITEMS || rows.length < active.length * MIN_RATIO) {
  throw new Error(`件数が少なすぎるため中止します (JSON: ${rows.length} 件, 掲載中: ${active.length} 件)`);
}

for (let i = 0; i < rows.length; i += PAGE) {
  check(await supabase.from('apis').upsert(rows.slice(i, i + PAGE), { onConflict: 'url,name,cat' }));
}

const current = new Set(rows.map(keyOf));
const removedIds = active.filter((a) => !current.has(keyOf(a))).map((a) => a.id);
const removedAt = new Date().toISOString();
for (let i = 0; i < removedIds.length; i += 200) { // id は URL に入るので、小分けにする
  check(await supabase.from('apis').update({ removed_at: removedAt }).in('id', removedIds.slice(i, i + 200)));
}

console.log(`同期: ${rows.length} 件を反映, ${removedIds.length} 件を掲載終了`);
