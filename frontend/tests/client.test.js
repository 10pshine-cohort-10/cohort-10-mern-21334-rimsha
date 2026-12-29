import { request, tokenStore } from '../src/api/client';

const reply = (status, body) => ({ status, ok: status < 400, json: async () => body });

describe('API client', () => {
  beforeEach(() => {
    global.fetch = jest.fn();
  });

  it('sends the token and a JSON body', async () => {
    tokenStore.set('abc');
    fetch.mockResolvedValue(reply(200, { ok: true }));

    await expect(request('/notes', { method: 'POST', body: { title: 't' } }))
      .resolves.toEqual({ ok: true });

    const [url, options] = fetch.mock.calls[0];
    expect(url).toBe('/api/notes');
    expect(options.headers.Authorization).toBe('Bearer abc');
    expect(options.body).toBe('{"title":"t"}');
  });

  it('returns null for empty responses', async () => {
    fetch.mockResolvedValue(reply(204));
    await expect(request('/notes/1', { method: 'DELETE' })).resolves.toBeNull();
  });

  it('throws the server message and announces an expired session', async () => {
    tokenStore.set('old');
    const listener = jest.fn();
    window.addEventListener('auth:expired', listener);
    fetch.mockResolvedValue(reply(401, { message: 'Session expired' }));

    await expect(request('/notes')).rejects.toThrow('Session expired');
    expect(listener).toHaveBeenCalled();
    window.removeEventListener('auth:expired', listener);
  });
});
