import { useEffect, useState } from 'react';

const DEFAULT_REFRESH_MS = 60_000;

/** Keeps displayed time fresh without forcing the whole app to render every second. */
export function useLiveClock(intervalMs = DEFAULT_REFRESH_MS) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const refresh = () => setNow(new Date());
    const timer = window.setInterval(refresh, Math.max(1_000, intervalMs));
    document.addEventListener('visibilitychange', refresh);
    window.addEventListener('focus', refresh);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
      window.removeEventListener('focus', refresh);
    };
  }, [intervalMs]);

  return now;
}
