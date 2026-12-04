import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { SiteNav } from '../components/SiteNav';
import { client, must } from '../lib/amplify';
import { useAsync } from '../lib/hooks';

export default function Dashboard() {
  const nav = useNavigate();
  const { data, loading, error, reload } = useAsync(async () => must(await client.models.Project.list()).data ?? [], []);
  const projects = Array.isArray(data) ? data : [];

  const del = async (id: string) => {
    if (!confirm('Delete this listing?')) return;
    try { must(await client.models.Project.delete({ id })); toast.success('Deleted'); reload(); }
    catch (e: any) { toast.error(e.message); }
  };

  return (
    <div className="min-h-screen">
      <title>Dashboard — INSIDER</title>
      <SiteNav />
      <div className="max-w-[1440px] mx-auto px-6 md:px-10 py-10">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-[#b7cca8] text-[11px] font-medium uppercase tracking-[0.22em] mb-2">Developer Studio</p>
            <h1 className="text-4xl font-light tracking-tight">Your projects</h1>
          </div>
          <button
            onClick={() => nav('/projects/new')}
            className="sylva-liquid-pill px-6 py-3 text-xs uppercase tracking-[0.16em] font-medium cursor-pointer"
          >
            + New listing
          </button>
        </div>

        <div className="sylva-dock p-5 rounded-[18px] mb-6 flex flex-wrap items-center justify-between gap-4 text-xs font-light text-white/70">
          <span>Your developer access is managed by INSIDER. Listings are unlimited and included with your invite.</span>
          <Link to="/profile" className="text-[11px] uppercase tracking-[0.16em] text-[#b7cca8] hover:text-white transition-colors font-medium">
            → Edit company profile
          </Link>
        </div>

        {error ? (
          <div className="sylva-dock p-10 rounded-[22px] text-center text-sm text-white/65">{error.message}</div>
        ) : loading ? (
          <p className="text-center text-white/55 p-10 text-xs uppercase tracking-[0.18em]">Loading…</p>
        ) : projects.length === 0 ? (
          <div className="sylva-dock p-16 rounded-[24px] text-center">
            <p className="text-white/60 text-sm font-light mb-6">No listings yet.</p>
            <button
              onClick={() => nav('/projects/new')}
              className="sylva-paper-pill px-7 py-3.5 text-xs uppercase tracking-[0.16em] font-medium cursor-pointer"
            >
              Create your first listing
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {projects.map((p) => (
              <div key={p.id} className="sylva-dock rounded-[20px] p-5 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="font-normal text-base text-white">{p.title}</div>
                  <div className="text-[11px] text-white/55 uppercase tracking-[0.14em] mt-1">
                    {p.location || 'Location TBA'} · <span className="text-[#b7cca8]">{p.status}</span>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {p.status === 'published' && (
                    <Link
                      to={`/projects/${p.slug}`}
                      className="px-4 py-2 rounded-full bg-white/[0.06] text-[10px] uppercase tracking-[0.14em] text-white/75 hover:text-white hover:bg-white/[0.12] transition-colors"
                    >
                      View
                    </Link>
                  )}
                  <Link
                    to={`/projects/${p.id}/edit`}
                    className="sylva-paper-pill px-4 py-2 text-[10px] uppercase tracking-[0.14em] font-medium"
                  >
                    Edit
                  </Link>
                  <button
                    onClick={() => del(p.id)}
                    className="px-3 py-2 text-[10px] uppercase tracking-[0.14em] text-white/50 hover:text-red-400 transition-colors cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
