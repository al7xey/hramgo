import Link from "next/link";
import { YandexMetrika } from "@/components/analytics/yandex-metrika";
import { env } from "@/lib/env";
const links = [
  { href: "/legal/contacts/", label: "Контакты" },
  { href: "/sources/", label: "Источники" },
  { href: "/support/", label: "Поддержать проект" }
];
export function LegalFooter() {
  return (
    <footer className="site-container pb-6 pt-2 text-sm text-muted-foreground md:pb-8">
      <div className="grid gap-3 border-t border-card-border pt-5 md:grid-cols-[1fr_auto]">
        <p className="self-center text-xs">
          © {new Date().getFullYear()} HramGo
        </p>
        <nav className="flex flex-wrap gap-x-4" aria-label="О проекте">
          {[
            ...links,
            { href: "/legal/privacy/", label: "Политика данных" },
            { href: "/legal/terms/", label: "Условия" }
          ].map(({ href, label }) => (
            <Link
              href={href}
              key={href}
              className="inline-flex min-h-11 items-center underline-offset-4 [@media(hover:hover)_and_(pointer:fine)]:hover:underline"
            >
              {label}
            </Link>
          ))}
          <a
            className="inline-flex min-h-11 items-center underline-offset-4 [@media(hover:hover)_and_(pointer:fine)]:hover:underline"
            href={
              "mailto:" +
              env.SUPPORT_EMAIL +
              "?subject=" +
              encodeURIComponent("Исправление сведений HramGo")
            }
          >
            Сообщить об ошибке
          </a>
        </nav>
      </div>
      <YandexMetrika />
    </footer>
  );
}
