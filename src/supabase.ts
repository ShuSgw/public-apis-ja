import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

/**
 * 環境変数が未設定なら null。その場合は、ログインも★も出さず、一覧と検索だけのサイトとして動く。
 * ルーティングが # を使うので、OAuth は PKCE(戻り値が ?code= に付く)にする。
 */
export const supabase = url && anonKey ? createClient(url, anonKey, { auth: { flowType: 'pkce' } }) : null;
