import { Link } from 'react-router-dom';
import { useMediaUrl } from '../lib/hooks';
import { formatMoneyRange } from '../lib/format';
import type { Listing } from '../lib/amplify';

export function ProjectCard({ project }: { project: Listing }) {
  const cover = useMediaUrl(project.coverPath);
  return (
    <Link
      to={`/projects/${project.slug}`}
      className="group block bg-[#f2f3ef] text-[#23261f] p-5 rounded-[28px] shadow-[0_24px_60px_rgba(16,21,13,0.28)] hover:shadow-[0_32px_72px_rgba(16,21,13,0.40)] hover:-translate-y-1 transition-all duration-500"
    >
      <div className="w-full aspect-[4/3] bg-[#dfe3d8] rounded-[20px] mb-5 overflow-hidden">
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
      </div>
      <div className="flex justify-between items-end gap-4 px-1 pb-1">
        <div className="min-w-0">
          <h3 className="text-lg font-normal tracking-tight text-[#23261f] truncate">
            {project.title}
          </h3>
          <p className="text-xs text-[#7c8177] font-light tracking-wide mt-0.5 truncate">
            {project.location || 'Location TBA'}
          </p>
        </div>
        <span className="shrink-0 text-[#3e5236] text-sm font-medium tracking-tight text-right">
          {formatMoneyRange(project.priceFrom, project.priceTo, project.currency)}
        </span>
      </div>
    </Link>
  );
}
