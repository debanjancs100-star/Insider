import { useRef, useState, type PointerEvent } from 'react';

const ESTATES = [
  { id: 'estate-1', src: '/showcase/estate-1.jpg', alt: 'Modern cantilevered villa with infinity pool' },
  { id: 'estate-2', src: '/showcase/estate-2.jpg', alt: 'Contemporary timber and glass residence at twilight' },
  { id: 'estate-3', src: '/showcase/estate-3.jpg', alt: 'Open-plan architectural living room overlooking terrace' },
];

function MovableImageCard({ src, alt }: { src: string; alt: string }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, px: 50, py: 50, active: false });

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - y) * 14,
      ry: (x - 0.5) * 16,
      px: x * 100,
      py: y * 100,
      active: true,
    });
  };

  const onLeave = () => {
    setTilt({ rx: 0, ry: 0, px: 50, py: 50, active: false });
  };

  return (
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
        className="relative bg-[#f2f3ef] p-3 rounded-[28px] shadow-[0_24px_60px_rgba(16,21,13,0.32)] hover:shadow-[0_36px_84px_rgba(10,14,8,0.48)] cursor-grab active:cursor-grabbing"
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

        <div className="relative w-full aspect-[4/3] rounded-[20px] overflow-hidden bg-[#dfe3d8]">
          <img
            src={src}
            alt={alt}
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
        </div>
      </div>
    </div>
  );
}

export function MovableShowcase() {
  return (
    <section className="max-w-[1440px] mx-auto px-6 md:px-10 py-14 md:py-16 border-b border-white/10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div className="max-w-2xl">
          <p className="text-[#b7cca8] text-[11px] uppercase tracking-[0.22em] font-medium mb-2">
            Curated Residences
          </p>
          <h2 className="text-3xl md:text-4xl font-light tracking-tight text-white">
            Architecture, experienced before completion.
          </h2>
        </div>
        <p className="max-w-sm text-xs md:text-sm font-light text-white/60 leading-relaxed">
          Every residence on INSIDER is presented with spatial fidelity — from structural massing to interior light.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
        {ESTATES.map((item) => (
          <MovableImageCard key={item.id} src={item.src} alt={item.alt} />
        ))}
      </div>
    </section>
  );
}
