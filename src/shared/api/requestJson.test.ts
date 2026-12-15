import { expect, it, vi } from 'vitest';
import { requestJson } from './requestJson';

const URL = '/locations';

function isNumberArray(value: unknown): value is number[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'number');
}

it('returns validated data and forwards the abort signal', async () => {
  const controller = new AbortController();
  const transport = vi
    .fn()
    .mockResolvedValue(new Response(JSON.stringify([1, 2, 3]), { status: 200 }));

  await expect(requestJson(transport, URL, isNumberArray, controller.signal)).resolves.toEqual([
    1, 2, 3,
  ]);

  expect(transport).toHaveBeenCalledWith(URL, {
    signal: controller.signal,
  });
});

it('uses the message from an HTTP error response', async () => {
  const transport = vi.fn().mockResolvedValue(
    new Response(JSON.stringify({ message: 'Not found' }), {
      status: 404,
    }),
  );

  await expect(requestJson(transport, URL, isNumberArray)).rejects.toThrow('Not found');
});

it.each(['', '{}', '{"message":42}'])(
  'uses the HTTP status when the error body has no valid message: %j',
  async (body) => {
    const transport = vi.fn().mockResolvedValue(new Response(body, { status: 500 }));

    await expect(requestJson(transport, URL, isNumberArray)).rejects.toThrow('HTTP 500');
  },
);

it('rejects malformed JSON in a successful response', async () => {
  const transport = vi.fn().mockResolvedValue(new Response('broken JSON', { status: 200 }));

  await expect(requestJson(transport, URL, isNumberArray)).rejects.toThrow(
    'Corrupted transmission.',
  );
});

it('rejects data that fails validation', async () => {
  const transport = vi
    .fn()
    .mockResolvedValue(new Response(JSON.stringify([1, 'invalid']), { status: 200 }));

  await expect(requestJson(transport, URL, isNumberArray)).rejects.toThrow(
    'Corrupted transmission.',
  );
});

it('rejects when the request is aborted before the transport returns', async () => {
  const controller = new AbortController();

  const transport = vi.fn().mockImplementation(() => {
    controller.abort();

    return Promise.resolve(new Response(JSON.stringify([1, 2, 3]), { status: 200 }));
  });

  await expect(requestJson(transport, URL, isNumberArray, controller.signal)).rejects.toMatchObject(
    { name: 'AbortError' },
  );
});
