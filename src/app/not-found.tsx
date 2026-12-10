import Link from "next/link";
import { TempleSearchBar } from "@/components/temples/temple-search-bar";

export default function NotFound() {
  return (
    <section
      className="mx-auto grid min-h-[45svh] max-w-lg content-center gap-4 py-8"
      aria-labelledby="not-found-title"
    >
      <div>
        <p className="section-kicker">Ошибка 404</p>
        <h1 id="not-found-title" className="page-title">
          Страница не найдена
        </h1>
      </div>
      <p className="leading-7 text-muted-foreground">
        Ссылка могла измениться. Попробуйте найти храм по названию, адресу или
        станции метро.
      </p>
      <TempleSearchBar />
      <Link
        href="/temples/"
        className="inline-flex min-h-11 w-fit items-center text-sm font-medium text-primary underline underline-offset-4"
      >
        Все храмы Москвы
      </Link>
    </section>
  );
}
