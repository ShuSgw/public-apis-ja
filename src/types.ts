/** data/apis.ja.json に入っている API 1件分 */
export type ApiEntry = {
  name: string;
  url: string;
  /** 英語の説明(原文) */
  desc: string;
  /** 日本語の説明。まだ翻訳されていなければ null */
  descJa: string | null;
  /** 認証方式。例: "No" / "apiKey" / "OAuth" */
  auth: string;
  /** HTTPS 対応か。"Yes" / "No" */
  https: string;
  /** CORS 対応か。"Yes" / "No" / "Unknown" */
  cors: string;
  /** カテゴリ名(英語) */
  cat: string;
};

/** カテゴリ名の英語と日本語の対応 */
export type Category = {
  en: string;
  /** 日本語名。まだ翻訳されていなければ null */
  ja: string | null;
};

/** data/apis.ja.json 全体 */
export type ApiData = {
  source: string;
  categories: Category[];
  apis: ApiEntry[];
};

/** 画面の絞り込み条件 */
export type FilterState = {
  /** 検索キーワード(名前・説明) */
  query: string;
  /** カテゴリ(英語名)。空文字なら全カテゴリ */
  category: string;
  /** 認証方式。空文字ならすべて */
  auth: string;
  httpsOnly: boolean;
  corsOnly: boolean;
};
