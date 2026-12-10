"use client";
import { useEffect, useState } from "react";
import { ChevronDown, ExternalLink } from "lucide-react";
import type { ScheduleEntry, TempleView } from "@/features/temples/types";
import { servicesForDate, regularServices } from "@/features/temples/schedules";
import { formatDate } from "@/lib/utils";
import { offsetMoscowDate, serviceDateLabel } from "@/features/temples/worship";

const weekdays = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];

const scheduleLinkClass =
  "inline-flex min-h-11 w-fit max-w-full items-center gap-2 rounded-sm text-xs font-medium text-primary underline decoration-primary/35 underline-offset-4 hover:decoration-primary";

export function TempleSchedule({
  temple
}: {
  temple: Pick<
    TempleView,
    | "scheduleSummary"
    | "scheduleEntries"
    | "scheduleSourceUrl"
    | "websiteUrl"
    | "lastVerifiedAt"
  >;
}) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const timer = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const entries = temple.scheduleEntries ?? [];
  const groups = now
    ? Array.from({ length: 7 }, (_, i) => {
        const day = offsetMoscowDate(i, now);
        return { day, entries: servicesForDate(entries, day, now) };
      }).filter((group) => group.entries.length)
    : [];
  const source = temple.scheduleSourceUrl ?? temple.websiteUrl;
  const sourceIsDirectory = Boolean(source?.includes("sprav.moseparh.ru"));
  const weekly = regularServices(entries);

  return (
    <div className="space-y-5">
      {groups.length > 0 && (
        <section>
          <h3 className="text-base font-semibold">Ближайшие службы по датам</h3>
          <div className="mt-2 grid gap-2 md:grid-cols-2 md:gap-x-5">
            {groups.map((group) => (
              <section key={group.day}>
                <h4 className="rounded-lg bg-primary-soft px-3 py-2 text-sm font-semibold text-primary">
                  {serviceDateLabel(group.day, now ?? undefined)}
                </h4>
                <ul className="divide-y divide-card-border px-1">
                  {group.entries.map((entry) => (
                    <ScheduleRow key={entry.id} entry={entry} />
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </section>
      )}

      {weekly.length > 0 && (
        <section>
          <h3 className="text-base font-semibold">Обычное расписание</h3>
          <ul className="mt-2 divide-y divide-card-border border-t border-card-border">
            {weekly.map((entry) => (
              <ScheduleRow
                key={entry.id}
                entry={entry}
                dayLabel={
                  entry.weekdays?.length === 7
                    ? "Ежедневно"
                    : entry.weekdays
                        ?.map((day) => weekdays[day - 1])
                        .join(", ") || "Дни уточняются"
                }
              />
            ))}
          </ul>
        </section>
      )}

      {!groups.length && !weekly.length && (
        <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
          {now ? "Актуальное расписание уточняется." : "Загрузка расписания…"}
        </p>
      )}

      <div className="rounded-2xl bg-muted px-4 pt-3 pb-3">
        <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
          В праздники и особые дни время может меняться. Перед поездкой сверьте
          расписание с источником или уточните его в приходе.
        </p>
        {source && (
          <a
            href={source}
            target="_blank"
            rel="noreferrer"
            className={scheduleLinkClass}
          >
            {sourceIsDirectory
              ? "Справочник Московской епархии"
              : temple.scheduleSourceUrl
                ? "Открыть источник расписания"
                : "Сайт храма"}
            <ExternalLink className="size-3.5 shrink-0" aria-hidden />
          </a>
        )}
      </div>

      {temple.scheduleSummary && (
        <details className="details-panel group/source border-b border-card-border">
          <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-sm py-2 text-sm font-semibold">
            Сведения из справочника
            <ChevronDown
              className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 motion-reduce:transition-none group-open/source:rotate-180"
              aria-hidden
            />
          </summary>
          <p className="pb-2 whitespace-pre-line text-sm leading-7 text-muted-foreground">
            {temple.scheduleSummary}
          </p>
          <p className="pb-3 text-xs leading-5 text-muted-foreground">
            Справочные сведения могут быть устаревшими.
          </p>
        </details>
      )}
    </div>
  );
}

function ScheduleRow({
  entry,
  dayLabel
}: {
  entry: ScheduleEntry;
  dayLabel?: string;
}) {
  const time = entry.startsAt.slice(0, 5);

  return (
    <li className="grid grid-cols-[3.1rem_minmax(0,1fr)] items-start gap-2 py-2.5">
      <time
        dateTime={time}
        className="text-sm font-semibold text-primary tabular-nums"
      >
        {time}
      </time>
      <div>
        {dayLabel && (
          <p className="text-xs leading-5 text-muted-foreground">{dayLabel}</p>
        )}
        <p className="text-sm leading-5 font-medium">{entry.title}</p>
        {entry.scopeNote && (
          <p className="mt-1 text-xs leading-5 text-muted-foreground">
            {entry.scopeNote}
          </p>
        )}
        {dayLabel && entry.comment && (
          <details className="mt-1 text-xs leading-5 text-muted-foreground">
            <summary className="min-h-11 cursor-pointer rounded-sm content-center">
              Примечание источника
            </summary>
            <p>{entry.comment}</p>
          </details>
        )}
        <a
          href={entry.sourceUrl}
          target="_blank"
          rel="noreferrer"
          className={scheduleLinkClass}
        >
          {entry.status === "REVIEW"
            ? "Справочно · источник"
            : "Источник · проверено"}{" "}
          {formatDate(entry.verifiedAt)}
        </a>
      </div>
    </li>
  );
}
