import { useCallback, useEffect, useRef, useState } from 'react';
import { getUrl, uploadData } from 'aws-amplify/storage';
import { fetchAuthSession } from 'aws-amplify/auth';

const mediaUrlCache = new Map<string, { url: string; exp: number }>();
let modelViewerPromise: Promise<unknown> | null = null;

/** Preload the @google/model-viewer bundle once so 3D viewports open without JS waterfall delay. */
export function preloadModelViewer() {
  if (!modelViewerPromise) {
    modelViewerPromise = import('@google/model-viewer');
  }
  return modelViewerPromise;
}

export function useAsync<T>(fn: () => Promise<T>, deps: unknown[]) {
  const [state, setState] = useState<{ data: T | undefined; error: Error | null; loading: boolean }>({ data: undefined, error: null, loading: true });
  const fnRef = useRef(fn);
  fnRef.current = fn;
  const run = useCallback(() => {
    let live = true;
    setState((s) => ({ ...s, loading: true }));
    fnRef.current().then(
      (data) => live && setState({ data, error: null, loading: false }),
      (error) => live && setState({ data: undefined, error, loading: false }),
    );
    return () => { live = false; };
  }, []);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(run, deps);
  return { ...state, reload: run };
}

/** Short-lived S3 URL for a path under media/, with in-memory caching. */
export function useMediaUrl(path?: string | null) {
  const [url, setUrl] = useState<string | null>(() => {
    if (typeof path !== 'string' || !path) return null;
    if (path.startsWith('http://') || path.startsWith('https://')) return path;
    const cached = mediaUrlCache.get(path);
    return cached && cached.exp > Date.now() ? cached.url : null;
  });

  useEffect(() => {
    let live = true;
    if (typeof path !== 'string' || !path) { setUrl(null); return; }
    if (path.startsWith('http://') || path.startsWith('https://')) {
      setUrl(path);
      return;
    }
    if (!path.startsWith('media/')) { setUrl(null); return; }
    const cached = mediaUrlCache.get(path);
    if (cached && cached.exp > Date.now()) {
      setUrl(cached.url);
      return;
    }
    getUrl({ path, options: { expiresIn: 3600 } }).then(
      (r) => {
        const nextUrl = r.url.toString();
        mediaUrlCache.set(path, { url: nextUrl, exp: Date.now() + 3000 * 1000 });
        if (live) setUrl(nextUrl);
      },
      () => live && setUrl(null),
    );
    return () => { live = false; };
  }, [path]);
  return url;
}

export async function uploadMedia(file: File, kind: string, onProgress?: (pct: number) => void) {
  const { identityId } = await fetchAuthSession();
  if (!identityId) throw new Error('You must be signed in to upload.');
  const ext = (file.name.split('.').pop() || 'bin').toLowerCase().replace(/[^a-z0-9]/g, '');
  const path = `media/${identityId}/${kind}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  let contentType = file.type || undefined;
  if (!contentType) {
    if (ext === 'glb') contentType = 'model/gltf-binary';
    else if (ext === 'gltf') contentType = 'model/gltf+json';
    else if (ext === 'png') contentType = 'image/png';
    else if (ext === 'jpg' || ext === 'jpeg') contentType = 'image/jpeg';
    else if (ext === 'webp') contentType = 'image/webp';
    else if (ext === 'svg') contentType = 'image/svg+xml';
  }

  await uploadData({
    path,
    data: file,
    options: {
      contentType,
      onProgress: ({ transferredBytes, totalBytes }) => totalBytes && onProgress?.(Math.round((transferredBytes / totalBytes) * 100)),
    },
  }).result;
  return path;
}
