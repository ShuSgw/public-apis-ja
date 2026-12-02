import { useEffect, useState } from 'react';
import { DATA_URL } from './config';
import type { ApiData } from './types';

/** データ取得の状態。loading → ready か error のどちらかになる */
type LoadState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; data: ApiData };

/** 画面の表示時に、日本語版データを1回だけ取得する */
export function useApiData(): LoadState {
  const [state, setState] = useState<LoadState>({ status: 'loading' });

  useEffect(() => {
    let cancelled = false;

    fetch(DATA_URL)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<ApiData>;
      })
      .then((data) => {
        if (!cancelled) setState({ status: 'ready', data });
      })
      .catch((error: Error) => {
        if (!cancelled) setState({ status: 'error', message: error.message });
      });

    // 画面が先に消えた場合は、結果を捨てる
    return () => {
      cancelled = true;
    };
  }, []);

  return state;
}
