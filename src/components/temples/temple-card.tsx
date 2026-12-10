"use client";
import Link from "next/link";
import { Church, Clock3, MapPin } from "lucide-react";
import { TemplePhoto } from "@/components/temples/temple-photo";
import { TransitSummary } from "@/components/temples/transit-chip";
import { formatServiceDays, nextService } from "@/features/temples/worship";
import type { TempleCardView, ScheduleEntry } from "@/features/temples/types";

export function TempleCard({
  temple,
  service: selectedService,
  returnTo,
  onOpen,
  selected = false,
  eager = false
}: {
  temple: TempleCardView;
  service?: ScheduleEntry;
  returnTo?: string;
  onOpen?: () => void;
  selected?: boolean;
  eager?: boolean;
}) {
  const photo = temple.photos[0];
  const next = !selectedService
    ? nextService(temple.scheduleEntries ?? [])
    : undefined;
  const service =
    selectedService ??
    (next ? { ...next.entry, serviceDate: next.date } : undefined);
  const href = `/temples/${temple.slug}/${returnTo ? `?returnTo=${encodeURIComponent(returnTo)}` : ""}`;
  return (
    <article>
      <Link
        href={href}
        prefetch={false}
        onClick={onOpen}
        aria-label={`Открыть храм: ${temple.name}`}
        className={`temple-result grid h-full grid-cols-[76px_minmax(0,1fr)] items-start gap-3 rounded-3xl border bg-card p-3 sm:grid-cols-[100px_minmax(0,1fr)] ${selected ? "border-primary ring-1 ring-primary" : "border-card-border"}`}
      >
        <div className="relative aspect-square overflow-hidden rounded-[18px] bg-muted">
          {photo ? (
            <TemplePhoto
              src={photo.imageUrl}
              alt=""
              className="absolute inset-0"
              decorative
              eager={eager}
            />
          ) : (
            <div className="grid h-full place-items-center text-primary">
              <Church className="size-6" aria-hidden />
            </div>
          )}
        </div>
        <div className="grid gap-1.5">
          <h2 className="break-words text-sm font-bold leading-snug sm:text-base">
            {temple.name}
          </h2>
          <p className="flex items-start gap-1.5 text-xs leading-5 text-muted-foreground">
            <MapPin className="mt-0.5 size-3.5 shrink-0" aria-hidden />
            <span>
              {formatCardAddress(temple.address) || "Адрес уточняется"}
            </span>
          </p>
          {temple.transit.length > 0 && (
            <TransitSummary transit={temple.transit} limit={1} compact />
          )}
          {service && (
            <div className="flex items-start gap-1.5 text-xs leading-5 text-primary">
              <Clock3 className="mt-0.5 size-3.5 shrink-0" aria-hidden />
              <div>
                <p>
                  <strong>{service.startsAt.slice(0, 5)}</strong> ·{" "}
                  {service.title}
                </p>
                <p className="text-muted-foreground">
                  {formatServiceDays(service)}
                  {service.status === "REVIEW" ? " · Справочно" : ""}
                </p>
              </div>
            </div>
          )}
        </div>
      </Link>
    </article>
  );
}

function formatCardAddress(address?: string | null) {
  return (address ?? "")
    .replace(/^\s*\d{6},?\s*/u, "")
    .replace(/^(г\.?\s*)?Москва,?\s*/iu, "")
    .trim();
}
