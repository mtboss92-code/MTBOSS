'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

/** Component-local requests: private responses are never shared across sessions. */
export function useServerList(endpoint, params, { debounce = 350, enabled = true } = {}) {
  const key = new URLSearchParams(Object.entries(params).filter(([, value]) => value !== '' && value != null)).toString();
  const active = useRef(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [status, setStatus] = useState(null);
  const load = useCallback(async () => {
    if (!enabled) return;
    active.current?.abort();
    const request = new AbortController();
    active.current = request;
    const timeout = setTimeout(() => request.abort('timeout'), 20000);
    setLoading(true); setError('');
    try {
      const response = await fetch(`${endpoint}?${key}`, { signal: request.signal, cache: 'no-store' });
      const json = await response.json();
      if (request.signal.aborted || active.current !== request) return;
      setStatus(response.status);
      if (!response.ok || !json.success) throw new Error(json.error || 'Unable to load data. Please try again.');
      setResult(json);
    } catch (err) {
      if (active.current !== request) return;
      if (request.signal.reason === 'timeout') setError('Request timed out. Please try again.');
      else if (!request.signal.aborted) setError(err.message || 'Unable to load data. Please try again.');
    } finally {
      clearTimeout(timeout);
      if (active.current === request && (!request.signal.aborted || request.signal.reason === 'timeout')) setLoading(false);
    }
  }, [endpoint, key, enabled]);
  useEffect(() => {
    // Cancel immediately on input changes, before the debounce elapses.
    active.current?.abort();
    const timer = setTimeout(load, debounce);
    return () => { clearTimeout(timer); active.current?.abort(); };
  }, [load, debounce]);
  return { result, loading, error, status, reload: load };
}
