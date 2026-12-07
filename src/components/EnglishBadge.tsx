/** 英語の原文を、丸いバッジで添える。例: 「英語：Animals」 */
export function EnglishBadge({ children }: { children: string }) {
  return (
    <span className="inline-block whitespace-nowrap rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs text-slate-600">
      英語：{children}
    </span>
  );
}
