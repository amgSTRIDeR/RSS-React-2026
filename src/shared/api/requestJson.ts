export type Transport = (url: string, options?: RequestInit) => Promise<Response>;

export async function requestJson<T>(
  transport: Transport,
  url: string,
  validate: (value: unknown) => value is T,
  signal?: AbortSignal,
): Promise<T> {
  const response = await transport(url, { signal });
  signal?.throwIfAborted();

  if (!response.ok) {
    let body: unknown;
    try {
      body = await response.json();
    } catch {
      signal?.throwIfAborted();
    }
    signal?.throwIfAborted();
    const message =
      typeof body === 'object' &&
      body !== null &&
      'message' in body &&
      typeof body.message === 'string'
        ? body.message
        : `HTTP ${response.status}`;
    throw new Error(message);
  }

  let data: unknown;
  try {
    data = await response.json();
  } catch {
    signal?.throwIfAborted();
    throw new Error('Corrupted transmission.');
  }
  signal?.throwIfAborted();
  if (!validate(data)) throw new Error('Corrupted transmission.');
  return data;
}
