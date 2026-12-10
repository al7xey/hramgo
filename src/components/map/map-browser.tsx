"use client";
import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { List, MapPin, RotateCw, SearchX } from "lucide-react";
import { loadCatalog } from "@/features/temples/client-catalog";
import { searchTemples } from "@/features/temples/search";
import type { TempleView } from "@/features/temples/types";
import { LazyTempleMap } from "./lazy-temple-map";
import { TempleSearchBar } from "@/components/temples/temple-search-bar";
import { ActiveFilters } from "@/components/temples/active-filters";
import { Button } from "@/components/ui/button";
import { templeSearchSchema } from "@/features/temples/validation";
import { routeToYandexMaps } from "@/lib/utils";

export function MapBrowser() {
  const params = useSearchParams(),
    router = useRouter();
  const [items, setItems] = useState<TempleView[]>([]);
  const [loading, setLoading] = useState(true),
    [error, setError] = useState(false),
    [retry, setRetry] = useState(0);
  const [limit, setLimit] = useState(18);
  const activeSlug = params.get("temple") ?? undefined;
  const queryParams = new URLSearchParams(params.toString());
  queryParams.delete("temple");
  const viewKey = queryParams.toString();
  const listHref = "/temples/" + (viewKey ? "?" + viewKey : "");
  useEffect(() => {
    setLimit(18);
  }, [viewKey]);
  useEffect(() => {
    let active = true;
    setLoading(true);
    loadCatalog()
      .then((data) => {
        if (active) {
          setItems(data);
          setError(false);
        }
      })
      .catch(() => {
        if (active) setError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [retry]);
  const input = useMemo(
    () => templeSearchSchema.parse(readSearchParams(viewKey)),
    [viewKey]
  );
  const results = useMemo(() => searchTemples(items, input), [items, input]);
  const temples = useMemo(
    () =>
      results
        .filter((t) => t.latitude != null && t.longitude != null)
        .map((t) => ({ ...t, photoUrl: t.photos[0]?.imageUrl })),
    [results]
  );
  const selected = temples.find((t) => t.slug === activeSlug);
  const ordered = selected
    ? [selected, ...temples.filter((t) => t.slug !== activeSlug)]
    : temples;
  function select(slug: string | undefined) {
    const next = new URLSearchParams(params.toString());
    if (slug) next.set("temple", slug);
    else next.delete("temple");
    router.replace("/map/" + (next.size ? "?" + next : ""), { scroll: false });
  }
  function templeHref(slug: string) {
    const next = new URLSearchParams(viewKey);
    next.set("temple", slug);
    return `/temples/${slug}/?returnTo=${encodeURIComponent(`/map/?${next}`)}`;
  }
  const withoutCoordinates = results.length - temples.length;

  return (
    <div className="grid min-w-0 gap-4">
      <header className="grid min-w-0 gap-3">
        <div>
          <p className="section-kicker">Карта</p>
          <h1 className="page-title">Храмы на карте</h1>
        </div>
        <div className="grid w-full max-w-[44rem] min-w-0 gap-2 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
          <TempleSearchBar
            key={viewKey}
            action="/map/"
            defaultValue={input.query}
            parameters={viewKey}
            toolbar
          />
          <Button asChild size="sm" variant="outline" className="w-fit">
            <Link href={listHref}>
              <List className="size-4" aria-hidden />
              Смотреть списком
            </Link>
          </Button>
        </div>
        <p role="status" className="text-sm leading-5 text-muted-foreground">
          {loading
            ? "Загрузка храмов…"
            : error
              ? "Каталог пока недоступен"
              : `На карте: ${temples.length}${withoutCoordinates ? ` · Без координат: ${withoutCoordinates}` : ""}`}
          {!loading &&
          !error &&
          input.latitude != null &&
          input.longitude != null
            ? ` · Радиус ${input.radiusKm ?? 5} км`
            : ""}
        </p>
        <ActiveFilters input={input} parameters={viewKey} basePath="/map/" />
      </header>

      {error ? (
        <div
          role="alert"
          className="grid justify-items-start gap-3 rounded-2xl border border-card-border bg-card p-5"
        >
          <p>Не удалось загрузить храмы. Попробуйте ещё раз.</p>
          <Button
            size="sm"
            variant="outline"
            className="rounded-2xl"
            onClick={() => setRetry((value) => value + 1)}
          >
            <RotateCw className="size-4" aria-hidden />
            Повторить
          </Button>
        </div>
      ) : loading ? (
        <div
          aria-busy="true"
          aria-hidden="true"
          className="h-[min(56svh,420px)] min-h-[300px] rounded-2xl border border-card-border bg-muted md:h-[500px]"
        />
      ) : !temples.length ? (
        <section className="grid justify-items-start gap-3 rounded-2xl border border-card-border bg-card p-5">
          <SearchX className="size-5 text-primary" aria-hidden />
          <h2 className="text-lg font-semibold">Храмы на карте не найдены</h2>
          <p className="text-sm text-muted-foreground">
            {withoutCoordinates
              ? "У найденных храмов пока нет координат. Их можно открыть в списке."
              : "Попробуйте изменить запрос или сбросить фильтры."}
          </p>
          {withoutCoordinates ? (
            <Button asChild size="sm" variant="outline" className="rounded-2xl">
              <Link href={listHref}>Открыть найденные храмы</Link>
            </Button>
          ) : viewKey ? (
            <Button asChild size="sm" variant="outline" className="rounded-2xl">
              <Link href="/map/">Сбросить поиск</Link>
            </Button>
          ) : null}
        </section>
      ) : (
        <div className="grid min-w-0 gap-4 xl:grid-cols-[minmax(0,1fr)_320px] xl:items-start">
          <LazyTempleMap
            temples={temples}
            activeSlug={activeSlug}
            onSelect={select}
            viewKey={viewKey}
            listHref={listHref}
          />
          <section
            aria-label="Храмы на карте списком"
            className="hidden max-h-[600px] min-w-0 gap-2 overflow-y-auto rounded-2xl border border-card-border bg-card p-3 xl:grid"
          >
            <h2 className="px-2 pt-1 text-sm font-semibold">Найденные храмы</h2>
            {ordered.slice(0, limit).map((t) => (
              <article
                key={t.id}
                className={`min-w-0 rounded-2xl border px-3 py-1.5 ${t.slug === activeSlug ? "border-primary/40 bg-primary-soft" : "border-card-border bg-background"}`}
              >
                <h3>
                  <button
                    type="button"
                    className="flex min-h-11 w-full items-center gap-2 rounded-xl text-left text-sm font-semibold leading-5 text-primary"
                    aria-pressed={t.slug === activeSlug}
                    aria-label={`Показать на карте: ${t.name}`}
                    onClick={() => select(t.slug)}
                  >
                    <MapPin className="size-4 shrink-0" aria-hidden />
                    <span className="min-w-0 break-words">{t.name}</span>
                  </button>
                </h3>
                {t.address && (
                  <p className="line-clamp-2 text-sm leading-5 text-muted-foreground">
                    {t.address}
                  </p>
                )}
                <div className="flex flex-wrap gap-x-3">
                  <Link
                    className="inline-flex min-h-11 items-center text-sm text-primary underline"
                    href={templeHref(t.slug)}
                  >
                    О храме
                  </Link>
                  <a
                    className="inline-flex min-h-11 items-center text-sm text-primary underline"
                    href={routeToYandexMaps(t.address, t.latitude, t.longitude)}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Маршрут
                  </a>
                </div>
              </article>
            ))}
            {ordered.length > limit && (
              <Button
                size="sm"
                variant="outline"
                className="rounded-2xl"
                onClick={() => setLimit((value) => value + 18)}
              >
                Показать ещё
              </Button>
            )}
          </section>
        </div>
      )}
    </div>
  );
}

function readSearchParams(value: string) {
  const params = new URLSearchParams(value);
  return Object.fromEntries(
    [...new Set(params.keys())].map((key) => {
      const values = params.getAll(key);
      return [key, values.length > 1 ? values : values[0]];
    })
  );
}
