import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { SiteNav } from '../components/SiteNav';
import { SiteFooter } from '../components/SiteFooter';
import { ThreeDViewer } from '../components/ThreeDViewer';
import { api, type GalleryItem } from '../lib/amplify';
import { preloadModelViewer, useAsync, useMediaUrl } from '../lib/hooks';
import { formatDate, formatMoneyRange } from '../lib/format';

function GalleryImage({ item, onOpen }: { item: GalleryItem; onOpen: () => void }) {
  const url = useMediaUrl(item.path);
  return (
    <figure className="group bg-card border border-white/12 rounded-[22px] overflow-hidden">
      <button
        type="button"
        onClick={onOpen}
        disabled={!url}
        className="relative block w-full aspect-[4/3] bg-surface overflow-hidden cursor-zoom-in disabled:cursor-default focus:outline-none"
        aria-label={item.caption ? `Expand ${item.caption}` : 'Expand gallery image'}
      >
        {url ? (
          <>
            <img
              src={url}
              alt={item.caption ?? ''}
              className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
            />
            <span className="absolute top-3 right-3 px-3 py-1 rounded-full bg-[#23261f]/75 backdrop-blur-md border border-white/15 text-[10px] uppercase tracking-[0.14em] text-white/90 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
              Expand
            </span>
          </>
        ) : (
          <div className="w-full h-full bg-surface" />
        )}
      </button>
      {item.caption && <figcaption className="p-4 text-xs font-light text-white/70">{item.caption}</figcaption>}
    </figure>
  );
}

