import { useCallback, useEffect, useState } from "react";
import api, { getErrorMessage } from "./api";

// Loads `url` (GET) and exposes { data, error, loading, reload, setData }.
// Pass `null` as url to skip the request. Re-fetches when url or params change.
// State is only set from the request callbacks, never synchronously inside the effect.
export function useApi(url, params) {
  const paramsKey = JSON.stringify(params ?? {});
  const resource = url ? `${url}|${paramsKey}` : null;
  const [nonce, setNonce] = useState(0);
  const requestKey = resource ? `${resource}|${nonce}` : null;
  const [result, setResult] = useState({ requestKey: null, resource: null, data: null, error: null });

  useEffect(() => {
    if (!url) return;
    let cancelled = false;
    const key = `${url}|${paramsKey}|${nonce}`;
    const res = `${url}|${paramsKey}`;
    api.get(url, { params: JSON.parse(paramsKey) })
      .then((r) => { if (!cancelled) setResult({ requestKey: key, resource: res, data: r.data, error: null }); })
      .catch((err) => { if (!cancelled) setResult({ requestKey: key, resource: res, data: null, error: getErrorMessage(err) }); });
    return () => { cancelled = true; };
  }, [url, paramsKey, nonce]);

  const reload = useCallback(() => setNonce((n) => n + 1), []);
  const setData = useCallback((updater) =>
    setResult((r) => ({ ...r, data: typeof updater === "function" ? updater(r.data) : updater })), []);

  const loading = Boolean(requestKey) && result.requestKey !== requestKey;
  // On reload of the same resource keep the previous data visible instead of flashing a skeleton.
  const stale = result.resource !== resource;
  return {
    data: stale ? null : result.data,
    error: loading ? null : result.error,
    loading,
    reload,
    setData,
  };
}
