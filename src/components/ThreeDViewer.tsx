import { createElement, useEffect, useRef, useState } from 'react';
import { preloadModelViewer, useMediaUrl } from '../lib/hooks';

export function ThreeDViewer({ modelPath, walkthroughUrl, title }: { modelPath: string | null; walkthroughUrl: string | null; title: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<HTMLElement | null>(null);
  const [fs, setFs] = useState(false);
  const [progress, setProgress] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const src = useMediaUrl(modelPath);

  useEffect(() => {
    if (modelPath) preloadModelViewer();
  }, [modelPath]);

  useEffect(() => {
    setLoaded(false);
    setProgress(0);
  }, [src]);

  useEffect(() => {
    const el = viewerRef.current;
    if (!el || !src) return;
    const onProgress = (e: Event) => {
      const pct = Math.round(((e as CustomEvent<{ totalProgress: number }>).detail?.totalProgress ?? 0) * 100);
      setProgress(pct);
    };
    const onLoad = () => {
      setProgress(100);
      setLoaded(true);
    };
    el.addEventListener('progress', onProgress);
    el.addEventListener('load', onLoad);
    return () => {
      el.removeEventListener('progress', onProgress);
      el.removeEventListener('load', onLoad);
    };
  }, [src]);

  useEffect(() => {
    const on = () => setFs(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', on);
    return () => document.removeEventListener('fullscreenchange', on);
  }, []);

  const toggle = () => (document.fullscreenElement ? document.exitFullscreen() : wrap.current?.requestFullscreen?.());

  return (
    <div className="space-y-4">
      <div ref={wrap} className="w-full aspect-video bg-card border border-white/12 rounded-[24px] overflow-hidden flex flex-col">
        <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between bg-[#262b23]/70">
          <span className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.18em] text-white/65 font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-[#b7cca8]" aria-hidden="true" />
            Interactive 3D Preview
          </span>
          <button
            onClick={toggle}
            className="px-3 py-1 rounded-full bg-white/[0.06] border border-white/10 text-[10px] uppercase tracking-[0.14em] text-white/70 hover:text-white hover:bg-white/[0.12] transition-colors cursor-pointer"
          >
            {fs ? 'Exit fullscreen' : 'Fullscreen'}
          </button>
        </div>
        <div className="flex-1 relative overflow-hidden bg-[#242821]">
          {src ? (
            <>
              {createElement('model-viewer', {
                ref: viewerRef,
                src,
                alt: `3D model of ${title}`,
                loading: 'eager',
                reveal: 'auto',
                'interaction-prompt': 'none',
                'camera-controls': true,
                'auto-rotate': true,
                'shadow-intensity': '0.6',
                exposure: '0.95',
                style: {
                  width: '100%',
                  height: '100%',
                  backgroundColor: 'transparent',
                  opacity: loaded ? 1 : 0,
                  transition: 'opacity 300ms ease',
                },
              })}
              {!loaded && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-8 pointer-events-none">
                  <span className="text-[11px] font-normal uppercase tracking-[0.2em] text-white/65">
                    {progress > 0 ? `Streaming 3D model… ${progress}%` : 'Initializing 3D viewport…'}
                  </span>
                  <div className="w-48 h-1 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full bg-[#b7cca8] transition-all duration-200"
                      style={{ width: `${Math.max(progress, 8)}%` }}
                    />
                  </div>
                </div>
              )}
            </>
          ) : modelPath ? (
            <div className="absolute inset-0 grid place-items-center">
              <span className="text-[11px] font-normal uppercase tracking-[0.2em] text-white/55">Preparing 3D stream…</span>
            </div>
          ) : (
            <div className="absolute inset-0 grid place-items-center">
              <span className="text-[11px] font-normal uppercase tracking-[0.2em] text-white/45">Awaiting 3D model</span>
            </div>
          )}
        </div>
      </div>
      {walkthroughUrl && (
        <a
          href={walkthroughUrl}
          target="_blank"
          rel="noopener noreferrer nofollow"
          className="sylva-liquid-pill block w-full text-center py-4 text-xs uppercase tracking-[0.18em] font-medium"
        >
          Launch Unreal Engine Walkthrough
        </a>
      )}
    </div>
  );
}
