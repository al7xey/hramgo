import type { Metadata } from "next";
import { Suspense } from "react";
import { CatalogBrowser } from "@/components/temples/catalog-browser";
import { TempleCard } from "@/components/temples/temple-card";
import { TempleSearchBar } from "@/components/temples/temple-search-bar";
import { Button } from "@/components/ui/button";
import { listTemples, toTempleCardDto } from "@/features/temples/repository";
import { Map, SlidersHorizontal, LocateFixed } from "lucide-react";
import Link from "next/link";
export const metadata: Metadata = {
  title: "Поиск храмов Москвы — храмы рядом с метро, МЦД, адреса и расписания",
  description:
    "HramGo — каталог и поиск православных храмов Москвы по названию, улице, району, адресу, метро, МЦД, ветке метро, расписанию богослужений, фото, контактам и официальным сайтам.",
  keywords: [
    "храмы Москвы",
    "православные храмы Москвы",
    "поиск храмов",
    "поиск храмов Москвы",
    "храм рядом",
    "храмы рядом с метро",
    "храмы рядом с МЦД",
    "храмы на ветке метро",
    "храмы на ветке МЦД",
    "храмы возле метро Москва",
    "найти храм в Москве",
    "расписание храма",
    "расписание богослужений в храме",
    "церкви Москвы",
    "московские храмы"
  ],
  alternates: { canonical: "/temples/" },
  openGraph: {
    title: "Поиск храмов Москвы — адреса, метро, МЦД и расписания | HramGo",
    description:
      "Найдите храм Москвы по названию, улице, району, станции метро, МЦД или ветке: адреса, расписания богослужений, контакты и фото.",
    url: "https://hramgo.ru/temples/",
    type: "website",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "Каталог храмов Москвы"
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title: "Поиск храмов Москвы — адреса, метро, МЦД и расписания | HramGo",
    description:
      "Каталог храмов Москвы с поиском по улице, району, метро, МЦД, ветке, расписанию, фото и контактам.",
    images: ["/twitter-image"]
  }
};

export default async function TemplesPage() {
  const catalog = await listTemples();
  const first = catalog.slice(0, 6).map(toTempleCardDto);
  return (
    <Suspense
      fallback={
        <div
          className="grid gap-5 lg:gap-10 lg:grid-cols-[minmax(0,300px)_minmax(0,1fr)]"
          id="catalog-first-paint"
        >
          <aside className="grid min-w-0 content-start gap-3">
            <h1 className="page-title">Храмы Москвы</h1>
            <TempleSearchBar />
            <div className="flex flex-wrap gap-2" aria-hidden>
              <Button disabled size="sm" variant="outline">
                <SlidersHorizontal className="size-[18px]" />
                Фильтры
              </Button>
              <Button disabled size="sm" variant="ghost">
                <LocateFixed className="size-4" />
                Рядом со мной
              </Button>
            </div>
          </aside>
          <section
            className="catalog-fallback-preview grid content-start gap-3 lg:gap-4"
            aria-label="Результаты поиска"
          >
            <div className="flex flex-wrap items-center justify-between gap-x-3">
              <p className="text-sm text-muted-foreground">
                Найдено: {catalog.length} · по всей Москве
              </p>
              <Button
                asChild
                size="sm"
                variant="ghost"
                className="text-primary"
              >
                <Link href="/map/">
                  <Map className="size-4" aria-hidden />
                  На карте
                </Link>
              </Button>
            </div>
            <div className="grid gap-3 xl:grid-cols-2">
              {first.map((temple, index) => (
                <TempleCard
                  key={temple.id}
                  temple={temple}
                  eager={index < 2}
                  returnTo="/temples/"
                />
              ))}
            </div>
          </section>
          <p
            className="catalog-fallback-loading text-sm text-muted-foreground"
            role="status"
          >
            Загрузка результатов…
          </p>
        </div>
      }
    >
      <CatalogBrowser initialTemples={first} initialCount={catalog.length} />
    </Suspense>
  );
}
