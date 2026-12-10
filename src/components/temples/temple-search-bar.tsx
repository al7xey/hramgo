"use client";
import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";

export function TempleSearchBar({
  defaultValue,
  action = "/temples/",
  autoFocus = false,
  parameters = "",
  compact = false,
  toolbar = false
}: {
  defaultValue?: string;
  action?: string;
  autoFocus?: boolean;
  parameters?: string;
  compact?: boolean;
  toolbar?: boolean;
}) {
  const router = useRouter();
  const [query, setQuery] = useState(defaultValue ?? "");
  const inputRef = useRef<HTMLInputElement>(null);

  function navigate(value: string) {
    const next = new URLSearchParams(parameters);
    if ((next.get("query") ?? "") === value.trim()) return;
    if (value.trim()) next.set("query", value.trim());
    else next.delete("query");
    next.delete("temple");
    router.push(action + (next.size ? "?" + next : ""));
  }

  function submit(e: FormEvent<HTMLFormElement>) {
    if (!toolbar) return;
    e.preventDefault();
    navigate(query);
    inputRef.current?.blur();
  }

  return (
    <form
      action={action}
      role="search"
      aria-label="Поиск храма"
      onSubmit={submit}
      className={
        toolbar
          ? "flex min-w-0 items-center rounded-full border border-card-border bg-card pl-3 focus-within:border-action focus-within:ring-2 focus-within:ring-primary-soft"
          : `grid min-w-0 gap-3 ${compact ? "grid-cols-[minmax(0,1fr)_auto] xl:grid-cols-1" : ""}`
      }
    >
      {[...new URLSearchParams(parameters)]
        .filter(([name]) => name !== "query")
        .map(([name, value], i) => (
          <input key={`${name}-${i}`} type="hidden" name={name} value={value} />
        ))}
      <label
        className={
          toolbar ? "flex min-w-0 flex-1 items-center gap-2" : "relative block"
        }
      >
        <span className="sr-only">Название храма, адрес или метро</span>
        <Search
          className={
            toolbar
              ? "size-4 shrink-0 text-muted-foreground"
              : "pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground"
          }
          aria-hidden
        />
        <input
          ref={inputRef}
          name="query"
          type={toolbar ? "text" : "search"}
          inputMode="search"
          enterKeyHint="search"
          maxLength={120}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          autoFocus={autoFocus}
          autoComplete={toolbar ? "off" : undefined}
          placeholder={
            toolbar
              ? "Храм, адрес или метро"
              : "Название храма, адрес или метро"
          }
          className={
            toolbar
              ? "h-11 w-full min-w-0 bg-transparent text-base outline-none placeholder:text-muted-foreground"
              : "h-12 w-full min-w-0 rounded-[22px] border border-card-border bg-card px-12 text-base outline-none transition placeholder:text-muted-foreground focus:border-action focus:ring-4 focus:ring-primary-soft"
          }
        />
      </label>
      {toolbar ? (
        <>
          {query && (
            <button
              type="button"
              className="grid size-11 shrink-0 place-items-center rounded-full text-muted-foreground hover:text-primary"
              aria-label="Очистить поиск"
              onClick={() => {
                setQuery("");
                if (defaultValue) navigate("");
                else inputRef.current?.focus();
              }}
            >
              <X className="size-4" aria-hidden />
            </button>
          )}
          <button
            type="submit"
            className="grid size-11 shrink-0 place-items-center rounded-full text-primary hover:bg-primary-soft"
            aria-label="Найти храм"
          >
            <ArrowRight className="size-5" aria-hidden />
          </button>
        </>
      ) : (
        <Button type="submit" size="lg" className="w-full">
          Найти храм
        </Button>
      )}
    </form>
  );
}
