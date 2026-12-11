export const APP_INVENTOR_CODE_URL = 'https://code.appinventor.mit.edu/' as const;
export const APP_INVENTOR_AI2_URL = 'https://ai2.appinventor.mit.edu/' as const;

export interface ConnectivityCheckResult {
  reachable: boolean;
  online: boolean;
  checkedUrl: string;
  reason: 'ok' | 'navigator_offline' | 'network_or_blocked' | 'timeout';
}

export interface ConnectivityCheckOptions {
  url?: string;
  timeoutMs?: number;
  isNavigatorOnline?: () => boolean;
  fetchFn?: typeof fetch;
}

/**
 * Runs a non-blocking browser connectivity pre-check before handing students off
 * to MIT App Inventor. Never throws; classifies offline, timeout, and network
 * firewall block cleanly so S07 can pivot straight to the offline fallback kit.
 */
export async function checkAppInventorConnectivity(
  options?: ConnectivityCheckOptions
): Promise<ConnectivityCheckResult> {
  const checkedUrl = options?.url ?? APP_INVENTOR_CODE_URL;
  const timeoutMs = options?.timeoutMs ?? 3500;
  const navigatorOnline =
    options?.isNavigatorOnline?.() ??
    (typeof navigator !== 'undefined' ? navigator.onLine : true);

  if (!navigatorOnline) {
    return {
      reachable: false,
      online: false,
      checkedUrl,
      reason: 'navigator_offline',
    };
  }

  const fetchImpl = options?.fetchFn ?? (typeof fetch === 'function' ? fetch : undefined);
  if (!fetchImpl) {
    return {
      reachable: false,
      online: true,
      checkedUrl,
      reason: 'network_or_blocked',
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => {
    controller.abort();
  }, timeoutMs);

  try {
    await fetchImpl(checkedUrl, {
      method: 'HEAD',
      mode: 'no-cors',
      cache: 'no-store',
      signal: controller.signal,
    });
    return {
      reachable: true,
      online: true,
      checkedUrl,
      reason: 'ok',
    };
  } catch (err) {
    const isAbort =
      controller.signal.aborted ||
      (err instanceof Error && err.name === 'AbortError');
    return {
      reachable: false,
      online: navigatorOnline,
      checkedUrl,
      reason: isAbort ? 'timeout' : 'network_or_blocked',
    };
  } finally {
    clearTimeout(timer);
  }
}
