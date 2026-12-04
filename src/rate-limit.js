/** Небольшой ограничитель частоты запросов в памяти процесса. */
export function createRateLimiter({ limit, windowMs }) {
  const hits = new Map();

  setInterval(() => {
    const border = Date.now() - windowMs;
    for (const [key, times] of hits) {
      const fresh = times.filter((t) => t > border);
      if (fresh.length) hits.set(key, fresh);
      else hits.delete(key);
    }
  }, windowMs).unref();

  return function allow(key) {
    const now = Date.now();
    const times = (hits.get(key) || []).filter((t) => t > now - windowMs);
    if (times.length >= limit) {
      hits.set(key, times);
      return false;
    }
    times.push(now);
    hits.set(key, times);
    return true;
  };
}
