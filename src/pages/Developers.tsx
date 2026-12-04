import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { SiteNav } from '../components/SiteNav';
import { SiteFooter } from '../components/SiteFooter';
import { Field } from '../components/Field';
import { api } from '../lib/amplify';
import { useAuth } from '../lib/auth';
import { ensureProfile } from '../lib/developer';

function Redeem() {
  const { refresh } = useAuth();
  const nav = useNavigate();
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const go = async () => {
    setBusy(true);
    try {
      await api.redeemInvite(code);
      const s = await refresh(true);
      await ensureProfile(s.ownerGroup!, 'My company');
      toast.success('Welcome to the developer studio.');
      nav('/dashboard');
    } catch (e: any) { toast.error(e.message); } finally { setBusy(false); }
  };
  return (
    <div className="mt-10 max-w-sm space-y-4">
      <Field label="Developer invite code" value={code} onChange={setCode} />
      <button onClick={go} disabled={busy || !code} className="sylva-liquid-pill px-7 py-3.5 text-xs uppercase tracking-[0.16em] font-medium disabled:opacity-50 cursor-pointer">
        Activate studio
      </button>
    </div>
  );
}

export default function Developers() {
  const { signedIn, isDeveloper } = useAuth();
  return (
    <div className="min-h-screen">
      <title>For Developers — INSIDER</title>
      <SiteNav />
      <section className="max-w-[1440px] mx-auto px-6 md:px-10 py-14 md:py-16 border-b border-white/10">
        <p className="text-[#b7cca8] text-[11px] font-medium uppercase tracking-[0.22em] mb-5">For Construction Companies</p>
        <h1 className="text-4xl md:text-7xl font-light tracking-[-0.02em] leading-[1.03] max-w-4xl">
          Your building deserves <br /> more than a render.
        </h1>
        <p className="max-w-xl text-white/65 mt-6 text-sm md:text-[15.5px] font-light leading-relaxed">
          Upload your Blender model. Paste your Unreal Engine walkthrough link. Publish a listing that buyers can actually walk through — from anywhere.
        </p>
        {isDeveloper ? (
          <Link to="/dashboard" className="sylva-liquid-pill inline-flex items-center mt-9 px-7 py-3.5 text-xs uppercase tracking-[0.16em] font-medium">
            Open your studio
          </Link>
        ) : signedIn ? <Redeem /> : (
          <Link to="/auth" className="sylva-paper-pill inline-flex items-center mt-9 px-7 py-3.5 text-xs uppercase tracking-[0.16em] font-medium">
            Enter your invite code
          </Link>
        )}
        <p className="mt-6 text-xs font-light text-white/50 max-w-xl">
          Developer accounts are invite-only. If you've been contacted by INSIDER, you were handed an invite code.
        </p>
      </section>

      <section className="max-w-[1440px] mx-auto px-6 md:px-10 py-14 grid grid-cols-1 md:grid-cols-3 gap-6 border-b border-white/10">
        {[
          ['01', 'Sign up', 'Create a company account. Add your name, logo, and bio.'],
          ['02', 'Upload models', 'Drag & drop .glb files exported from Blender. Buyers see them instantly.'],
          ['03', 'Publish', 'Paste the Unreal Engine walkthrough URL. Only you can update it.'],
        ].map(([n, t, b]) => (
          <div key={n} className="sylva-dock p-7 rounded-[24px]">
            <div className="text-[#b7cca8] text-[11px] uppercase tracking-[0.2em] font-medium mb-4">{n}</div>
            <h3 className="text-2xl font-light tracking-tight mb-3">{t}</h3>
            <p className="text-sm font-light text-white/65 leading-relaxed">{b}</p>
          </div>
        ))}
      </section>

      <section className="max-w-[1440px] mx-auto px-6 md:px-10 py-14 md:py-16">
        <h2 className="text-3xl md:text-5xl font-light tracking-tight mb-10">Why developers list on INSIDER</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[
            ['You own the data', 'Only your account can upload or replace the 3D model, gallery, or walkthrough link. Buyers view — never edit.'],
            ['One canonical listing', 'A single URL for the whole team to share. Verified pricing, live timeline, published on your terms.'],
            ['No CMS to learn', 'Drop a .glb file. Paste a link. Ship a listing in ten minutes.'],
            ['Cancel anytime', 'Pause listings when a project sells out.'],
          ].map(([t, b]) => (
            <div key={t} className="sylva-dock p-7 rounded-[24px]">
              <h3 className="text-lg font-normal mb-2">{t}</h3>
              <p className="text-sm font-light text-white/65 leading-relaxed">{b}</p>
            </div>
          ))}
        </div>
      </section>
      <SiteFooter />
    </div>
  );
}
