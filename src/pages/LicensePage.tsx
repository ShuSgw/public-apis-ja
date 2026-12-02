import { PUBLIC_APIS_LICENSE } from '../licenses';

/** データ元(public-apis)のライセンス表示ページ */
export function LicensePage() {
  return (
    <main>
      <h2>ライセンス</h2>
      <p>
        このサイトのデータは、
        <a href="https://github.com/public-apis/public-apis" target="_blank" rel="noopener noreferrer">
          public-apis
        </a>{' '}
        を元にしています。日本語訳は機械翻訳のため、誤りを含む場合があります。
      </p>
      <pre>{PUBLIC_APIS_LICENSE}</pre>
      <p>
        <a href="#/">← 戻る</a>
      </p>
    </main>
  );
}
