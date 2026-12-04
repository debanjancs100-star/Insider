import { useState } from 'react';
import { Link } from 'react-router-dom';
import { SiteNav } from '../components/SiteNav';
import { SiteFooter } from '../components/SiteFooter';
import { ProjectCard } from '../components/ProjectCard';
import { api } from '../lib/amplify';
import { useAsync } from '../lib/hooks';
import { LandingPageFrame } from '../shaders/landing-pages/LandingPageFrame';

type Filter = 'all' | '3d' | 'verified';

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-[0.16em] text-white/55 mb-1 font-normal">{label}</div>
      <div className="text-xl md:text-2xl font-medium text-white tracking-tight">{value}</div>
    </div>
  );
}

export default function Home() {
  const { data, loading, error } = useAsync(() => api.listPublished(), []);
  const [filter, setFilter] = useState<Filter>('all');

  const projects = Array.isArray(data) ? data : [];
  const developers = new Set(projects.map((p) => p.developerSlug ?? p.developer).filter(Boolean)).size;
  const verified = new Set(projects.filter((p) => p.developerVerified).map((p) => p.developerSlug)).size;

  const filtered = projects.filter((p) => {
    if (filter === '3d') return Boolean(p.hasModel);
    if (filter === 'verified') return Boolean(p.developerVerified);
    return true;
  });

  const filterPill = (id: Filter, label: string) => (
    <button
      key={id}
      type="button"
      onClick={() => setFilter(id)}
      className={`px-4 py-2 rounded-full text-[11px] uppercase tracking-[0.14em] font-medium transition-all cursor-pointer ${
        filter === id
          ? 'bg-[#f2f3ef] text-[#23261f] shadow-[0_6px_16px_rgba(12,17,9,0.24)]'
          : 'bg-white/[0.05] text-white/60 border border-white/10 hover:text-white hover:bg-white/[0.10]'
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="min-h-screen bg-[#383b34] text-white">
      <title>INSIDER — Architectural marketplace for off-plan real estate</title>

      {/* ── Sylva Living Green full-viewport hero ── */}
      <section className="relative h-screen min-h-[680px] overflow-hidden border-b border-white/10">
        {/* Three.js living-green world fills the entire hero area */}
        <LandingPageFrame
          title="Sylva — Into the living world"
          sourceUrl="/landing-pages/inner-green-3d.html"
          backgroundCanvasSelector="#scene"
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
        />

        {/* Subtle Sylva floor-of-light & top legibility atmosphere */}
        <div
          className="absolute inset-0 pointer-events-none z-[1]"
          style={{
            background:
              'radial-gradient(72% 44% at 50% 115%, rgba(238,243,231,0.22) 0%, rgba(238,243,231,0.05) 48%, rgba(56,59,52,0) 82%), linear-gradient(180deg, rgba(24,28,20,0.24) 0%, rgba(24,28,20,0.04) 42%, rgba(24,28,20,0.32) 100%)',
          }}
        />

        {/* Subtle vertical architectural column guides (Sylva aesthetic) */}
        <div className="hidden md:grid grid-cols-4 absolute inset-0 pointer-events-none z-[2] max-w-[1440px] mx-auto px-10">
          <div className="border-l border-white/[0.055]" />
          <div className="border-l border-white/[0.055]" />
          <div className="border-l border-white/[0.055]" />
          <div className="border-l border-r border-white/[0.055]" />
        </div>

        {/* INSIDER floating dock + Sylva-style elevated hero copy */}
        <div className="relative z-10 flex flex-col justify-between h-full pointer-events-none">
          <div className="pointer-events-auto">
            <SiteNav />
          </div>

          {/* Upper-mid hero copy — positioned higher with generous breathing room over the 3D scene */}
          <div className="flex-1 flex flex-col justify-between max-w-[1440px] w-full mx-auto px-6 md:px-10 pt-10 md:pt-16 pb-8 md:pb-10">
            <div className="pointer-events-auto max-w-2xl">
              <p
                className="text-[#b7cca8] text-[11px] font-medium uppercase tracking-[0.22em] mb-4"
                style={{ textShadow: '0 2px 14px rgba(10,14,8,0.65)' }}
              >
                Marketplace of Building Intent
              </p>
              <h1
                className="text-4xl sm:text-5xl lg:text-[64px] leading-[1.03] font-light tracking-[-0.02em] text-white mb-5"
                style={{ textShadow: '0 4px 28px rgba(10,14,8,0.55)' }}
              >
                Preview the buildings that don't yet exist.
              </h1>
              <p
                className="max-w-md text-white/75 text-sm md:text-[15.5px] leading-relaxed font-light mb-8"
                style={{ textShadow: '0 2px 14px rgba(10,14,8,0.65)' }}
              >
                The curated marketplace for pre-construction developments. Explore floor plans in 3D, launch full walkthroughs, and reserve residences before the crane leaves the site.
              </p>
              <div className="flex flex-wrap items-center gap-3.5">
                <a
                  href="#marketplace"
                  className="sylva-liquid-pill inline-flex items-center gap-2.5 px-7 py-3.5 text-xs uppercase tracking-[0.16em] font-medium"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#b7cca8]" aria-hidden="true" />
                  Browse Marketplace
                </a>
                <Link
                  to="/developers"
                  className="sylva-paper-pill inline-flex items-center px-7 py-3.5 text-xs uppercase tracking-[0.16em] font-medium"
                >
                  For Developers
                </Link>
              </div>
            </div>

            {/* Bottom-right subtle Live Index glass capsule */}
            <div className="flex justify-end">
              <div className="pointer-events-auto sylva-dock px-6 py-5 min-w-[260px]">
                <div className="flex items-center justify-between mb-3.5">
                  <span className="text-[10px] uppercase tracking-[0.18em] text-white/55 font-medium">
                    Live Index
                  </span>
                  <span className="w-2 h-2 rounded-full bg-[#b7cca8]" aria-hidden="true" />
                </div>
                <div className="grid grid-cols-4 gap-5">
                  <Stat label="Listings" value={String(projects.length)} />
                  <Stat label="Studios" value={String(developers)} />
                  <Stat label="3D" value={String(projects.filter((p) => p.hasModel).length)} />
                  <Stat label="Verified" value={String(verified)} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Trust pillars ── */}
      <section className="max-w-[1440px] mx-auto px-6 md:px-10 py-14 md:py-16 border-b border-white/10 grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { n: '01', t: 'Verified developer', d: 'Every account is reviewed. Only the project owner can post, update, or replace assets.' },
          { n: '02', t: '3D at source', d: "Native GLB models and walkthrough links stream from the developer's own upload — never third-party mockups." },
          { n: '03', t: 'Reserve early', d: 'Contact developers directly with pricing, timeline, and unit availability before public launch.' },
        ].map((s) => (
          <div key={s.n} className="sylva-dock p-6 md:p-7">
            <p className="text-[#b7cca8] text-[11px] font-medium tracking-[0.2em]">{s.n}</p>
            <h4 className="text-xl font-light tracking-tight text-white mt-3 mb-2">{s.t}</h4>
            <p className="text-sm font-light text-white/65 leading-relaxed">{s.d}</p>
          </div>
        ))}
      </section>

      {/* ── Marketplace grid ── */}
      <section id="marketplace" className="max-w-[1440px] mx-auto px-6 md:px-10 py-14 md:py-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-[#b7cca8] text-[11px] uppercase tracking-[0.22em] font-medium mb-2">
              The Marketplace
            </p>
            <h2 className="text-3xl md:text-5xl font-light tracking-tight text-white">
              Current listings
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {filterPill('all', `All (${projects.length})`)}
            {filterPill('3d', '3D Model')}
            {filterPill('verified', 'Verified')}
          </div>
        </div>

        {error ? (
          <p className="text-center text-white/65 p-10">{error.message}</p>
        ) : loading ? (
          <p className="text-center text-white/55 p-10 text-xs uppercase tracking-[0.18em]">Loading…</p>
        ) : filtered.length === 0 ? (
          <div className="sylva-dock p-14 md:p-16 text-center">
            <p className="text-[#b7cca8] text-[11px] uppercase tracking-[0.22em] font-medium mb-4">
              {projects.length === 0 ? 'Opening soon' : 'No matching listings'}
            </p>
            <h3 className="text-2xl md:text-4xl font-light tracking-tight mb-7 max-w-xl mx-auto">
              {projects.length === 0
                ? 'Be the first company to publish a project.'
                : 'Try clearing the active filter to view all developments.'}
            </h3>
            {projects.length === 0 ? (
              <Link
                to="/developers"
                className="sylva-liquid-pill inline-flex items-center px-7 py-3.5 text-xs uppercase tracking-[0.16em] font-medium"
              >
                List your project
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => setFilter('all')}
                className="sylva-paper-pill inline-flex items-center px-7 py-3.5 text-xs uppercase tracking-[0.16em] font-medium cursor-pointer"
              >
                Show all listings
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filtered.map((p) => (
              <ProjectCard key={p.id} project={p} />
            ))}
          </div>
        )}
      </section>

      <SiteFooter />
    </div>
  );
}
