import { useFavorites } from '../favorites';
import { supabase } from '../supabase';

const BUTTON = 'cursor-pointer rounded-md border border-slate-300 px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-100';

// 開発中だけ使う、テストユーザーでのログイン(GitHub OAuth を設定しなくても、動きを確認できる)
// VITE_TEST_EMAIL はカンマ区切りで複数書ける(npm run seed が、同じユーザーを作る)
const testEmails: string[] =
  import.meta.env.DEV && import.meta.env.VITE_TEST_EMAIL
    ? import.meta.env.VITE_TEST_EMAIL.split(',').map((email: string) => email.trim())
    : [];

/** ヘッダーのログイン / ログアウト。Supabase が未設定なら、何も出さない */
export function AuthControls() {
  const { user } = useFavorites();
  if (!supabase) return null;
  const { auth } = supabase;

  if (user) {
    return (
      <div className="flex items-center gap-2">
        <span className="text-sm text-slate-600">{user.user_metadata.user_name ?? user.email}</span>
        <button type="button" className={BUTTON} onClick={() => auth.signOut()}>
          ログアウト
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      {/* DEV の条件を付けて、本番ビルドからは、この部分のコードごと取り除く */}
      {import.meta.env.DEV && testEmails.map((email) => (
        <button
          key={email}
          type="button"
          className={BUTTON}
          onClick={() => auth.signInWithPassword({ email, password: import.meta.env.VITE_TEST_PASSWORD })}
        >
          テストログイン({email.split('@')[0]})
        </button>
      ))}
      <button
        type="button"
        className={BUTTON}
        onClick={() =>
          auth.signInWithOAuth({
            provider: 'github',
            options: { redirectTo: `${window.location.origin}${import.meta.env.BASE_URL}` },
          })
        }
      >
        GitHub でログイン
      </button>
    </div>
  );
}
