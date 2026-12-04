import { Link } from 'react-router-dom';
import { preloadModelViewer, useMediaUrl } from '../lib/hooks';
import { formatMoneyRange } from '../lib/format';
import type { Listing } from '../lib/amplify';

export function ProjectCard({ project }: { project: Listing }) {
  const cover = useMediaUrl(project.coverPath);
  const has3D = Boolean(project.hasModel);
  const warm = () => { if (has3D) preloadModelViewer(); };

  return (
    <Link
      to={`/projects/${project.slug}`}
      onMouseEnter={warm}
      onFocus={warm}
      className="group block bg-[#f2f3ef] text-[#23261f] p-4 sm:p-5 rounded-[28px] shadow-[0_24px_60px_rgba(16,21,13,0.28)] hover:shadow-[0_32px_72px_rgba(16,21,13,0.42)] hover:-translate-y-1 transition-all duration-500"
    >
      <div className="relative w-full aspect-[4/3] bg-[#dfe3d8] rounded-[20px] mb-5 overflow-hidden">
        {cover ? (
          <img
            src={cover}
            alt={project.title}
            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-700"
          />
        ) : (
          <div className="w-full h-full grid place-items-center">
            <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#7c8177]">
              {project.title}
            </span>
          </div>
        )}

        {/* Feature badges over cover */}
        {(has3D || project.developerVerified) && (
          <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
            {has3D && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#23261f]/78 backdrop-blur-md text-white text-[10px] font-medium uppercase tracking-[0.12em] border border-white/15">
                <span className="w-1.5 h-1.5 rounded-full bg-[#b7cca8]" aria-hidden="true" />
                3D Model
              </span>
            )}
            {project.developerVerified && (
              <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[#23261f]/78 backdrop-blur-md text-[#b7cca8] text-[10px] font-medium uppercase tracking-[0.12em] border border-white/15">
                ✓ Verified
              </span>
            )}
          </div>
        )}
      </div>

      <div className="flex justify-between items-end gap-4 px-1.5 pb-1">
        <div className="min-w-0">
          <h3 className="text-lg font-normal tracking-tight text-[#23261f] truncate">
            {project.title}
          </h3>
          <p className="text-xs text-[#7c8177] font-light tracking-wide mt-0.5 truncate">
            {project.location || 'Location TBA'}
          </p>
          {(project.developer || project.developerVerified) && (
            <div className="flex items-center gap-2 mt-2">
              {project.developer && (
                <span className="text-[11px] text-[#555b4e] font-normal truncate">
                  {project.developer}
                </span>
              )}
              {project.developerVerified && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#dfe6d6] text-[#354c2e] text-[10px] font-medium tracking-wide shrink-0">
                  ✓ Verified
                </span>
              )}
            </div>
          )}
        </div>
        <span className="shrink-0 text-[#354c2e] text-sm font-medium tracking-tight text-right">
          {formatMoneyRange(project.priceFrom, project.priceTo, project.currency)}
        </span>
      </div>
    </Link>
  );
}
