import { createElement, useEffect, useRef, useState } from 'react';
import { useMediaUrl } from '../lib/hooks';

export function ThreeDViewer({ modelPath, walkthroughUrl, title }: { modelPath: string | null; walkthroughUrl: string | null; title: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [fs, setFs] = useState(false);
  const src = useMediaUrl(modelPath);

  useEffect(() => { if (modelPath) import('@google/model-viewer'); }, [modelPath]);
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
            createElement('model-viewer', {
              src, alt: `3D model of ${title}`, 'camera-controls': true, 'auto-rotate': true,
              'shadow-intensity': '1', exposure: '0.9', style: { width: '100%', height: '100%', backgroundColor: 'transparent' },
            })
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
