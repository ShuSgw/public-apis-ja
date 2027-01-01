<p align="center">
  <img src="public/logo.svg" alt="いろんなWeb APIまとめ" width="96">
</p>

<h1 align="center">いろんなWeb APIまとめ</h1>

<p align="center">
  無料で使える API の一覧を、日本語で探せる非公式の翻訳サイト。<br>
  データは JSON として公開していて、API のようにも使えます。
</p>

<p align="center">
  <a href="https://shusgw.github.io/public-apis-ja/"><b>サイトを開く</b></a> ·
  <a href="https://shusgw.github.io/public-apis-ja/#/docs">ドキュメント</a> ·
  <a href="https://shusgw.github.io/public-apis-ja/#/license">ライセンス</a>
</p>

<p align="center">
  <a href="https://github.com/ShuSgw/public-apis-ja/actions/workflows/update-data.yml"><img src="https://github.com/ShuSgw/public-apis-ja/actions/workflows/update-data.yml/badge.svg" alt="Update data"></a>
  <a href="https://github.com/ShuSgw/public-apis-ja/actions/workflows/deploy.yml"><img src="https://github.com/ShuSgw/public-apis-ja/actions/workflows/deploy.yml/badge.svg" alt="Deploy site"></a>
  <a href="THIRD_PARTY_LICENSES.md"><img src="https://img.shields.io/badge/data-MIT-blue" alt="Data: MIT License"></a>
</p>

---

## 目次

