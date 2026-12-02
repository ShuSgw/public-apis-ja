import { REPO_URL } from './config';

/**
 * 文字列から、短い固定のIDを作る(同じ文字列は、いつも同じIDになる)。
 * 訂正ファイルの名前に使う。誰が押しても、同じ文には同じファイル名になる。
 */
function hash(text: string): string {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    h1 = Math.imul(h1 ^ code, 2654435761);
    h2 = Math.imul(h2 ^ code, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0');
}

/**
 * 「訳を直す」リンクのURL。
 * GitHub の「新規ファイル作成」画面を、英語の原文と今の訳を入れた状態で開く。
 * 保存すると、GitHub が、ブランチとプルリクエストの作成まで案内してくれる(編集権限が無い人は、自動でフォークされる)。
 * 訂正は、data/overrides/ に1件1ファイルで置く。ビルド時に、機械翻訳より優先して使われる。
 */
export function editTranslationUrl(en: string, currentJa: string | null): string {
  const content = JSON.stringify({ en, ja: currentJa ?? '' }, null, 2) + '\n';
  const params = new URLSearchParams({
    filename: `data/overrides/${hash(en)}.json`,
    value: content,
  });
  return `${REPO_URL}/new/main?${params}`;
}
