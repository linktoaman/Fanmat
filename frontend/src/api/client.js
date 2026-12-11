const READ_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);
const UNCERTAIN_GATEWAY_STATUSES = new Set([502, 503, 504]);

export class ApiError extends Error {
  constructor(kind, message, { status = null, fieldErrors = {}, cause } = {}) {
    super(message, { cause });
    this.name = 'ApiError';
    this.kind = kind;
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

function getFieldErrors(detail) {
  if (!Array.isArray(detail)) {
    return {};
  }

  return Object.fromEntries(detail.flatMap((issue) => {
    if (!Array.isArray(issue?.loc) || typeof issue.msg !== 'string') {
      return [];
    }

    const field = issue.loc.slice(1).join('.');
    return field ? [[field, issue.msg]] : [];
  }));
}

function makeHttpError(status, payload) {
  if (status === 409) {
    return new ApiError('conflict', 'The request conflicts with the current state.', { status });
  }

  const fieldErrors = getFieldErrors(payload?.detail);
  if (status === 422 || (status === 400 && Object.keys(fieldErrors).length > 0)) {
    return new ApiError('fields', 'Check the submitted information.', { status, fieldErrors });
  }

  return new ApiError('http', 'The API could not complete the request.', { status });
}

export async function requestApi(path, { method = 'GET', json, headers, signal } = {}) {
  if (!path.startsWith('/api/')) {
    throw new TypeError('API requests must use a same-origin /api/ path.');
  }

  const requestMethod = method.toUpperCase();
  const isRead = READ_METHODS.has(requestMethod);
  const requestHeaders = new Headers(headers);
  requestHeaders.set('Accept', 'application/json');
  const body = json === undefined ? undefined : JSON.stringify(json);
  if (body !== undefined) {
    requestHeaders.set('Content-Type', 'application/json');
  }

  let response;
  try {
    response = await fetch(path, {
      method: requestMethod,
      headers: requestHeaders,
      body,
      signal,
      mode: 'same-origin',
      credentials: 'same-origin',
      redirect: 'error',
    });
  } catch (cause) {
    if (!isRead) {
      throw new ApiError('uncertain', 'The request outcome could not be confirmed.', { cause });
    }
    if (signal?.aborted) {
      throw cause;
    }
    throw new ApiError('network', 'The API could not be reached.', { cause });
  }

  if (!response.ok) {
    if (!isRead && UNCERTAIN_GATEWAY_STATUSES.has(response.status)) {
      throw new ApiError('uncertain', 'The request outcome could not be confirmed.', {
        status: response.status,
      });
    }
    const payload = await response.json().catch(() => null);
    throw makeHttpError(response.status, payload);
  }

  if (requestMethod === 'HEAD' || response.status === 204 || response.status === 205) {
    return null;
  }

  try {
    return await response.json();
  } catch (cause) {
    if (!isRead) {
      throw new ApiError('uncertain', 'The request outcome could not be confirmed.', { cause });
    }
    if (signal?.aborted) {
      throw cause;
    }
    if (!(cause instanceof SyntaxError)) {
      throw new ApiError('network', 'The API response could not be read.', { cause });
    }
    throw new ApiError('response', 'The API did not return valid JSON.', { cause });
  }
}

export async function getHealth({ signal } = {}) {
  const health = await requestApi('/api/health', { signal });
  if (health?.status !== 'ok') {
    throw new ApiError('response', 'The API did not return a recognized health status.');
  }
  return health;
}
