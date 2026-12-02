// public-apis の README を取得し、説明文・カテゴリ名を日本語化して data/apis.ja.json を生成する。
// 翻訳は Azure Translator。原文をキーに data/translations.json へキャッシュし、差分だけ翻訳する。
//
// 環境変数:
//   AZURE_TRANSLATOR_KEY     キー (未設定なら翻訳せず、キャッシュ済みの訳だけ使う)
//   AZURE_TRANSLATOR_REGION  リージョン (例: japaneast / global)
//   AZURE_TRANSLATOR_ENDPOINT 省略可 (既定: https://api.cognitive.microsofttranslator.com)
//   MAX_CHARS                1回の実行で翻訳する文字数の上限 (既定: 200000)
import { readFile, writeFile, mkdir, readdir } from 'node:fs/promises';

try { process.loadEnvFile(); } catch { /* .env が無ければ既存の環境変数だけ使う (Actions など) */ }

const SRC = 'https://raw.githubusercontent.com/public-apis/public-apis/master/README.md';
const ENDPOINT = process.env.AZURE_TRANSLATOR_ENDPOINT || 'https://api.cognitive.microsofttranslator.com';
const KEY = process.env.AZURE_TRANSLATOR_KEY;
const REGION = process.env.AZURE_TRANSLATOR_REGION;
const MAX_CHARS = Number(process.env.MAX_CHARS || 200000);
const BATCH_ITEMS = 100;
const BATCH_CHARS = 10000;
const BATCH_INTERVAL_MS = 3000; // 無料枠のレート制限 (429) を避けるためバッチ間に空ける
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const CACHE_PATH = 'data/translations.json';
const OUT_PATH = 'data/apis.ja.json';
const OVERRIDES_DIR = 'data/overrides';

function parse(md) {
  const out = [];
  let cat = '';
  for (const line of md.split('\n')) {
    const h = line.match(/^### (.+)/);
    if (h) { cat = h[1].trim(); continue; }
    if (!cat || !line.startsWith('|') || /^\|[\s:|-]+\|?$/.test(line)) continue;
    const cells = line.split('|').slice(1, -1).map((s) => s.trim());
    if (cells.length < 5 || !/^(Yes|No)$/.test(cells[3])) continue;
    const m = cells[0].match(/\[(.+?)\]\((.+?)\)/);
    if (!m) continue;
    out.push({
      name: m[1], url: m[2], desc: cells[1],
      auth: cells[2].replace(/`/g, ''), https: cells[3], cors: cells[4], cat,
    });
  }
  return out;
}

async function readJson(path, fallback) {
  try { return JSON.parse(await readFile(path, 'utf8')); } catch { return fallback; }
}

async function translateBatch(texts) {
  const url = `${ENDPOINT}/translate?api-version=3.0&from=en&to=ja`;
  for (let attempt = 0; attempt < 5; attempt++) {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Ocp-Apim-Subscription-Key': KEY,
        'Ocp-Apim-Subscription-Region': REGION,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(texts.map((Text) => ({ Text }))),
    });
    if (res.ok) return (await res.json()).map((r) => r.translations[0].text);
    const body = await res.text();
    if (res.status !== 429 && res.status < 500) throw new Error(`Azure Translator ${res.status}: ${body}`);
    const wait = Math.max(Number(res.headers.get('retry-after')) * 1000 || 0, 5000 * 2 ** attempt);
    console.warn(`Azure Translator ${res.status} (試行 ${attempt + 1}/5): ${body.slice(0, 300)} -> ${wait / 1000}秒待機`);
    await sleep(wait);
  }
  throw new Error('Azure Translator: リトライ上限に達しました');
}

// 人が直した訳を読む。data/overrides/*.json に、1ファイル1件で { "en": "英語の原文", "ja": "訳" } と書く。
// 機械翻訳より優先する。壊れたファイルは、警告を出して読み飛ばす(1件のミスで、毎日の更新が止まらないように)。
async function readOverrides() {
  let files;
  try { files = (await readdir(OVERRIDES_DIR)).filter((f) => f.endsWith('.json')).sort(); } catch { return {}; }
  const overrides = {};
  for (const file of files) {
    try {
      const { en, ja } = JSON.parse(await readFile(`${OVERRIDES_DIR}/${file}`, 'utf8'));
      if (typeof en !== 'string' || typeof ja !== 'string' || !en.trim() || !ja.trim()) throw new Error('en と ja が必要です');
      overrides[en] = ja.trim();
    } catch (e) {
      console.warn(`${OVERRIDES_DIR}/${file} を読み飛ばしました: ${e.message}`);
    }
  }
  return overrides;
}

async function translateMissing(texts, cache, overrides) {
  const todo = [...new Set(texts)].filter((t) => t && !(t in cache) && !(t in overrides));
  if (!todo.length) return;
  if (!KEY || !REGION) {
    console.warn(`未翻訳 ${todo.length} 件 (AZURE_TRANSLATOR_KEY / AZURE_TRANSLATOR_REGION が未設定のため翻訳をスキップ)`);
    return;
  }
  let used = 0, done = 0;
  for (let i = 0; i < todo.length;) {
    const batch = [];
    let chars = 0;
    while (i < todo.length && batch.length < BATCH_ITEMS && chars + todo[i].length <= BATCH_CHARS) {
      chars += todo[i].length;
      batch.push(todo[i++]);
    }
    if (!batch.length) { i++; continue; } // 1件で BATCH_CHARS を超える異常に長い文
    if (used + chars > MAX_CHARS) {
      console.warn(`MAX_CHARS (${MAX_CHARS}) に達したため中断。残り ${todo.length - done} 件は次回に翻訳します`);
      break;
    }
    const ja = await translateBatch(batch);
    batch.forEach((t, j) => { cache[t] = ja[j]; });
    used += chars;
    done += batch.length;
    await writeFile(CACHE_PATH, JSON.stringify(cache, null, 2) + '\n');
    await sleep(BATCH_INTERVAL_MS);
  }
  console.log(`翻訳: ${done} 件 / ${used} 文字`);
}

const res = await fetch(SRC);
if (!res.ok) throw new Error(`README の取得に失敗: ${res.status}`);
const apis = parse(await res.text());
const cats = [...new Set(apis.map((a) => a.cat))];

await mkdir('data', { recursive: true });
const cache = await readJson(CACHE_PATH, {});
const overrides = await readOverrides();
const texts = [...cats, ...apis.map((a) => a.desc)];
await translateMissing(texts, cache, overrides);

// 人が直した訳 → 機械翻訳 → 未翻訳(null) の順に使う
const translate = (en) => overrides[en] ?? cache[en] ?? null;

// 原文が変わって、どの文にも当たらなくなった訂正は、古くなっている。消すか直すかの目安として知らせる
const unused = Object.keys(overrides).filter((en) => !texts.includes(en));
if (unused.length) console.warn(`今の一覧に無い原文の訂正が ${unused.length} 件あります: ${unused.slice(0, 3).join(' / ')}${unused.length > 3 ? ' ...' : ''}`);

const out = {
  source: 'https://github.com/public-apis/public-apis',
  categories: cats.map((en) => ({ en, ja: translate(en) })),
  apis: apis.map((a) => ({ ...a, descJa: translate(a.desc) })),
};
await writeFile(OUT_PATH, JSON.stringify(out, null, 2) + '\n');
console.log(`出力: ${OUT_PATH} (${apis.length} 件, 翻訳済み ${out.apis.filter((a) => a.descJa).length} 件, 人の訂正 ${Object.keys(overrides).length} 件)`);
