import { describe, expect, it, vi } from 'vitest';
import {
  APP_INVENTOR_CODE_URL,
  checkAppInventorConnectivity,
} from '../connectivityCheck';

describe('MIT App Inventor Connectivity Pre-Check (Stage 8)', () => {
  it('returns navigator_offline immediately when browser is offline without calling fetch', async () => {
    const fetchSpy = vi.fn();
    const res = await checkAppInventorConnectivity({
      isNavigatorOnline: () => false,
      fetchFn: fetchSpy as unknown as typeof fetch,
    });

    expect(res).toEqual({
      reachable: false,
      online: false,
      checkedUrl: APP_INVENTOR_CODE_URL,
      reason: 'navigator_offline',
    });
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('returns reachable=true when HEAD no-cors probe resolves', async () => {
    const fetchSpy = vi.fn(async () => new Response(null, { status: 200 }));
    const res = await checkAppInventorConnectivity({
      isNavigatorOnline: () => true,
      fetchFn: fetchSpy as unknown as typeof fetch,
    });

    expect(res.reachable).toBe(true);
    expect(res.online).toBe(true);
    expect(res.reason).toBe('ok');
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });

  it('returns network_or_blocked cleanly when fetch rejects', async () => {
    const fetchSpy = vi.fn(async () => {
      throw new TypeError('Failed to fetch');
    });
    const res = await checkAppInventorConnectivity({
      isNavigatorOnline: () => true,
      fetchFn: fetchSpy as unknown as typeof fetch,
    });

    expect(res.reachable).toBe(false);
    expect(res.online).toBe(true);
    expect(res.reason).toBe('network_or_blocked');
  });

  it('aborts and classifies timeout cleanly when server hangs', async () => {
    const fetchSpy = vi.fn(
      (_url: RequestInfo | URL, init?: RequestInit) =>
        new Promise<Response>((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => {
            const err = new Error('Aborted');
            err.name = 'AbortError';
            reject(err);
          });
        })
    );

    const res = await checkAppInventorConnectivity({
      isNavigatorOnline: () => true,
      fetchFn: fetchSpy as unknown as typeof fetch,
      timeoutMs: 15,
    });

    expect(res.reachable).toBe(false);
    expect(res.reason).toBe('timeout');
  });
});
