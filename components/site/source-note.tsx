import { t, type Lang } from "@/lib/i18n";

/**
 * Checklist "Source attribution": where the facts come from and how fresh
 * the reviews are, a link to the source, and an honest line that this is
 * a directory page, not the business's own site.
 */
export function SourceNote({
  lang,
  mapsUrl,
  updated,
  hasMentions,
  className = "",
}: {
  lang: Lang;
  mapsUrl?: string;
  updated?: string;
  hasMentions?: boolean;
  className?: string;
}) {
  const d = t(lang);
  return (
    <div className={`mx-auto max-w-6xl space-y-1.5 px-6 py-8 text-center text-xs leading-relaxed ${className}`}>
      <p>
        {d.sourceLine}
        {updated ? <> · {d.sourceUpdated(updated)}</> : null}
        {mapsUrl ? (
          <>
            {" · "}
            <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:no-underline">
              {d.seeOnGoogle}
            </a>
          </>
        ) : null}
      </p>
      {hasMentions ? <p>{d.mentionsSource}</p> : null}
      <p>{d.preview} {d.claimLine}</p>
    </div>
  );
}
