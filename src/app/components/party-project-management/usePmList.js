'use client';

import { useEffect, useState } from 'react';
import { api } from './api';

export function usePmList(endpoint, params, refreshVersion = 0) {
  const key = new URLSearchParams(Object.entries(params).filter(([, value]) => value != null && value !== '')).toString();
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    let timeout;
    const timer = setTimeout(async () => {
      setLoading(true); setError('');
      timeout = setTimeout(() => controller.abort('timeout'), 20000);
      try {
        const data = await api(`${endpoint}?${key}`, { signal: controller.signal });
        if (!controller.signal.aborted) setResult(data);
      } catch (err) {
        if (controller.signal.reason === 'timeout') setError('Request timed out. Please retry.');
        else if (!controller.signal.aborted) setError(err.message);
      } finally {
        clearTimeout(timeout);
        if (!controller.signal.aborted || controller.signal.reason === 'timeout') setLoading(false);
      }
    }, 350);
    return () => { clearTimeout(timer); clearTimeout(timeout); controller.abort(); };
  }, [endpoint, key, refreshVersion, retry]);
  return { result, error, loading, reload: () => setRetry((n) => n + 1) };
}
