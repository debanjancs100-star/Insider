import { useState, type FormEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { confirmSignUp, resendSignUpCode, signIn, signUp } from 'aws-amplify/auth';
import { toast } from 'sonner';
import { SiteNav } from '../components/SiteNav';
import { Field } from '../components/Field';
import { api } from '../lib/amplify';
import { useAuth } from '../lib/auth';
import { ensureProfile } from '../lib/developer';

type Mode = 'signin' | 'signup' | 'confirm';
type Role = 'company' | 'developer';

export default function AuthPage() {
  const nav = useNavigate();
  const [params] = useSearchParams();
  const { refresh } = useAuth();
  const raw = params.get('next');
  const next = raw && raw.startsWith('/') && !raw.startsWith('//') ? raw : null;

  const [mode, setMode] = useState<Mode>('signin');
  const [role, setRole] = useState<Role>('company');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [company, setCompany] = useState('');
  const [invite, setInvite] = useState('');
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);

  /** Sign in, optionally redeem the invite, then honour `next` (fixes the original redirect bug). */
  const finish = async (redeem: boolean) => {
    const r = await signIn({ username: email, password });
    if (r.nextStep?.signInStep === 'CONFIRM_SIGN_UP') {
      await resendSignUpCode({ username: email });
      setMode('confirm');
      toast.message('Please confirm your email first.');
      return;
    }
    let state = await refresh(true);
    if (redeem) {
      try {
        await api.redeemInvite(invite);
        state = await refresh(true); // new group claims arrive with a fresh token
        await ensureProfile(state.ownerGroup!, company, email);
        toast.success('Welcome to the developer studio.');
      } catch (e: any) {
        toast.error(`${e.message} Your account was created as a buyer; you can redeem a valid code later.`);
      }
    }
    nav(next ?? (state.isDeveloper ? '/dashboard' : '/'), { replace: true });
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === 'signin') {
        await finish(false);
      } else if (mode === 'signup') {
        await signUp({ username: email, password, options: { userAttributes: { email, name: company || email } } });
        setMode('confirm');
        toast.success('Check your email for a confirmation code.');
      } else {
        await confirmSignUp({ username: email, confirmationCode: code.trim() });
        await finish(role === 'developer' && !!invite);
      }
    } catch (err: any) {
      toast.error(err?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const heading = mode === 'confirm' ? 'Confirm email' : mode === 'signin' ? 'Sign in' : role === 'developer' ? 'Developer sign up' : 'Create your account';
  const sub = mode === 'signin' ? 'Welcome back' : mode === 'confirm' ? 'One last step' : role === 'developer' ? 'Publish your first project' : 'Browse verified developments';
  const tab = (r: Role) =>
    `flex-1 py-2.5 rounded-[10px] text-[10px] uppercase tracking-[0.16em] font-medium transition-all cursor-pointer ${
      role === r ? 'bg-[#f2f3ef] text-[#23261f] shadow-sm' : 'text-white/60 hover:text-white'
    }`;

  return (
    <div className="min-h-screen">
      <title>Sign in — INSIDER</title>
      <SiteNav />
      <div className="px-6 py-12 md:py-16 max-w-md mx-auto">
        <div className="sylva-dock p-8 md:p-9 rounded-[28px]">
          <p className="text-[#b7cca8] text-[11px] font-medium uppercase tracking-[0.22em] mb-3">{sub}</p>
          <h1 className="text-3xl md:text-4xl font-light tracking-tight mb-8">{heading}</h1>

          {mode === 'signup' && (
            <div className="flex gap-1 p-1 rounded-[14px] bg-white/[0.04] border border-white/10 mb-6">
              <button type="button" onClick={() => setRole('company')} className={tab('company')}>I'm a buyer</button>
              <button type="button" onClick={() => setRole('developer')} className={tab('developer')}>I'm a developer</button>
            </div>
          )}
          {mode === 'signup' && role === 'developer' && (
            <div className="mb-6 p-4 rounded-[14px] border border-white/10 bg-[#242821]/70 text-xs font-light text-white/70 leading-relaxed">
              Developer accounts are invite-only. Enter the code handed to you by INSIDER. Without a valid code your account is created as a buyer.
            </div>
          )}

          <form onSubmit={submit} className="space-y-4">
            {mode === 'confirm' ? (
              <Field label="Confirmation code" value={code} onChange={setCode} required />
            ) : (
              <>
                {mode === 'signup' && <Field label={role === 'developer' ? 'Company name' : 'Your name or company'} value={company} onChange={setCompany} required />}
                {mode === 'signup' && role === 'developer' && <Field label="Developer invite code" value={invite} onChange={setInvite} placeholder="Handed to you by INSIDER" required />}
                <Field label="Email" type="email" value={email} onChange={setEmail} required />
                <Field label="Password" type="password" value={password} onChange={setPassword} required minLength={8} />
              </>
            )}
            <button
              type="submit"
              disabled={loading}
              className="sylva-liquid-pill w-full py-3.5 text-xs uppercase tracking-[0.16em] font-medium disabled:opacity-50 cursor-pointer mt-2"
            >
              {loading ? '…' : mode === 'signin' ? 'Sign in' : mode === 'signup' ? 'Create account' : 'Confirm'}
            </button>
          </form>

          {mode !== 'confirm' && (
            <button
              onClick={() => setMode(mode === 'signin' ? 'signup' : 'signin')}
              className="mt-6 text-xs font-light text-white/60 hover:text-white transition-colors cursor-pointer"
            >
              {mode === 'signin' ? 'Need an account? Sign up →' : '← Already have one? Sign in'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
