import Link from "next/link";
import { memo } from "react";
import {
  ArrowUpRight,
  Church,
  ExternalLink,
  Navigation,
  X
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { TemplePhoto } from "@/components/temples/temple-photo";
import { TransitSummary } from "@/components/temples/transit-chip";
import type { TempleMapView } from "@/features/temples/types";
import { routeToYandexMaps } from "@/lib/utils";

export const TempleMapBottomSheet = memo(function TempleMapBottomSheet({
  temple,
  onClose
}: {
  temple: TempleMapView;
  onClose?: () => void;
}) {
  const returnParams = new URLSearchParams(
    typeof window !== "undefined" ? window.location.search : ""
  );
  returnParams.set("temple", temple.slug);
  const templeHref = `/temples/${temple.slug}/?returnTo=${encodeURIComponent(`/map/?${returnParams}`)}`;
  const displayAddress = formatMapAddress(temple.address);

  return (
    <article
      aria-label="Выбранный храм"
      className="pointer-events-auto relative grid gap-2 rounded-3xl border border-card-border bg-card p-2.5 shadow-lg shadow-primary/15"
    >
      {onClose && (
        <Button
          type="button"
          size="icon"
          variant="ghost"
          onClick={onClose}
          className="absolute right-1 top-1 rounded-xl"
          aria-label="Закрыть карточку"
        >
          <X className="size-4" aria-hidden />
        </Button>
      )}
      <div className="flex min-h-12 items-start gap-2.5 pr-10">
        {temple.photoUrl ? (
          <TemplePhoto
            src={temple.photoUrl}
            alt={temple.name}
            className="size-12 shrink-0 rounded-xl"
          />
        ) : (
          <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary">
            <Church className="size-5" aria-hidden />
          </span>
        )}
        <div className="min-w-0">
          <h2
            className="line-clamp-2 text-sm font-semibold leading-5"
            title={temple.name}
          >
            {temple.name}
          </h2>
          {displayAddress && (
            <p
              className="mt-0.5 truncate text-xs leading-4 text-muted-foreground"
              title={displayAddress}
            >
              {displayAddress}
            </p>
          )}
        </div>
      </div>
      {temple.transit.length > 0 && (
        <TransitSummary transit={temple.transit} limit={1} compact singleLine />
      )}
      <div className="flex min-w-0 gap-1.5">
        <Button asChild size="sm" className="min-w-0 flex-1 rounded-xl px-2">
          <Link href={templeHref}>
            О храме <ArrowUpRight className="size-4 shrink-0" aria-hidden />
          </Link>
        </Button>
        <Button
          asChild
          variant="outline"
          size="sm"
          className="min-w-0 flex-1 rounded-xl px-2"
        >
          <a
            href={routeToYandexMaps(
              temple.address,
              temple.latitude,
              temple.longitude
            )}
            target="_blank"
            rel="noreferrer"
          >
            <Navigation className="size-4 shrink-0" aria-hidden />
            Маршрут
          </a>
        </Button>
        {temple.websiteUrl && (
          <Button
            asChild
            variant="outline"
            size="icon"
            className="shrink-0 rounded-xl"
          >
            <a
              href={temple.websiteUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="Официальный сайт"
              title="Официальный сайт"
            >
              <ExternalLink className="size-4" aria-hidden />
            </a>
          </Button>
        )}
      </div>
    </article>
  );
});

function formatMapAddress(address?: string | null) {
  return (address ?? "")
    .replace(/^\s*\d{6},?\s*/u, "")
    .replace(/^(г\.?\s*)?Москва,?\s*/iu, "")
    .trim();
}
