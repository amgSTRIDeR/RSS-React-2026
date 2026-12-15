export function readStorage<T>(
  key: string,
  fallback: T,
  validate: (value: unknown) => value is T,
): T {
  try {
    const stored = localStorage.getItem(key);

    if (stored === null) return fallback;

    const parsed: unknown = JSON.parse(stored);

    return validate(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}
