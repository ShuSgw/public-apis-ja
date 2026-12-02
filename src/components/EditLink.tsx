import { editTranslationUrl } from '../editLink';

type Props = {
  /** 直したい文の、英語の原文 */
  en: string;
  /** 今の訳。まだ翻訳されていなければ null */
  ja: string | null;
  /** リンクの文字 */
  label?: string;
};

/** 「日本語訳を直す」リンク。GitHub の編集画面が、原文と今の訳を入れた状態で開く */
export function EditLink({ en, ja, label = '✎ 日本語訳を直す' }: Props) {
  return (
    <a
      href={editTranslationUrl(en, ja)}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-block whitespace-nowrap rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700! no-underline! hover:border-indigo-300 hover:bg-indigo-100"
    >
      {label}
    </a>
  );
}
