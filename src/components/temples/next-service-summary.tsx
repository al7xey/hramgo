"use client";
import { useEffect, useState } from "react";
import { ArrowDown, CalendarDays } from "lucide-react";
import { nextService, serviceDateLabel } from "@/features/temples/worship";
import { formatDate } from "@/lib/utils";
import type { ScheduleEntry } from "@/features/temples/types";

export function NextServiceSummary({ entries }: { entries: ScheduleEntry[] }) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const timer = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);
  const next = now ? nextService(entries, now) : undefined;

  return (
    <section className="rounded-3xl bg-primary-soft px-4 pt-4 sm:px-5">
      <h2 className="flex items-center gap-2 text-sm font-semibold text-primary">
        <CalendarDays className="size-4 shrink-0" aria-hidden />
        Ближайшее богослужение
      </h2>
      <div aria-live="polite">
        {!now ? (
          <p className="mt-2 text-sm text-muted-foreground">
            Проверяем расписание…
          </p>
        ) : next ? (
          <>
            <p className="mt-2 text-base font-semibold">
              {serviceDateLabel(next.date, now)} ·{" "}
              <time>{next.entry.startsAt.slice(0, 5)}</time>
            </p>
            <p className="mt-1 text-sm leading-6">{next.entry.title}</p>
            {next.entry.scopeNote && (
              <p className="text-sm leading-6 text-muted-foreground">
                {next.entry.scopeNote}
              </p>
            )}
            <a
              className="inline-flex min-h-11 w-fit items-center rounded-sm text-xs font-medium text-primary underline underline-offset-4"
              href={next.entry.sourceUrl}
              target="_blank"
              rel="noreferrer"
            >
              Источник · проверено {formatDate(next.entry.verifiedAt)}
            </a>
          </>
        ) : (
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Подтверждённое время ближайшей службы пока не указано.
          </p>
        )}
      </div>
      <a
        href="#schedule"
        className="inline-flex min-h-11 w-fit items-center gap-2 rounded-sm text-sm font-semibold text-primary hover:underline"
      >
        Смотреть расписание
        <ArrowDown className="size-4 shrink-0" aria-hidden />
      </a>
    </section>
  );
}
