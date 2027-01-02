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

### フロントエンド

| 分類     | 技術                                                                                                                       | 用途                         |
| -------- | -------------------------------------------------------------------------------------------------------------------------- | ---------------------------- |
| 言語     | ![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)          | 画面の実装                   |
| UI       | ![React 19](https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)                  | 一覧・検索・お気に入りの画面 |
| スタイル | ![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS_4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white) | 表とカードのレスポンシブ表示 |
| ビルド   | ![Vite 8](https://img.shields.io/badge/Vite_8-646CFF?style=for-the-badge&logo=vite&logoColor=white)                        | 開発サーバーと本番ビルド     |

### バックエンド

| 分類         | 技術                                                                                                              | 用途                  |
| ------------ | ----------------------------------------------------------------------------------------------------------------- | --------------------- |
| BaaS         | ![Supabase](https://img.shields.io/badge/Supabase-1C1C1C?style=for-the-badge&logo=supabase&logoColor=3FCF8E)      | 認証(Auth)と REST API |
| データベース | ![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white) | テーブル設計と RLS    |

### データ生成

| 分類     | 技術                                                                                                                                                                                                                         | 用途                         |
| -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------- |
| 実行環境 | ![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black) ![Node.js](https://img.shields.io/badge/Node.js-5FA04E?style=for-the-badge&logo=nodedotjs&logoColor=white) | 取得・整形・同期のスクリプト |
| 翻訳     | ![Azure Translator](https://img.shields.io/badge/Azure_Translator-0078D4?style=for-the-badge)                                                                                                                                | 説明文の日本語化             |

### テスト・開発環境

| 分類       | 技術                                                                                                  | 用途                                      |
| ---------- | ----------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| E2E テスト | ![Playwright](https://img.shields.io/badge/Playwright-2EAD33?style=for-the-badge)                     | ブラウザ操作の自動テスト                  |
| コンテナ   | ![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white) | Supabase CLI によるローカルスタックの構築 |

### インフラ・運用

| 分類         | 技術                                                                                                                         | 用途                                     |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| CI/CD        | ![GitHub Actions](https://img.shields.io/badge/GitHub_Actions-2088FF?style=for-the-badge&logo=githubactions&logoColor=white) | データの日次更新、サイトの自動デプロイ       |
| ホスティング | ![GitHub Pages](https://img.shields.io/badge/GitHub_Pages-222222?style=for-the-badge&logo=githubpages&logoColor=white)       | サイトの配信(JSON は GitHub の raw 配信) |

設計で工夫した点:

- **一覧と検索はサーバーレス** — API の一覧は JSON ファイルとして画面とは別に配信するので、一覧が更新されてもサイトの再ビルドは要りません。お気に入りの保存には Supabase を使います
- **お気に入りは、ログインしたユーザーだけ** — API の一覧(JSON)を Supabase のデータベースに同期し、お気に入りはその行に紐づけて保存します。読み書きできるのは本人だけです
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
const res = await fetch(
  "https://raw.githubusercontent.com/ShuSgw/public-apis-ja/main/data/apis.ja.json",
);
const data = await res.json();

// 認証不要で、CORS に対応している API だけを取り出す
const apis = data.apis.filter((api) => api.auth === "No" && api.cors === "Yes");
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
  "categories": [{ "en": "Animals", "ja": "動物" }],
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

| 項目 (`apis` の中) | 内容                                                                 |
| ------------------ | -------------------------------------------------------------------- |
| `name`             | API の名前                                                           |
| `url`              | API のドキュメントの URL                                             |
| `desc`             | 説明(英語の原文)                                                     |
| `descJa`           | 説明(日本語訳)。翻訳前は `null`                                      |
| `auth`             | 認証方式。`No` / `apiKey` / `OAuth` / `X-Mashape-Key` / `User-Agent` |
| `https`            | HTTPS に対応しているか。`Yes` / `No`                                 |
| `cors`             | CORS に対応しているか。`Yes` / `No` / `Unknown`                      |
| `cat`              | カテゴリ名(英語)。日本語名は `categories` で引けます                 |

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

- [x] ~~ログインしたユーザーが、API に ★ を付けてお気に入りに登録できる~~
- [x] ~~お気に入り一覧で見返せる。掲載が終了した API も「掲載終了」として残す~~
- [x] ~~GitHub ログイン(Supabase Auth)。一覧と検索は、これまで通りログイン不要~~
- [x] ~~お気に入りは本人だけが読み書きできる(PostgreSQL の RLS)~~

### AI に質問して API を探す(Cloudflare Workers AI)

- [ ] やりたいことを文章で質問すると、合いそうな API とおすすめの理由を答える
- [ ] 意味の近さで探す(埋め込み `bge-m3` + pgvector の RAG 構成)
- [ ] API キーを画面側に置かないよう、VPS(RackNerd)の中継 API を経由する(Node.js + TypeScript / Docker)
- [ ] 中継 API で、ログインの確認・入力チェック・回数制限・CORS の制限を行う

#### 使う予定のインフラ

| 分類         | 技術                                                                                                                                                                                                                                                                                                                                    | 用途                                                |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| VPS          | ![RackNerd](https://img.shields.io/badge/RackNerd-333333?style=for-the-badge&logo=data:image/svg%2Bxml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0id2hpdGUiPjxwYXRoIGQ9Ik0zIDNoMTh2OEgzem0zIDN2MmgyVjZ6bS0zIDdoMTh2OEgzem0zIDN2Mmgydi0yeiIgZmlsbC1ydWxlPSJldmVub2RkIi8%2BPC9zdmc%2B) | 中継 API を動かすサーバー                           |
| 中継 API     | ![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white) ![Node.js](https://img.shields.io/badge/Node.js-5FA04E?style=for-the-badge&logo=nodedotjs&logoColor=white) ![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)      | ログインの確認、入力チェック、回数制限、CORS の制限 |
| AI           | ![Cloudflare Workers AI](https://img.shields.io/badge/Cloudflare_Workers_AI-F38020?style=for-the-badge&logo=cloudflare&logoColor=white)                                                                                                                                                                                                 | 埋め込みと、おすすめ理由の生成                      |
| ベクトル検索 | ![pgvector](https://img.shields.io/badge/pgvector-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)                                                                                                                                                                                                                           | 意味の近い API を探す(Supabase の PostgreSQL)       |

### 予定している構成

<p align="center">
  <img src="docs/architecture.png" alt="予定している構成図" width="840">
</p>

### テーブル構成(お気に入り)

```mermaid
erDiagram
    users ||--o{ favorites : "持つ"
    apis ||--o{ favorites : "対象になる"

    users {
        uuid id PK "ユーザーID (Supabase Auth)"
    }
    favorites {
        uuid user_id PK, FK "誰が"
        bigint api_id PK, FK "どの API を"
        timestamptz created_at "登録した日時"
    }
    apis {
        bigint id PK "API の番号"
        text name "名前"
        text url "ドキュメントの URL"
        text cat "カテゴリ"
        text description "説明(英語)"
        text description_ja "説明(日本語)"
        text auth "認証方式"
        text https "HTTPS 対応"
        text cors "CORS 対応"
        timestamptz removed_at "掲載終了の日時"
    }
```

## ライセンス・出典

データの元は [public-apis/public-apis](https://github.com/public-apis/public-apis)(MIT License, Copyright (c) 2022 public-apis)です。全文は [THIRD_PARTY_LICENSES.md](THIRD_PARTY_LICENSES.md) にあります。
