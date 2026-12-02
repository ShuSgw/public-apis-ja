# Public APIs 日本語版(非公式)

[public-apis/public-apis](https://github.com/public-apis/public-apis) の API 一覧を日本語に翻訳して、検索・絞り込み付きの一覧表として表示するサイト。

一覧のデータはすべて public-apis の貢献者によるもので([MIT License](https://github.com/public-apis/public-apis/blob/master/LICENSE))、日本語訳は Azure Translator による機械翻訳です。公式のものではありません。

## 仕組み

```
[毎日] update-data.yml
  public-apis の README
    → scripts/build-data.mjs (取得・パース・Azure Translator で翻訳)
    → data/apis.ja.json と data/translations.json を main にコミット

[画面のコードを変えたとき] deploy.yml
  React (Vite + TypeScript) をビルド → gh-pages ブランチに公開 (GitHub Pages)

[ブラウザで開いたとき]
  画面が main の data/apis.ja.json を取得して表示
```

- 画面は、データを実行時に取得します。そのため、データが更新されても、画面の再ビルドは不要です。
- 翻訳は、キーが必要なので、GitHub Actions(サーバー側)だけで行います。ブラウザにキーは渡りません。

## 必要なもの

- Node.js 20.12 以上(Azure Translator のキーは、データを更新する場合のみ)

## 画面の開発

```bash
npm install
npm run dev     # http://localhost:5173 (手元の data/ を表示)
npm run build   # 型チェック + ビルド(dist/ に出力)
```

開発中(`npm run dev`)は、手元の `data/apis.ja.json` を表示します。本番は、GitHub の main にあるデータを取得します。

## データの更新(翻訳)

通常は GitHub Actions が毎日行います。手元で試す場合は次のとおりです。

1. [Azure Portal](https://portal.azure.com) で Translator リソースを作成する(価格レベルは **Free F0**)。
2. `.env.example` を `.env` にコピーし、「キーとエンドポイント」画面の値を入れる。

   ```
   AZURE_TRANSLATOR_KEY=キー1
   AZURE_TRANSLATOR_REGION=japaneast
   ```

3. 実行する。

   ```bash
   npm run data
   ```

- 翻訳済みの文は `data/translations.json` にキャッシュされ、新しく追加・変更された説明文だけが翻訳されます。
- `MAX_CHARS`(既定 200000)で、1回の実行で翻訳する文字数の上限を指定できます。少量だけ試したいときは `MAX_CHARS=5000` にします。
- キー(`AZURE_TRANSLATOR_KEY`)が未設定の場合は翻訳をスキップし、キャッシュ済みの訳だけで JSON を作ります。
- `.env` は `.gitignore` に入っています。キーはコミットしないでください。

## 公開(GitHub Pages)

1. リポジトリの Settings → Secrets and variables → Actions に、`AZURE_TRANSLATOR_KEY` と `AZURE_TRANSLATOR_REGION` を登録する。
2. Settings → Pages で、Source を「Deploy from a branch」、Branch を `gh-pages` / `/ (root)` にする。
3. Actions タブから、「Deploy site」と「Update data」を、それぞれ手動で1回実行する。

公開URL: https://shusgw.github.io/public-apis-ja/

## ファイル構成

```
index.html                 Vite の入り口
src/main.tsx               エントリポイント
src/App.tsx                共通の見出し・フッターと、ページの切り替え
src/pages/                 HomePage(一覧) / LicensePage(ライセンス全文。#/license)
src/useHashPath.ts         URL の # 以降でページを切り替える(GitHub Pages は 404 になるため)
src/types.ts               データの型
src/config.ts              データの取得先URL
src/useApiData.ts          データ取得
src/filterApis.ts          絞り込みロジック
src/components/            Filters(検索・絞り込み) / ApiTable(一覧表)
src/style.css              スタイル
scripts/build-data.mjs     データ生成(取得・パース・翻訳)
data/apis.ja.json          画面が読み込むデータ
data/translations.json     翻訳キャッシュ
.github/workflows/         update-data.yml(毎日) / deploy.yml(画面の公開)
.env.example               環境変数のひな形
THIRD_PARTY_LICENSES.md    データ元(public-apis)の MIT License 全文
```

## トラブルシューティング

- 「読み込みに失敗しました」と表示される: `data/apis.ja.json` が main に存在するか、開発中は `data/` に存在するか確認してください。
- 翻訳で `429` が出る: 無料枠のレート制限です。スクリプトが自動で待機して再試行します。途中で止まっても、キャッシュがあるので再実行すれば続きから翻訳します。
- 翻訳で `401` が出る: キーかリージョンが違います。「キーとエンドポイント」画面の値を確認してください。
