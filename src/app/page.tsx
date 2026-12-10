import type { Metadata } from "next";
import Link from "next/link";
import {
  CalendarDays,
  HeartHandshake,
  Map,
  Sunrise,
  Sunset
} from "lucide-react";
import { readCatalog } from "@/features/temples/repository";
import { regularServices } from "@/features/temples/schedules";
import { TempleSearchBar } from "@/components/temples/temple-search-bar";
import { NearbyButton } from "@/components/temples/nearby-button";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title:
    "Найдите храм в Москве — поиск храмов, адреса, метро, МЦД и расписания",
  description:
    "HramGo помогает найти православный храм в Москве по названию, улице, району, метро, МЦД или ветке. В каталоге есть адреса, карта, расписания богослужений, контакты, фото и официальные сайты.",
  alternates: { canonical: "/" },
  openGraph: {
    title:
      "Найдите храм в Москве — поиск храмов, метро, МЦД и расписания | HramGo",
    description:
      "Найдите православный храм Москвы по названию, улице, району, метро, МЦД или ветке: адреса, расписания, контакты, фото и карта.",
    url: "https://hramgo.ru",
    type: "website",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "HramGo — поиск храмов Москвы"
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title:
      "Найдите храм в Москве — поиск храмов, метро, МЦД и расписания | HramGo",
    description:
      "Поиск храмов Москвы по названию, улице, району, метро, МЦД, ветке, расписанию и контактам.",
    images: ["/twitter-image"]
  }
};

const serviceGroups = [
  {
    title: "Литургия",
    kind: "liturgy",
    icon: Sunrise,
    times: [
      { label: "До 8:00", from: "00:00", to: "07:59" },
      ...["08:00", "09:00", "10:00"].map((time) => ({
        label: time,
        from: time,
        to: time
      }))
    ]
  },
  {
    title: "Вечерняя служба",
    kind: "evening",
    icon: Sunset,
    times: ["17:00", "18:00"].map((time) => ({
      label: time,
      from: time,
      to: time
    }))
  }
];

export default async function HomePage() {
  const temples = await readCatalog();
  const withSchedule = temples.filter(
    (t) => regularServices(t.scheduleEntries ?? []).length
  ).length;
  return (
    <div className="mx-auto grid max-w-5xl gap-7 md:gap-10">
      <section className="rounded-[32px] border border-card-border bg-card px-4 py-6 sm:px-7 md:p-9">
        <h1 className="page-title">Найдите храм в Москве</h1>
        <p className="mt-3 max-w-lg text-sm leading-6 text-muted-foreground md:text-base">
          Найдите ближайший храм, посмотрите расписание и постройте маршрут.
        </p>
        <div className="mt-5 max-w-xl">
          <TempleSearchBar />
          <div className="mt-2 flex flex-wrap items-start gap-1">
            <NearbyButton compact />
            <Button asChild size="sm" variant="ghost" className="text-primary">
              <Link href="/map/">
                <Map className="size-4" aria-hidden />
                На карте
              </Link>
            </Button>
          </div>
        </div>
      </section>
      <section className="grid gap-3" aria-labelledby="quick-services">
        <div>
          <h2 id="quick-services" className="section-title">
            Поиск по времени службы
          </h2>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">
            По обычному расписанию. День недели можно выбрать в фильтрах.
          </p>
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          {serviceGroups.map(({ title, kind, icon: Icon, times }) => (
            <section
              key={kind}
              className="rounded-3xl border border-card-border bg-card px-3 py-3 sm:px-4"
            >
              <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold">
                <Icon className="size-4 text-primary" aria-hidden />
                {title}
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {times.map(({ label, from, to }) => (
                  <Button key={from} asChild size="sm" variant="outline">
                    <Link
                      aria-label={
                        kind === "evening"
                          ? `Вечернее богослужение в ${label}`
                          : from === "00:00"
                            ? "Есть ранняя литургия, до 8:00"
                            : `Литургия в ${label}`
                      }
                      href={`/temples/?scheduleMode=regular&worship=${kind}&timeFrom=${from}&timeTo=${to}`}
                    >
                      {label}
                    </Link>
                  </Button>
                ))}
              </div>
            </section>
          ))}
        </div>
        <p className="flex items-start gap-2 text-sm leading-6 text-muted-foreground">
          <CalendarDays
            className="mt-1 size-4 shrink-0 text-primary"
            aria-hidden
          />
          В праздники время службы может меняться. Перед поездкой сверьте
          расписание с источником в карточке храма.
        </p>
      </section>
      <section
        id="support-project"
        className="grid gap-5 rounded-[32px] border border-card-border bg-primary-soft p-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center md:p-8"
        aria-labelledby="support-project-title"
      >
        <div>
          <HeartHandshake className="mb-3 size-8 text-primary" aria-hidden />
          <h2 id="support-project-title" className="section-title">
            Поддержать проект
          </h2>
          <p className="mt-2 max-w-lg text-sm leading-6 text-muted-foreground md:text-base">
            HramGo бесплатный для всех. Ваша поддержка помогает обновлять
            расписания, проверять сведения о храмах и развивать карту.
          </p>
        </div>
        <Button asChild size="lg" className="w-full sm:w-auto">
          <Link href="/support/">Поддержать HramGo</Link>
        </Button>
      </section>
      <section
        className="grid items-start gap-3 border-t border-card-border pt-5 md:grid-cols-[1fr_auto]"
        aria-labelledby="about-catalog"
      >
        <div>
          <h2 id="about-catalog" className="text-base font-semibold">
            О каталоге
          </h2>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">
            В каталоге {temples.length} храмов, у {withSchedule} есть обычное
            расписание. Время пути от станции со знаком ≈ указано
            приблизительно.
          </p>
        </div>
        <Button
          asChild
          variant="ghost"
          size="sm"
          className="w-fit text-primary"
        >
          <Link href="/sources/">Источники сведений</Link>
        </Button>
      </section>
    </div>
  );
}