function GalleryLightbox({
  items,
  index,
  onClose,
  onChange,
}: {
  items: GalleryItem[];
  index: number;
  onClose: () => void;
  onChange: (next: number) => void;
}) {
  const item = items[index];
  const url = useMediaUrl(item?.path);
  const hasMultiple = items.length > 1;
  const prev = () => onChange((index - 1 + items.length) % items.length);
  const next = () => onChange((index + 1) % items.length);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (hasMultiple && e.key === 'ArrowLeft') onChange((index - 1 + items.length) % items.length);
      else if (hasMultiple && e.key === 'ArrowRight') onChange((index + 1) % items.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [index, items.length, hasMultiple, onClose, onChange]);

  if (!item) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Image gallery preview"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-[#141712]/90 backdrop-blur-md flex flex-col items-center justify-center p-4 md:p-8"
    >
      {/* Top bar */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-6xl flex items-center justify-between mb-4"
      >
        <span className="text-[11px] uppercase tracking-[0.18em] text-white/60 font-medium">
          {index + 1} / {items.length}
        </span>
        <button
          type="button"
          onClick={onClose}
          className="sylva-dock px-4 py-2 rounded-full text-[11px] uppercase tracking-[0.16em] text-white/85 hover:text-white cursor-pointer"
        >
          Close ✕
        </button>
      </div>

      {/* Image stage */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative flex items-center justify-center max-w-6xl w-full"
      >
        {hasMultiple && (
          <button
            type="button"
            onClick={prev}
            aria-label="Previous image"
            className="sylva-dock absolute left-2 md:left-4 z-10 w-11 h-11 rounded-full grid place-items-center text-white/85 hover:text-white cursor-pointer"
          >
            ←
          </button>
        )}

        {url ? (
          <img
            src={url}
            alt={item.caption ?? ''}
            className="max-h-[78vh] max-w-full object-contain rounded-[24px] shadow-[0_32px_90px_rgba(0,0,0,0.55)] border border-white/10"
          />
        ) : (
          <div className="w-full max-w-3xl aspect-[4/3] rounded-[24px] bg-[#242821] grid place-items-center text-xs uppercase tracking-[0.18em] text-white/50">
            Loading image…
          </div>
        )}

        {hasMultiple && (
          <button
            type="button"
            onClick={next}
            aria-label="Next image"
            className="sylva-dock absolute right-2 md:right-4 z-10 w-11 h-11 rounded-full grid place-items-center text-white/85 hover:text-white cursor-pointer"
          >
            →
          </button>
        )}
      </div>

      {item.caption && (
        <p
          onClick={(e) => e.stopPropagation()}
          className="mt-4 text-sm font-light text-white/80 text-center max-w-2xl"
        >
          {item.caption}
        </p>
      )}
    </div>
  );
}

export default function ProjectDetail() {
  const { slug = '' } = useParams();
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  useEffect(() => { preloadModelViewer(); }, []);
  const { data, loading, error } = useAsync(() => api.getPublished(slug), [slug]);

  if (loading) {
    return (
      <div className="min-h-screen">
        <SiteNav />
        <p className="p-16 text-center text-xs uppercase tracking-[0.18em] text-white/55">Loading…</p>
      </div>
    );
  }
  if (error) return <div className="p-10 text-center text-white/65">{error.message}</div>;
  if (!data) {
    return (
      <div className="min-h-screen">
        <SiteNav />
        <div className="p-16 text-center max-w-xl mx-auto">
          <p className="text-[#b7cca8] text-[11px] uppercase tracking-[0.22em] mb-4">Listing unavailable</p>
          <h1 className="text-4xl font-light tracking-tight mb-6">This project isn't published</h1>
          <Link to="/" className="sylva-paper-pill inline-flex items-center px-6 py-3 text-xs uppercase tracking-[0.16em] font-medium">
            ← Back to marketplace
          </Link>
        </div>
      </div>
    );
  }
  const { project, profile } = data;

  return (
    <div className="min-h-screen">
      <title>{`${project.title} — INSIDER`}</title>
      <meta name="description" content={project.description.slice(0, 155)} />
      <SiteNav />

      <div className="max-w-[1440px] mx-auto px-6 md:px-10 pt-10 pb-10 border-b border-white/10">
        <Link to="/" className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-white/60 hover:text-white transition-colors">
          ← Marketplace
        </Link>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-8 items-end">
          <div>
            <p className="text-[#b7cca8] text-[11px] font-medium uppercase tracking-[0.22em] mb-4">
              {project.location || 'Location TBA'}
            </p>
            <h1 className="text-4xl md:text-6xl font-light tracking-[-0.02em] leading-[1.05]">
              {project.title}
            </h1>
            {profile && (
              <div className="flex flex-wrap items-center gap-3 text-xs uppercase tracking-[0.14em] text-white/60 mt-6">
                <span>Developed by</span>
                {profile.slug ? (
                  <Link to={`/companies/${profile.slug}`} className="text-white hover:text-[#b7cca8] transition-colors font-medium">
                    {profile.companyName}
                  </Link>
                ) : (
                  <span className="text-white font-medium">{profile.companyName}</span>
                )}
                {profile.verified && (
                  <span className="px-2.5 py-0.5 rounded-full bg-[#b7cca8]/15 border border-[#b7cca8]/30 text-[#b7cca8] text-[10px] font-medium">
                    ✓ Verified
                  </span>
                )}
              </div>
            )}
          </div>

          <div className="bg-[#f2f3ef] text-[#23261f] p-7 rounded-[28px] shadow-[0_24px_60px_rgba(16,21,13,0.28)]">
            <div className="text-[10px] uppercase tracking-[0.18em] text-[#7c8177] mb-2 font-medium">Pricing from</div>
            <div className="text-3xl font-normal tracking-tight text-[#23261f] mb-5">
              {formatMoneyRange(project.priceFrom, project.priceTo, project.currency)}
            </div>
            {project.unitsTotal != null && (
              <div className="grid grid-cols-2 gap-4 border-t border-[#23261f]/10 pt-4">
                <div>
                  <div className="text-[10px] uppercase tracking-[0.16em] text-[#7c8177]">Units</div>
                  <div className="text-xl font-medium mt-0.5">{project.unitsTotal}</div>
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-[0.16em] text-[#7c8177]">Remaining</div>
                  <div className="text-xl font-medium mt-0.5">{project.unitsRemaining ?? '—'}</div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-6 md:px-10 py-10 grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-8">
        <div className="space-y-8">
          <ThreeDViewer modelPath={project.modelPath} walkthroughUrl={project.walkthroughUrl} title={project.title} />
          {project.description && (
            <div className="sylva-dock p-7 rounded-[24px]">
              <h2 className="text-[11px] uppercase tracking-[0.18em] text-[#b7cca8] font-medium mb-4">
                About the development
              </h2>
              <p className="text-sm md:text-[15px] font-light text-white/80 leading-relaxed whitespace-pre-wrap">
                {project.description}
              </p>
            </div>
          )}
          {project.gallery.length > 0 && (
            <div>
              <h2 className="text-[11px] uppercase tracking-[0.18em] text-[#b7cca8] font-medium mb-4">
                Interior gallery
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {project.gallery.map((g, i) => (
                  <GalleryImage key={g.path} item={g} onOpen={() => setLightboxIndex(i)} />
                ))}
              </div>
            </div>
          )}
        </div>

        <aside className="space-y-6">
          <div className="sylva-dock p-7 rounded-[24px]">
            <h3 className="text-[11px] uppercase tracking-[0.18em] text-[#b7cca8] font-medium mb-5">
              Construction timeline
            </h3>
            {project.milestones.length === 0 ? (
              <p className="text-xs text-white/55 font-light">Timeline TBA.</p>
            ) : (
              <ol className="space-y-4">
                {project.milestones.map((m, i) => (
                  <li key={i} className="flex justify-between items-baseline border-b border-white/10 pb-3 last:border-0 last:pb-0">
                    <span className="text-sm font-light text-white/85">{m.label}</span>
                    <span className="text-[10px] uppercase tracking-[0.14em] text-[#b7cca8] font-medium">{formatDate(m.date)}</span>
                  </li>
                ))}
              </ol>
            )}
          </div>

          <div className="sylva-dock p-7 rounded-[24px]">
            <h3 className="text-[11px] uppercase tracking-[0.18em] text-[#b7cca8] font-medium mb-3">
              Reserve interest
            </h3>
            <p className="text-xs font-light text-white/65 leading-relaxed mb-5">
              Contact the developer directly for reservation terms and unit availability.
            </p>
            {profile?.slug && (
              <Link
                to={`/companies/${profile.slug}`}
                className="sylva-paper-pill block w-full text-center py-3 text-[11px] uppercase tracking-[0.16em] font-medium"
              >
                View developer
              </Link>
            )}
          </div>
        </aside>
      </div>
      <SiteFooter />
      {lightboxIndex !== null && (
        <GalleryLightbox
          items={project.gallery}
          index={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onChange={setLightboxIndex}
        />
      )}
    </div>
  );
}
