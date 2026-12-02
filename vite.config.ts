import { readFile } from 'node:fs/promises';
import path from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

// GitHub Pages のURL(https://shusgw.github.io/public-apis-ja/)に合わせて、本番ビルドだけ base を付ける
const REPO_NAME = 'public-apis-ja';

// 開発中(npm run dev)だけ、手元の data/ フォルダを /data/ として配信する。
// これで、翻訳スクリプトで作ったデータを、すぐ画面で確認できる。
function serveLocalData(): Plugin {
  return {
    name: 'serve-local-data',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/data', async (req, res, next) => {
        try {
          const fileName = path.basename(req.url ?? ''); // basename でフォルダ外へのアクセスを防ぐ
          const file = await readFile(path.join(process.cwd(), 'data', fileName));
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(file);
        } catch {
          next();
        }
      });
    },
  };
}

export default defineConfig(({ command }) => ({
  base: command === 'build' ? `/${REPO_NAME}/` : '/',
  plugins: [react(), tailwindcss(), serveLocalData()],
}));
