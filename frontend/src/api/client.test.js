import { getHealth, requestApi } from './client.js';

afterEach(() => {
  jest.restoreAllMocks();
});

const API_PATH = '/api/example';

/**
 * 09b2be145b48475b9825f30a1e29ab15 / TASK-002 / AC-002
 * Verifies the relative health URL and same-origin session credentials.
 */
test('checks API liveness on the same origin', async () => {
  const fetchMock = jest.spyOn(globalThis, 'fetch').mockResolvedValue(
    new Response(JSON.stringify({ status: 'ok' }), { status: 200 }),
  );
  const { signal } = new AbortController();

  await expect(getHealth({ signal })).resolves.toEqual({ status: 'ok' });
  expect(fetchMock).toHaveBeenCalledTimes(1);
  expect(fetchMock).toHaveBeenCalledWith('/api/health', expect.objectContaining({
    method: 'GET',
    credentials: 'same-origin',
    mode: 'same-origin',
    signal,
  }));
});

/**
 * 09b2be145b48475b9825f30a1e29ab15 / TASK-002 / AC-002
 * Verifies that the same-origin health check rejects an unexpected payload.
 */
test('rejects an unrecognized health status', async () => {
  jest.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('{}'));

  await expect(getHealth()).rejects.toMatchObject({ kind: 'response' });
});

test('rejects paths outside the relative API namespace before fetching', async () => {
  const fetchMock = jest.spyOn(globalThis, 'fetch');

  await expect(requestApi('/health')).rejects.toThrow(TypeError);
  expect(fetchMock).not.toHaveBeenCalled();
});

test('sends JSON with the supplied headers and returns no content for 204', async () => {
  const fetchMock = jest.spyOn(globalThis, 'fetch').mockResolvedValue(
    new Response(null, { status: 204 }),
  );

  await expect(requestApi(API_PATH, {
    method: 'patch', json: { name: 'FanMate' }, headers: { 'If-Match': '"version-1"' },
  })).resolves.toBeNull();
  const [[, options]] = fetchMock.mock.calls;
  expect(options.method).toBe('PATCH');
  expect(options.body).toBe('{"name":"FanMate"}');
  expect(options.headers.get('Content-Type')).toBe('application/json');
  expect(options.headers.get('If-Match')).toBe('"version-1"');
});

test.each([
  ['HEAD', 200],
  ['GET', 205],
])('does not parse a JSON body for %s with status %i', async (method, status) => {
  jest.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(null, { status }));

  await expect(requestApi(API_PATH, { method })).resolves.toBeNull();
});

test.each([400, 422])('maps HTTP %i validation errors to their fields', async (status) => {
  jest.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(JSON.stringify({
    detail: [
      { loc: ['body', 'guest', 'name'], msg: 'Name is required' },
      { loc: ['body'], msg: 'Body is invalid' },
      { loc: 'invalid', msg: 'Malformed issue' },
    ],
  }), { status }));

  await expect(requestApi(API_PATH, { method: 'POST' })).rejects.toMatchObject({
    kind: 'fields', status, fieldErrors: { 'guest.name': 'Name is required' },
  });
});

test('reports a confirmed conflict without replaying the mutation', async () => {
  const fetchMock = jest.spyOn(globalThis, 'fetch').mockResolvedValue(
    new Response('{}', { status: 409 }),
  );

  await expect(requestApi(API_PATH, { method: 'PATCH' })).rejects.toMatchObject({
    kind: 'conflict', status: 409,
  });
  expect(fetchMock).toHaveBeenCalledTimes(1);
});

test.each([502, 503, 504])('reports HTTP %i as uncertain for mutations', async (status) => {
  const fetchMock = jest.spyOn(globalThis, 'fetch').mockResolvedValue(
    new Response('Gateway error', { status }),
  );

  await expect(requestApi(API_PATH, { method: 'POST' })).rejects.toMatchObject({
    kind: 'uncertain', status,
  });
  expect(fetchMock).toHaveBeenCalledTimes(1);
});

test('preserves HTTP status on read failure even without a valid JSON body', async () => {
  jest.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('Timeout', { status: 504 }));

  await expect(requestApi(API_PATH)).rejects.toMatchObject({ kind: 'http', status: 504 });
});

test.each([
  ['GET', 'network'],
  ['POST', 'uncertain'],
])('classifies a failed %s request as %s without replaying it', async (method, kind) => {
  const cause = new TypeError('Connection lost');
  const fetchMock = jest.spyOn(globalThis, 'fetch').mockRejectedValue(cause);

  await expect(requestApi(API_PATH, { method })).rejects.toMatchObject({ kind, cause });
  expect(fetchMock).toHaveBeenCalledTimes(1);
});

test.each(['request', 'body'])('preserves the abort reason during a read %s', async (stage) => {
  const controller = new AbortController();
  controller.abort();
  const { signal } = controller;
  const fetchMock = jest.spyOn(globalThis, 'fetch');
  if (stage === 'request') {
    fetchMock.mockRejectedValue(signal.reason);
  } else {
    const response = new Response('{}');
    jest.spyOn(response, 'json').mockRejectedValue(signal.reason);
    fetchMock.mockResolvedValue(response);
  }

  await expect(requestApi(API_PATH, { signal })).rejects.toBe(signal.reason);
});

test.each([
  ['GET', new SyntaxError('Invalid JSON'), 'response'],
  ['GET', new TypeError('Connection lost'), 'network'],
  ['POST', new TypeError('Connection lost'), 'uncertain'],
])('classifies a %s body failure (%s) as %s', async (method, cause, kind) => {
  const response = new Response('{}');
  jest.spyOn(response, 'json').mockRejectedValue(cause);
  const fetchMock = jest.spyOn(globalThis, 'fetch').mockResolvedValue(response);

  await expect(requestApi(API_PATH, { method })).rejects.toMatchObject({ kind, cause });
  expect(fetchMock).toHaveBeenCalledTimes(1);
});
