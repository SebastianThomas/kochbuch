// Allows `max` calls per key and time window. Kept in memory: there is one
// replica, and forgetting the counts on a restart is fine.
const rateLimit = (max, windowMs) => {
  const windows = new Map();

  return {
    take(key) {
      const now = Date.now();
      const current = windows.get(key);
      if (!current || current.end <= now) {
        windows.set(key, { count: 1, end: now + windowMs });
        return true;
      }
      current.count += 1;
      return current.count <= max;
    },
    reset(key) {
      windows.delete(key);
    },
  };
};

module.exports = rateLimit;
