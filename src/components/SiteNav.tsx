import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/auth';

const pillBase =
  'inline-flex items-center justify-center h-9 px-3.5 rounded-[10px] text-[11px] font-medium uppercase tracking-[0.14em] transition-all duration-200 whitespace-nowrap';

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  isActive
    ? `${pillBase} bg-[#f2f3ef] text-[#23261f] shadow-[0_6px_16px_rgba(12,17,9,0.24)]`
    : `${pillBase} bg-white/[0.04] text-white/55 hover:text-white hover:bg-white/[0.09] hover:border-white/20 border border-transparent`;

export function SiteNav() {
  const nav = useNavigate();
  const { isDeveloper, signedIn, signOut } = useAuth();
  const out = async () => {
    await signOut();
    nav('/', { replace: true });
  };

  return (
    <header className="w-full pt-5 md:pt-7 px-4 md:px-8 flex justify-center">
      <nav
        aria-label="Primary"
        className="sylva-dock flex items-center gap-1.5 p-[5px] max-w-full overflow-x-auto"
      >
        {/* Anchor mark tile — pale paper just like Sylva's dock mark */}
        <Link
          to="/"
          className="inline-flex items-center gap-2 h-9 px-3.5 rounded-[10px] bg-[#eef1e7] hover:bg-white text-[#23261f] font-medium text-[11px] uppercase tracking-[0.16em] transition-colors shrink-0"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-[#4a6342]" aria-hidden="true" />
          Insider
        </Link>

        {/* Navigation pills */}
        <div className="flex items-center gap-1">
          <NavLink to="/" end className={navLinkClass}>
            Marketplace
          </NavLink>
          {!isDeveloper && (
            <NavLink to="/pricing" className={navLinkClass}>
              Plans
            </NavLink>
          )}
          {!signedIn && (
            <NavLink to="/developers" className={navLinkClass}>
              For Developers
            </NavLink>
          )}
        </div>

        <span className="w-px h-4 bg-white/10 mx-0.5 shrink-0" aria-hidden="true" />

        {/* Auth / workspace actions */}
        {isDeveloper ? (
          <div className="flex items-center gap-1 shrink-0">
            <button
              onClick={() => nav('/dashboard')}
              className={`${pillBase} bg-white/[0.08] text-white border border-white/15 hover:bg-[#f2f3ef] hover:text-[#23261f] cursor-pointer`}
            >
              Dashboard
            </button>
            <button
              onClick={out}
              className={`${pillBase} bg-transparent text-white/50 hover:text-white hover:bg-white/[0.06] cursor-pointer`}
            >
              Sign out
            </button>
          </div>
        ) : signedIn ? (
          <div className="flex items-center gap-1 shrink-0">
            <button
              onClick={() => nav('/billing')}
              className={`${pillBase} bg-white/[0.08] text-white border border-white/15 hover:bg-[#f2f3ef] hover:text-[#23261f] cursor-pointer`}
            >
              My plan
            </button>
            <button
              onClick={out}
              className={`${pillBase} bg-transparent text-white/50 hover:text-white hover:bg-white/[0.06] cursor-pointer`}
            >
              Sign out
            </button>
          </div>
        ) : (
          <button
            onClick={() => nav('/auth')}
            className={`${pillBase} bg-white/[0.08] text-white border border-white/15 hover:bg-[#f2f3ef] hover:text-[#23261f] cursor-pointer shrink-0`}
          >
            Sign in
          </button>
        )}
      </nav>
    </header>
  );
}
