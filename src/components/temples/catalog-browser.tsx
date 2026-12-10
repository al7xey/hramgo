"use client";
import {
  Suspense,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState
} from "react";
import { useSearchParams } from "next/navigation";
import { Map, MapPinned } from "lucide-react";
import { TempleSearchBar } from "./temple-search-bar";
import { WorshipFilters } from "./worship-filters";
import { NearbyButton } from "./nearby-button";
import { ActiveFilters, getActiveFilters } from "./active-filters";
import { readListView, saveListView } from "@/features/temples/view-state";
import Link from "next/link";
import { TempleCard } from "./temple-card";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { LoadingState } from "@/components/ui/loading-state";
import { loadCatalog } from "@/features/temples/client-catalog";
import { searchTemples } from "@/features/temples/search";
import { matchingServices, hasWorshipFilter } from "@/features/temples/worship";
import { templeSearchSchema } from "@/features/temples/validation";
import { filterableParishServiceKinds } from "@/features/temples/parish-services";
import type { TempleCardView, TempleView } from "@/features/temples/types";
function CatalogQuery({ onChange }: { onChange: (value: string) => void }) {
  const key = useSearchParams().toString();
  useLayoutEffect(() => onChange(key), [key, onChange]);
  return null;
}

export function CatalogBrowser({
  initialTemples,
  initialCount
}: {
  initialTemples: TempleCardView[];
  initialCount: number;
}) {
  const [queryKey, setQueryKey] = useState<string | null>(null);
  const key = queryKey ?? "";
  const params = useMemo(() => new URLSearchParams(key), [key]);
  const [temples, setTemples] = useState<TempleView[]>([]);
  const [error, setError] = useState(false),
    [loading, setLoading] = useState(true);
  const [retry, setRetry] = useState(0),
    [limit, setLimit] = useState(18);
  const loader = useRef<HTMLDivElement>(null);
  const input = useMemo(
    () =>
      templeSearchSchema.parse(
        Object.fromEntries(
          [...new Set(params.keys())].map((k) => [
            k,
            params.getAll(k).length > 1
              ? params.getAll(k)
              : (params.get(k) ?? undefined)
          ])
        )
      ),
    [params]
  );
  useEffect(() => {
    let active = true;
    setLoading(true);
    void loadCatalog()
      .then((data) => {
        if (active) {
          setTemples(data);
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
  useEffect(
    () => setLimit(readListView(`/temples/?${key}`)?.limit ?? 18),
    [key]
  );
  const restored = useRef<string | null>(null);
  useEffect(() => {
    if (loading || restored.current === key) return;
    const state = readListView(`/temples/?${key}`);
    if (state && limit >= state.limit) {
      const frame = requestAnimationFrame(() => {
        window.scrollTo({ top: state.scrollY, behavior: "instant" });
        restored.current = key;
      });
      return () => cancelAnimationFrame(frame);
    }
  }, [key, loading, limit]);
  const mapParams = new URLSearchParams(key);
  mapParams.delete("temple");
  const mapHref = "/map/" + (mapParams.size ? "?" + mapParams : "");
  const results = useMemo(
    () => searchTemples(temples, input),
    [temples, input]
  );
  const showInitial = !key && temples.length === 0;
  const visibleTemples = showInitial ? initialTemples : results;
  const resultCount = showInitial ? initialCount : results.length;
  useEffect(() => {
    if (!loader.current || loading || limit >= results.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) setLimit((value) => value + 18);
      },
      { rootMargin: "240px 0px" }
    );
    observer.observe(loader.current);
    return () => observer.disconnect();
  }, [limit, loading, results.length]);
  return (
    <div
      id="catalog-first-paint"
      data-search-ready={queryKey !== null ? "" : undefined}
      className="grid gap-5 lg:gap-10 lg:grid-cols-[minmax(0,300px)_minmax(0,1fr)]"
    >
      <Suspense fallback={null}>
        <CatalogQuery onChange={setQueryKey} />
      </Suspense>
      <aside className="grid min-w-0 gap-3 lg:sticky lg:top-20 lg:self-start">
        <div>
          <h1 className="page-title">Храмы Москвы</h1>
        </div>
        <TempleSearchBar
          key={input.query ?? ""}
          defaultValue={input.query}
          parameters={key}
        />
        <div className="flex min-w-0 flex-wrap items-start gap-2">
          <WorshipFilters
            key={"filters:" + key}
            input={input}
            activeCount={getActiveFilters(input, key).length}
            serviceKinds={filterableParishServiceKinds}
            districts={
              temples.filter((t) => t.district).length >= temples.length * 0.5
                ? [
                    ...new Set(
                      temples
                        .map((t) => t.district)
                        .filter((v): v is string => Boolean(v))
                    )
                  ].sort()
                : []
            }
          />
          <NearbyButton compact />
        </div>
        <ActiveFilters input={input} parameters={key} />
      </aside>
      <section
        className="catalog-results grid min-w-0 content-start gap-3 lg:gap-4"
        aria-label="Результаты поиска"
      >
        {hasWorshipFilter(input) &&
          (input.scheduleMode === "regular" ||
            input.liturgyTime ||
            input.eveningTime) && (
            <div className="rounded-[22px] border border-card-border bg-primary-soft p-4 text-sm">
              <p className="font-semibold">Обычное расписание богослужений</p>
              <p className="mt-1 text-muted-foreground">
                {input.worship === "evening" || input.eveningTime
                  ? "Вечерняя служба"
                  : input.worship === "liturgy" || input.liturgyTime
                    ? "Литургия"
                    : "Недельное расписание"}
                {input.timeFrom || input.eveningTime || input.liturgyTime
                  ? ` · ${input.timeFrom ?? input.eveningTime ?? input.liturgyTime}`
                  : ""}
                . Справочные сведения отмечены в карточках храмов. В праздники
                расписание может меняться.
              </p>
            </div>
          )}
        {loading && !showInitial ? (
          <LoadingState label="Загрузка храмов" />
        ) : error && !showInitial ? (
          <>
            <EmptyState
              icon={MapPinned}
              title="Не удалось загрузить храмы"
              description="Попробуйте загрузить каталог ещё раз."
            />
            <Button
              className="w-fit"
              size="sm"
              onClick={() => setRetry((v) => v + 1)}
            >
              Повторить
            </Button>
          </>
        ) : !visibleTemples.length ? (
          <div className="grid gap-3">
            <EmptyState
              icon={MapPinned}
              title="Храмы не найдены"
              description="Попробуйте снять фильтры или изменить запрос. Отсутствие подтверждённых данных не означает, что богослужений нет."
            />
            {getActiveFilters(input, key).length > 0 ? (
              <Button asChild size="sm" variant="outline" className="w-fit">
                <Link
                  href={
                    "/temples/" +
                    (input.query
                      ? "?" + new URLSearchParams({ query: input.query })
                      : "")
                  }
                >
                  Снять фильтры
                </Link>
              </Button>
            ) : (
              <Button asChild size="sm" variant="outline" className="w-fit">
                <Link href="/temples/">Все храмы</Link>
              </Button>
            )}
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-x-3">
              <p className="text-sm text-muted-foreground" aria-live="polite">
                Найдено: {resultCount}
                {input.latitude != null && input.longitude != null
                  ? ` · до ${input.radiusKm ?? 5} км от точки поиска по прямой`
                  : " · по всей Москве"}
              </p>
              <Button
                asChild
                size="sm"
                variant="ghost"
                className="text-primary"
              >
                <Link href={mapHref}>
                  <Map className="size-4" aria-hidden />
                  На карте
                </Link>
              </Button>
            </div>
            <div className="grid gap-3 xl:grid-cols-2">
              {visibleTemples.slice(0, limit).map((temple, index) => (
                <TempleCard
                  key={temple.id}
                  temple={temple}
                  eager={index < 2}
                  returnTo={`/temples/?${key}`}
                  selected={params.get("temple") === temple.slug}
                  onOpen={() => saveListView(`/temples/?${key}`, limit)}
                  service={
                    hasWorshipFilter(input)
                      ? matchingServices(temple.scheduleEntries ?? [], input)[0]
                      : undefined
                  }
                />
              ))}
            </div>
            {error && showInitial && (
              <div
                role="status"
                className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground"
              >
                <p>Показаны первые храмы. Полный каталог не загрузился.</p>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setRetry((v) => v + 1)}
                >
                  Повторить
                </Button>
              </div>
            )}
            {results.length > limit && (
              <div ref={loader} className="pb-2">
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => setLimit((v) => v + 18)}
                >
                  Показать ещё
                </Button>
              </div>
            )}
          </>
        )}
      </section>
      {queryKey === null && (
        <p
          className="catalog-initial-loading text-sm text-muted-foreground"
          role="status"
        >
          Загрузка результатов…
        </p>
      )}
    </div>
  );
}
