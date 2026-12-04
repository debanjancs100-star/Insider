import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { SiteNav } from '../components/SiteNav';
import { SiteFooter } from '../components/SiteFooter';
import { ThreeDViewer } from '../components/ThreeDViewer';
import { api, type GalleryItem } from '../lib/amplify';
import { preloadModelViewer, useAsync, useMediaUrl } from '../lib/hooks';
import { formatDate, formatMoneyRange } from '../lib/format';

function GalleryImage({ item }: { item: GalleryItem }) {
  const url = useMediaUrl(item.path);
  return (
    <figure className="bg-card border border-white/12 rounded-[22px] overflow-hidden">
      {url ? (
        <img src={url} alt={item.caption ?? ''} className="w-full aspect-[4/3] object-cover" />
      ) : (
        <div className="w-full aspect-[4/3] bg-surface" />
      )}
      {item.caption && <figcaption className="p-4 text-xs font-light text-white/70">{item.caption}</figcaption>}
    </figure>
  );
}

export default function ProjectDetail() {
  const { slug = '' } = useParams();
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
                {project.gallery.map((g) => <GalleryImage key={g.path} item={g} />)}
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
    </div>
  );
}
