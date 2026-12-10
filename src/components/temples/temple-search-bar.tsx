"use client";
import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";

export function TempleSearchBar({
  defaultValue,
  action = "/temples/",
  autoFocus = false,
  parameters = ""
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
    if (value.trim()) next.set("query", value.trim());
    else next.delete("query");
    next.delete("temple");
    router.push(action + (next.size ? "?" + next : ""));
  }

  function submit(e: FormEvent<HTMLFormElement>) {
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
      className="temple-search"
    >
      {[...new URLSearchParams(parameters)]
        .filter(([name]) => name !== "query" && name !== "temple")
        .map(([name, value], i) => (
          <input key={`${name}-${i}`} type="hidden" name={name} value={value} />
        ))}
      <div className="temple-search-field">
        <label className="flex min-w-0 flex-1 items-center gap-2">
          <span className="sr-only">Название храма, адрес или метро</span>
          <Search
            className="size-[18px] shrink-0 text-muted-foreground"
            aria-hidden
          />
          <input
            ref={inputRef}
            name="query"
            type="search"
            enterKeyHint="search"
            maxLength={120}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus={autoFocus}
            autoComplete="off"
            placeholder="Храм, адрес или метро"
          />
        </label>
        {query && (
          <button
            type="button"
            className="temple-search-clear"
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
      </div>
      <button type="submit" className="temple-search-submit">
        Найти
      </button>
    </form>
  );
}
