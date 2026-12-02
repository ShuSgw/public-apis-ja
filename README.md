# Public APIs 日本語版(非公式)

[public-apis/public-apis](https://github.com/public-apis/public-apis) の API 一覧を日本語に翻訳して、検索・絞り込み付きの一覧表として表示する静的サイト。

一覧のデータはすべて public-apis の貢献者によるもので([MIT License](https://github.com/public-apis/public-apis/blob/master/LICENSE))、日本語訳は Azure Translator による機械翻訳です。公式のものではありません。

## 仕組み

```
public-apis の README
   ↓ scripts/build-data.mjs (取得・パース・Azure Translator で翻訳)
data/apis.ja.json   ← サイトが読み込むデータ
data/translations.json  ← 翻訳キャッシュ(原文 → 訳。差分だけ翻訳するため)
```

サイト(`index.html` / `js/main.js`)は `data/apis.ja.json` を読み込んで表示するだけで、ビルドは不要です。

## 必要なもの

- ブラウザ(モダンブラウザ)
- ローカルサーバー用に次のいずれか
  - Node.js
  - Python 3
  - VS Code 拡張機能「Live Server」
- データを更新する場合のみ: Node.js 20.12 以上と、Azure Translator のキー

## サイトの立ち上げ方

`index.html` をそのまま開く(`file://`)と JSON の取得に失敗するため、ローカルサーバー経由で開いてください。

```bash
cd free-api-list

# Node.js (表示されるURL、通常 http://localhost:3000)
npx serve .

# Python 3 (http://localhost:8000)
python -m http.server 8000
```

VS Code の場合は、`index.html` を右クリック →「Open with Live Server」でも起動できます。

## データの更新(翻訳)

1. [Azure Portal](https://portal.azure.com) で Translator リソースを作成する(価格レベルは **Free F0**)。
2. `.env.example` を `.env` にコピーし、「キーとエンドポイント」画面の値を入れる。

   ```
   AZURE_TRANSLATOR_KEY=キー1
   AZURE_TRANSLATOR_REGION=japaneast
   ```

3. 実行する。

   ```bash
   node scripts/build-data.mjs
   ```

- 翻訳済みの文は `data/translations.json` にキャッシュされ、新しく追加・変更された説明文だけが翻訳されます。
- `MAX_CHARS`(既定 200000)で、1回の実行で翻訳する文字数の上限を指定できます。少量だけ試したいときは `MAX_CHARS=5000` にします。
- キー(`AZURE_TRANSLATOR_KEY`)が未設定の場合は翻訳をスキップし、キャッシュ済みの訳だけで JSON を作ります。
- `.env` は `.gitignore` に入っています。キーはコミットしないでください。

## ファイル構成

```
index.html               画面
css/style.css            スタイル
js/main.js               data/apis.ja.json の読み込み・絞り込み
scripts/build-data.mjs   データ生成(取得・パース・翻訳)
data/apis.ja.json        サイトが読み込むデータ
data/translations.json   翻訳キャッシュ
.env.example             環境変数のひな形
```

## 使い方

- 名前・説明(日本語/英語)で検索
- カテゴリ、Auth(認証なし / apiKey / OAuth)で絞り込み
- HTTPS / CORS対応のチェックで絞り込み

## トラブルシューティング

- 「読み込みに失敗しました」と表示される: `file://` で開いていないか、`data/apis.ja.json` が存在するか確認してください。
- 翻訳で `429` が出る: 無料枠のレート制限です。スクリプトが自動で待機して再試行します。途中で止まっても、キャッシュがあるので再実行すれば続きから翻訳します。
- 翻訳で `401` が出る: キーかリージョンが違います。「キーとエンドポイント」画面の値を確認してください。