- [特徴](#特徴)
- [技術スタック](#技術スタック)
- [API として使う](#api-として使う)
- [仕組み](#仕組み)
- [これからの機能(2026-12-31)](#これからの機能2026-12-31)
- [ライセンス・出典](#ライセンス出典)

## 特徴

- 🔎 **日本語で検索** — 名前・説明(日本語/英語)で検索し、カテゴリ・認証方式・HTTPS・CORS で絞り込めます
- 🔄 **毎日更新** — 元の [public-apis](https://github.com/public-apis/public-apis) の更新を、毎日取り込んで翻訳します
- 📦 **JSON で取得可能** — キー登録なし、CORS 対応。ブラウザからも、そのまま呼べます

## 技術スタック

| 分類 | 使っているもの |
|---|---|
| 言語 | TypeScript(サイト) / JavaScript(データ生成スクリプト) |
| フロントエンド | React 19 / Tailwind CSS 4 |
| ビルド | Vite 8 |
| データ生成 | Node.js / Azure Translator |
| CI/CD | GitHub Actions(データの毎日更新、サイトの自動公開) |
| ホスティング | GitHub Pages(サイト) / GitHub の raw 配信(JSON) |

設計で工夫した点:

- **サーバーを持たない構成** — データは JSON ファイルとして置き、画面とは別に配信します。データが更新されても、サイトの再ビルドは要りません
- **差分だけ翻訳** — 翻訳済みの文はキャッシュして、新しい文だけを Azure Translator に送ります
- **訳の訂正は PR で** — `data/overrides/` のファイルが main に入ると、データを自動で作り直します

## API として使う

### エンドポイント

```
GET https://raw.githubusercontent.com/ShuSgw/public-apis-ja/main/data/apis.ja.json
```

- **認証**: 不要
- **CORS**: 対応(ブラウザから直接取得できます)
- **更新**: 毎日1回。キャッシュのため、反映に数分かかることがあります
- **件数**: 全件(約2,500件)が、1つの JSON に入っています

### 使い方の例

**JavaScript**

```js
const res = await fetch('https://raw.githubusercontent.com/ShuSgw/public-apis-ja/main/data/apis.ja.json');
const data = await res.json();

// 認証不要で、CORS に対応している API だけを取り出す
const apis = data.apis.filter((api) => api.auth === 'No' && api.cors === 'Yes');
console.log(apis[0].name, apis[0].descJa);
```

**curl + jq**

```bash
curl -s https://raw.githubusercontent.com/ShuSgw/public-apis-ja/main/data/apis.ja.json \
  | jq '.apis[] | select(.cat == "Animals") | {name, descJa}'
```

### レスポンスの形式

```json
{
  "source": "https://github.com/public-apis/public-apis",
  "categories": [
    { "en": "Animals", "ja": "動物" }
  ],
  "apis": [
    {
      "name": "Axolotl",
      "url": "https://theaxolotlapi.netlify.app/",
      "desc": "Collection of axolotl pictures and facts",
      "descJa": "アホロートルの写真と事実のコレクション",
      "auth": "No",
      "https": "Yes",
      "cors": "No",
      "cat": "Animals"
    }
  ]
}
```

| 項目 (`apis` の中) | 内容 |
|---|---|
| `name` | API の名前 |
| `url` | API のドキュメントの URL |
| `desc` | 説明(英語の原文) |
| `descJa` | 説明(日本語訳)。翻訳前は `null` |
| `auth` | 認証方式。`No` / `apiKey` / `OAuth` / `X-Mashape-Key` / `User-Agent` |
| `https` | HTTPS に対応しているか。`Yes` / `No` |
| `cors` | CORS に対応しているか。`Yes` / `No` / `Unknown` |
| `cat` | カテゴリ名(英語)。日本語名は `categories` で引けます |

### 注意点

- 検索や絞り込みを行うサーバーはありません。取得した JSON を、使う側で絞り込んでください。
- 日本語訳は機械翻訳(Azure Translator)です。誤りを含む場合があります。
- 個人が運営する非公式のサービスで、提供を保証するものではありません。取得した結果は、キャッシュして使ってください。

## 仕組み

```
 public-apis の README
        │  毎日 (GitHub Actions)
        ▼
 取得 → パース → Azure Translator で翻訳(新しい文だけ)
        │
        ▼
 data/apis.ja.json ──→ 上の API / サイトが読み込む
```

- サーバーは、ありません。データは、リポジトリのファイルとして置き、GitHub が配信します。
- サイトは React + TypeScript + Tailwind CSS で、GitHub Pages(`gh-pages` ブランチ)で公開しています。
- 翻訳済みの文は `data/translations.json` に保存して、再翻訳しません。

```
src/                サイト(React)
data/               公開しているデータ(apis.ja.json)と、翻訳の保管庫
scripts/            データを作るスクリプト
.github/workflows/  毎日のデータ更新と、サイトの公開
```

## これからの機能(2026-12-31)

### お気に入り(Supabase)

- [ ] ログインしたユーザーが、API に ★ を付けてお気に入りに登録できる
- [ ] お気に入り一覧で見返せる。掲載が終了した API も「掲載終了」として残す
- [ ] GitHub ログイン(Supabase Auth)。一覧と検索は、これまで通りログイン不要
- [ ] お気に入りは本人だけが読み書きできる(PostgreSQL の RLS)

### AI に質問して API を探す(Cloudflare Workers AI)

- [ ] やりたいことを文章で質問すると、合いそうな API とおすすめの理由を答える
- [ ] 意味の近さで探す(埋め込み `bge-m3` + pgvector の RAG 構成)
- [ ] API キーを画面側に置かないよう、VPS(RackNerd)の中継 API を経由する(Node.js + TypeScript / Docker)
- [ ] 中継 API で、ログインの確認・入力チェック・回数制限・CORS の制限を行う

### 予定している構成

<p align="center">
  <img src="docs/architecture.png" alt="予定している構成図" width="840">
</p>

### テーブル構成(お気に入り)

```mermaid
erDiagram
    users ||--o{ favorites : "登録する"
    apis ||--o{ favorites : "登録される"

    users {
        uuid id PK "Supabase Auth (auth.users)"
    }
    favorites {
        uuid user_id PK, FK
        bigint api_id PK, FK
        timestamptz created_at
    }
    apis {
        bigint id PK
        text name UK "url, name, cat の組で一意"
        text url UK
        text cat UK
        text description
        text description_ja
        text auth
        text https
        text cors
        timestamptz removed_at "掲載終了の日時"
    }
```

## ライセンス・出典

データの元は [public-apis/public-apis](https://github.com/public-apis/public-apis)(MIT License, Copyright (c) 2022 public-apis)です。全文は [THIRD_PARTY_LICENSES.md](THIRD_PARTY_LICENSES.md) にあります。
