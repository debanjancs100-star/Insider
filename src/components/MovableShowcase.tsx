import { useRef, useState, type PointerEvent } from 'react';
import { Link } from 'react-router-dom';
import type { Listing } from '../lib/amplify';
import { useMediaUrl } from '../lib/hooks';

type FallbackStudy = {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  tag: string;
  localImage: string;
};

const FALLBACKS: FallbackStudy[] = [
  {
    id: 'ethos',
    index: '01',
    title: 'Moss & Stone Pavilion',
    subtitle: 'Biophilic off-plan residence study',
    tag: '3D Spatial Study',
    localImage: '/landing-pages/inner-green-assets/card-ethos.jpg',
  },
  {
    id: 'grove',
    index: '02',
    title: 'Misty Grove Sanctuary',
    subtitle: 'Native-terrain architectural integration',
    tag: 'Unreal Walkthrough',
    localImage: '/landing-pages/inner-green-assets/card-ecostove.jpg',
  },
];

function MovableCard({
  index,
  title,
  subtitle,
  tag,
  coverPath,
  localImage,
  to,
}: {
  index: string;
  title: string;
  subtitle: string;
  tag: string;
  coverPath?: string | null;
  localImage?: string;
  to?: string;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, px: 50, py: 50, active: false });
  const mediaUrl = useMediaUrl(coverPath ?? null);
  const imgSrc = mediaUrl || localImage || '/landing-pages/inner-green-assets/card-ethos.jpg';

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    const ry = (x - 0.5) * 16;
    const rx = (0.5 - y) * 14;
    setTilt({ rx, ry, px: x * 100, py: y * 100, active: true });
  };

  const onLeave = () => {
    setTilt({ rx: 0, ry: 0, px: 50, py: 50, active: false });
  };

  const inner = (
    <div style={{ perspective: '1100px' }} className="select-none">
      <div
        ref={cardRef}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateZ(${tilt.active ? 14 : 0}px)`,
          transition: tilt.active
            ? 'transform 120ms cubic-bezier(.22,.61,.36,1), box-shadow 250ms ease'
            : 'transform 550ms cubic-bezier(.16,1,.3,1), box-shadow 550ms ease',
          transformStyle: 'preserve-3d',
        }}
        className="relative bg-[#f2f3ef] text-[#23261f] p-4 sm:p-5 rounded-[28px] shadow-[0_24px_60px_rgba(16,21,13,0.32)] hover:shadow-[0_36px_84px_rgba(10,14,8,0.48)] cursor-grab active:cursor-grabbing"
      >
        {/* Specular 3D sheen following pointer */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[28px] z-20 transition-opacity duration-300"
          style={{
            opacity: tilt.active ? 1 : 0,
            background: `radial-gradient(circle at ${tilt.px}% ${tilt.py}%, rgba(255,255,255,0.36) 0%, rgba(255,255,255,0.06) 42%, transparent 70%)`,
          }}
        />

        {/* Image layer with subtle inner depth parallax */}
        <div
          className="relative w-full aspect-[4/3] rounded-[20px] overflow-hidden bg-[#dfe3d8] mb-5"
          style={{ transform: 'translateZ(20px)' }}
        >
          <img
            src={imgSrc}
            alt={title}
            loading="lazy"
            style={{
              transform: tilt.active
                ? `scale(1.07) translate(${(tilt.px - 50) * -0.14}px, ${(tilt.py - 50) * -0.14}px)`
                : 'scale(1.01) translate(0px, 0px)',
              transition: tilt.active
                ? 'transform 140ms cubic-bezier(.22,.61,.36,1)'
                : 'transform 600ms cubic-bezier(.16,1,.3,1)',
            }}
            className="w-full h-full object-cover will-change-transform"
          />
          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#23261f]/78 backdrop-blur-md text-white text-[10px] font-medium uppercase tracking-[0.14em] border border-white/15">
            {tag}
          </span>
        </div>

        {/* Architectural metadata */}
        <div className="flex items-end justify-between gap-3 px-1.5 pb-1" style={{ transform: 'translateZ(26px)' }}>
          <div className="min-w-0">
            <div className="text-[10px] uppercase tracking-[0.18em] text-[#7c8177] font-medium mb-1">
              {index} · Architectural Study
            </div>
            <h3 className="text-lg font-normal tracking-tight text-[#23261f] truncate">
              {title}
            </h3>
            <p className="text-xs font-light text-[#63685e] mt-0.5 truncate">
              {subtitle}
            </p>
          </div>
          <span className="shrink-0 w-8 h-8 rounded-full bg-[#e3e7dc] text-[#354c2e] grid place-items-center text-xs font-medium">
            ↗
          </span>
        </div>
      </div>
    </div>
  );

  return to ? <Link to={to} className="block">{inner}</Link> : inner;
}

export function MovableShowcase({ projects = [] }: { projects?: Listing[] }) {
  const featured = projects.slice(0, 3);
  const cards = [
    ...featured.map((p, i) => ({
      key: p.id,
      index: String(i + 1).padStart(2, '0'),
      title: p.title,
      subtitle: p.location || p.developer || 'Verified off-plan development',
      tag: p.hasModel ? '3D Model' : 'Off-Plan',
      coverPath: p.coverPath,
      localImage: FALLBACKS[i % FALLBACKS.length].localImage,
      to: `/projects/${p.slug}`,
    })),
    ...FALLBACKS.slice(0, Math.max(0, 3 - featured.length)).map((f, idx) => ({
      key: f.id,
      index: String(featured.length + idx + 1).padStart(2, '0'),
      title: f.title,
      subtitle: f.subtitle,
      tag: f.tag,
      coverPath: null,
      localImage: f.localImage,
      to: undefined,
    })),
  ];

  return (
    <section className="max-w-[1440px] mx-auto px-6 md:px-10 py-14 md:py-16 border-b border-white/10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
        <div>
          <p className="text-[#b7cca8] text-[11px] uppercase tracking-[0.22em] font-medium mb-2">
            Spatial Preview
          </p>
          <h2 className="text-3xl md:text-4xl font-light tracking-tight text-white">
            Architectural studies in 3D perspective
          </h2>
        </div>
        <p className="text-xs uppercase tracking-[0.16em] text-white/50">
          Move pointer across cards to inspect depth
        </p>
      </div>

      <div className={`grid grid-cols-1 gap-7 ${cards.length === 2 ? 'md:grid-cols-2' : 'md:grid-cols-3'}`}>
        {cards.map((c) => (
          <MovableCard
            key={c.key}
            index={c.index}
            title={c.title}
            subtitle={c.subtitle}
            tag={c.tag}
            coverPath={c.coverPath}
            localImage={c.localImage}
            to={c.to}
          />
        ))}
      </div>
    </section>
  );
}
