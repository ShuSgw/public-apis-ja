import { useEffect, useState } from 'react';

/** URL の # 以降を、パスとして読む。例: ".../#/license" → "/license"、# が無ければ "/" */
function readHashPath(): string {
  return window.location.hash.replace(/^#/, '') || '/';
}

/**
 * 今のページのパスを返す。# 以降が変わると(リンクのクリックや、戻る/進むボタン)、自動で更新される。
 * GitHub Pages は、/license のようなパスを直接開くと 404 になるため、# 以降で切り替えている。
 */
export function useHashPath(): string {
  const [path, setPath] = useState(readHashPath);

  useEffect(() => {
    const onHashChange = () => setPath(readHashPath());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  return path;
}
