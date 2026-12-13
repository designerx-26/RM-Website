import type { Sponsor } from "@/content/site";
import { SiteImage } from "@/components/ui/SiteImage";

export function SponsorCard({ sponsor }: { sponsor: Sponsor }) {
  const content = (
    <div className="group relative flex h-32 w-full items-center justify-center rounded-xl border border-brand-grey-100 bg-brand-white px-6 py-5 text-center shadow-sm transition hover:-translate-y-0.5 hover:border-brand-red/40 hover:shadow-md">
      {sponsor.logo ? (
        <SiteImage
          src={sponsor.logo}
          alt={`${sponsor.name} logo`}
          width={200}
          height={100}
          // Logo box is ~144px wide (marquee, 2-col phone grid) up to ~216px (4-col desktop grid).
          // Without this, retina phones jump to the 640px rendition for every logo.
          sizes="(min-width: 640px) 216px, 144px"
          className="h-full w-full object-contain"
        />
      ) : (
        <span className="text-lg font-black uppercase leading-tight tracking-tight text-brand-black">
          {sponsor.name}
        </span>
      )}
      {sponsor.url && (
        <span className="absolute right-2 top-2 text-brand-red opacity-0 transition-opacity group-hover:opacity-100">
          <svg viewBox="0 0 24 24" fill="none" className="h-3.5 w-3.5" aria-hidden="true">
            <path
              d="M7 17L17 7M17 7H9M17 7V15"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      )}
    </div>
  );

  if (!sponsor.url) {
    return content;
  }

  return (
    <a
      href={sponsor.url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Visit ${sponsor.name}`}
    >
      {content}
    </a>
  );
}
