"use client";
import { useEffect, useRef, useState, type ComponentType } from "react";
import Link from "next/link";
import { MapPinOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { TempleMapProps } from "./temple-map";

export function LazyTempleMap(props: TempleMapProps) {
  const node = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [Component, setComponent] =
    useState<ComponentType<TempleMapProps> | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!("IntersectionObserver" in window)) {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "150px" }
    );
    if (node.current) observer.observe(node.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!visible) return;
    let active = true;
    import("./temple-map")
      .then((module) => {
        if (active) setComponent(() => module.TempleMap);
      })
      .catch(() => {
        if (active) setError(true);
      });
    return () => {
      active = false;
    };
  }, [visible]);

  return (
    <div ref={node} className="min-w-0">
      {Component ? (
        <Component {...props} />
      ) : (
        <div
          className="grid h-[min(56svh,420px)] min-h-[300px] place-items-center rounded-2xl border border-card-border bg-muted p-5 text-center md:h-[500px]"
          role={error ? "alert" : "status"}
        >
          {error ? (
            <div className="grid max-w-xs justify-items-center gap-3">
              <MapPinOff className="size-5 text-primary" aria-hidden />
              <p>Не удалось загрузить карту. Поиск и список доступны.</p>
              <Button
                size="sm"
                variant="outline"
                className="rounded-2xl"
                onClick={() => window.location.reload()}
              >
                Обновить страницу
              </Button>
              <Button asChild size="sm" variant="ghost" className="rounded-2xl">
                <Link href={props.listHref ?? "/temples/"}>Открыть список</Link>
              </Button>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">Загрузка карты…</p>
          )}
        </div>
      )}
    </div>
  );
}
