import { apiFetch } from './api';

afterEach(() => {
  localStorage.clear();
  jest.restoreAllMocks();
  delete global.fetch;
});

test('apiFetch attaches the current bearer token', async () => {
  localStorage.setItem('authToken', 'test-token');
  const fetchSpy = global.fetch = jest.fn().mockResolvedValue({ status: 200 });

  await apiFetch('/api/coolers_available');

  const [, options] = fetchSpy.mock.calls[0];
  expect(options.headers.get('Authorization')).toBe('Bearer test-token');
});

test('apiFetch clears an expired token and notifies the app', async () => {
  localStorage.setItem('authToken', 'expired-token');
  const dispatchSpy = jest.spyOn(window, 'dispatchEvent');
  global.fetch = jest.fn().mockResolvedValue({ status: 401 });

  await apiFetch('/api/coolers_available');

  expect(localStorage.getItem('authToken')).toBeNull();
  expect(dispatchSpy).toHaveBeenCalledWith(expect.objectContaining({ type: 'auth:expired' }));
});
