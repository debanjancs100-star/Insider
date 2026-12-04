import { useNavigate } from 'react-router-dom';
import { SiteNav } from '../components/SiteNav';
import { SiteFooter } from '../components/SiteFooter';
import { useAuth } from '../lib/auth';
import { PLANS } from '../lib/plans';

export default function Pricing() {
  const nav = useNavigate();
  const { isDeveloper, signedIn } = useAuth();
  return (
    <div className="min-h-screen">
      <title>Plans for buyers — INSIDER</title>
      <SiteNav />
      <section className="max-w-[1440px] mx-auto px-6 md:px-10 py-14 md:py-16 border-b border-white/10 text-center">
        <p className="text-[#b7cca8] text-[11px] font-medium uppercase tracking-[0.22em] mb-5">Buyer Plans</p>
        <h1 className="text-4xl md:text-6xl font-light tracking-[-0.02em] leading-none">Browse on your terms</h1>
        <p className="max-w-xl mx-auto text-white/65 mt-5 text-sm font-light leading-relaxed">
          Monthly memberships for buyers. Cancel anytime. Developer studios are invite-only and separate from these plans.
        </p>
      </section>

      {isDeveloper && (
        <div className="px-6 md:px-10 pt-8 max-w-3xl mx-auto">
          <div className="sylva-dock rounded-[18px] p-5 text-sm font-light text-white/75 text-center">
            You're signed in as a developer. These plans are for buyers — your listing tools are included with your invite.
          </div>
        </div>
      )}

      <section className="px-6 md:px-10 py-14 grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto">
        {PLANS.map((p) => {
          const featured = 'featured' in p;
          return (
            <div
              key={p.tier}
              className={
                featured
                  ? 'bg-[#f2f3ef] text-[#23261f] p-8 rounded-[28px] shadow-[0_24px_60px_rgba(16,21,13,0.34)] flex flex-col'
                  : 'sylva-dock p-8 rounded-[28px] flex flex-col'
              }
            >
              {featured && (
                <span className="inline-block self-start px-3 py-1 rounded-full bg-[#dfe6d6] text-[#354c2e] text-[10px] uppercase tracking-[0.14em] font-medium mb-4">
                  Most Popular
                </span>
              )}
              <h3 className="text-3xl font-light tracking-tight mb-2">{p.name}</h3>
              <p className={`text-[11px] uppercase tracking-[0.16em] mb-6 ${featured ? 'text-[#7c8177]' : 'text-white/55'}`}>
                {p.tagline}
              </p>
              <div className="mb-8">
                <span className="text-5xl font-light tracking-tight">${p.price}</span>
                <span className={`text-xs uppercase tracking-[0.14em] ml-2 ${featured ? 'text-[#7c8177]' : 'text-white/55'}`}>
                  / month
                </span>
              </div>
              <ul className="space-y-3 mb-8 flex-1">
                {p.features.map((f) => (
                  <li key={f} className={`text-sm font-light flex gap-2.5 ${featured ? 'text-[#23261f]/85' : 'text-white/80'}`}>
                    <span className={featured ? 'text-[#354c2e]' : 'text-[#b7cca8]'}>→</span>
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              <button
                onClick={() => nav(signedIn ? '/billing' : '/auth')}
                disabled={isDeveloper}
                className={`block w-full text-center py-3.5 text-xs uppercase tracking-[0.16em] font-medium transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer ${
                  featured ? 'sylva-liquid-pill' : 'sylva-paper-pill'
                }`}
              >
                {isDeveloper ? 'Not available for developers' : signedIn ? 'Choose plan' : 'Get started'}
              </button>
            </div>
          );
        })}
      </section>
      <SiteFooter />
    </div>
  );
}
