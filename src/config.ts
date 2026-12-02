/** このサイトの GitHub リポジトリ */
export const REPO_URL = 'https://github.com/ShuSgw/public-apis-ja';

/** データ元(public-apis)の GitHub リポジトリ */
export const SOURCE_REPO_URL = 'https://github.com/public-apis/public-apis';

// データ(data/apis.ja.json)は GitHub Actions が毎日更新して main にコミットする。
// 画面はビルドに含めず、表示のたびに main の最新を取得する。
// そのため、データが更新されても、画面の再ビルド・再公開は要らない。
// このURLは、ドキュメントページで「APIとして使うURL」としても表示する。
export const PUBLIC_DATA_URL = 'https://raw.githubusercontent.com/ShuSgw/public-apis-ja/main/data/apis.ja.json';

// 開発中(npm run dev)は、手元の data/ を使う(vite.config.ts で配信している)
const DEVELOPMENT_DATA_URL = '/data/apis.ja.json';

export const DATA_URL = import.meta.env.DEV ? DEVELOPMENT_DATA_URL : PUBLIC_DATA_URL;
