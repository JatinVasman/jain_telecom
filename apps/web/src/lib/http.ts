/**
 * Same-origin JSON client. Authentication lives in HttpOnly cookies; when the short-lived access
 * token has expired the request is retried once after silently renewing the session.
 */

const API_BASE = '/api/v1';

// Non-sensitive hint that a session may exist. Lets anonymous visitors skip auth calls entirely.
const SESSION_HINT_KEY = 'js_has_session';

export class HttpError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = 'HttpError';
  }
}

export function hasSessionHint(): boolean {
  try {
    return window.localStorage.getItem(SESSION_HINT_KEY) === '1';
  } catch {
    return true; // Storage blocked: fall back to asking the server
  }
}

export function setSessionHint(active: boolean): void {
  try {
    if (active) window.localStorage.setItem(SESSION_HINT_KEY, '1');
    else window.localStorage.removeItem(SESSION_HINT_KEY);
  } catch {
    // Storage blocked: the hint is only an optimisation
  }
}

function send(path: string, options: RequestInit): Promise<Response> {
  return fetch(`${API_BASE}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options.headers },
    credentials: 'include',
  });
}

let pendingRefresh: Promise<boolean> | null = null;

function refreshSession(): Promise<boolean> {
  // Parallel requests share a single refresh
  pendingRefresh ??= send('/auth/refresh', { method: 'POST' })
    .then((res) => {
      if (res.status === 401) setSessionHint(false);
      return res.ok;
    })
    .catch(() => false)
    .finally(() => {
      pendingRefresh = null;
    });
  return pendingRefresh;
}

export async function request<T>(
  path: string,
  options: RequestInit = {},
  { renewSession = true }: { renewSession?: boolean } = {},
): Promise<T> {
  let response: Response;
  try {
    response = await send(path, options);
    if (response.status === 401 && renewSession && hasSessionHint() && (await refreshSession())) {
      response = await send(path, options);
    }
  } catch {
    throw new HttpError('Unable to reach the server. Check your connection and try again.', 0);
  }

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new HttpError(describeError(response.status, data), response.status);
  }
  return data as T;
}

function describeError(status: number, data: { message?: string | string[] } | null): string {
  const message = Array.isArray(data?.message) ? data?.message.join('. ') : data?.message;
  if (message) return message;
  return status >= 500
    ? 'Our service is temporarily unavailable. Please try again in a few minutes.'
    : `Request failed (${status}). Please try again.`;
}
