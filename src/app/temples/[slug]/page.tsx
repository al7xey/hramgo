import type { Metadata } from "next";
import type { ReactNode } from "react";
import {
  ChevronDown,
  ExternalLink,
  Flag,
  MapPin,
  Navigation,
  Phone
} from "lucide-react";
import { notFound } from "next/navigation";

import { LazyTempleMap } from "@/components/map/lazy-temple-map";
import { TempleSchedule } from "@/components/temples/temple-schedule";
import { BackToSearchButton } from "@/components/temples/back-to-search-button";
import { TempleGallery } from "@/components/temples/temple-gallery";
import { TransitSummary } from "@/components/temples/transit-chip";
import { Button } from "@/components/ui/button";
import { getParishServiceLabel } from "@/features/temples/parish-services";
import { getTempleBySlug, readCatalog } from "@/features/temples/repository";
import type { TempleView } from "@/features/temples/types";
import { formatDate, routeToYandexMaps } from "@/lib/utils";
import { env } from "@/lib/env";
import { NextServiceSummary } from "@/components/temples/next-service-summary";

export const dynamicParams = false;
export async function generateStaticParams() {
  return (await readCatalog()).flatMap((t) =>
    [t.slug, ...(t.mergedSlugs ?? [])].map((slug) => ({ slug }))
  );
}

export async function generateMetadata({
  params
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const temple = await getTempleBySlug(slug);

  if (!temple) {
    return { title: "Храм не найден" };
  }

  const templeTitle = temple.shortName ?? temple.name;
  const address = formatTempleAddress(temple.address);
  const nearestTransit = temple.transit
    .slice(0, 2)
    .map((item) => item.station)
    .join(", ");
  const seoDescription = [
    `${templeTitle} в Москве`,
    address ? `адрес: ${address}` : null,
    nearestTransit ? `рядом: ${nearestTransit}` : null,
    "расписание богослужений, контакты, фото, карта и официальный сайт на HramGo"
  ]
    .filter(Boolean)
    .join(". ");

  return {
    title: `${templeTitle} — адрес, расписание, метро и контакты`,
    description: seoDescription,
    keywords: [
      temple.name,
      templeTitle,
      `${templeTitle} расписание`,
      `${templeTitle} адрес`,
      `${templeTitle} официальный сайт`,
      "храмы Москвы",
      "православные храмы Москвы",
      ...temple.transit
        .slice(0, 3)
        .map((item) => `храм рядом с ${item.station}`)
    ],
    alternates: {
      canonical: `/temples/${temple.slug}/`
    },
    openGraph: {
      title: `${templeTitle} — адрес, расписание и контакты | HramGo`,
      description: seoDescription,
      url: `https://hramgo.ru/temples/${temple.slug}/`,
      type: "article",
      images: temple.photos[0]?.imageUrl
        ? [
            {
              url: temple.photos[0].imageUrl,
              alt: temple.photos[0].alt ?? temple.name
            }
          ]
        : [
            {
              url: "/opengraph-image",
              width: 1200,
              height: 630,
              alt: `${templeTitle} на HramGo`
            }
          ]
    },
    twitter: {
      card: "summary_large_image",
      title: `${templeTitle} — адрес, расписание и контакты | HramGo`,
      description: seoDescription,
      images: temple.photos[0]?.imageUrl
        ? [temple.photos[0].imageUrl]
        : ["/twitter-image"]
    }
  };
}

export default async function TemplePage({
  params
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const temple = await getTempleBySlug(slug);

  if (!temple) {
    notFound();
  }

  const structuredData = getTempleStructuredData(temple);
  const displayAddress = formatTempleAddress(temple.address);
  const mapAvailable = temple.latitude != null && temple.longitude != null;
  const routeAvailable = mapAvailable || Boolean(temple.address?.trim());
  const hasPhotos = temple.photos.length > 0;
  const description = temple.description?.trim();
  const history = temple.historySummary?.trim();
  const phoneNumbers = splitContacts(temple.phone);
  const emailAddresses = splitContacts(temple.email);
  const primaryPhone = phoneNumbers
    .map(phoneHref)
    .find((href): href is string => href != null);
  const hasContacts =
    phoneNumbers.length > 0 ||
    emailAddresses.length > 0 ||
    temple.socialLinks.length > 0;
  const details = [
    { label: "Район", value: temple.district },
    { label: "Тип объекта", value: temple.objectType },
    { label: "Благочиние", value: temple.deanery },
    { label: "Викариатство", value: temple.vicariate },
    {
      label: "Дата проверки",
      value: temple.lastVerifiedAt ? formatDate(temple.lastVerifiedAt) : null
    }
  ].filter((line) => line.value?.trim());

  return (
    <article className="mx-auto max-w-5xl">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c")
        }}
      />

      <div className="mb-4 sm:mb-5">
        <BackToSearchButton />
      </div>
      <div
        className={
          hasPhotos
            ? "grid items-start gap-6 sm:gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]"
            : "max-w-3xl"
        }
      >
        <header className="grid gap-5">
          <div className="grid gap-3">
            <h1 className="text-[clamp(1.7rem,5vw,2.7rem)] leading-[1.13] font-semibold tracking-tight text-balance [overflow-wrap:anywhere]">
              {temple.name}
            </h1>
            {displayAddress && (
              <p className="flex items-start gap-2 text-sm leading-6 text-muted-foreground sm:text-base">
                <MapPin
                  className="mt-1 size-4 shrink-0 text-primary"
                  aria-hidden
                />
                {displayAddress}
              </p>
            )}
            <TransitSummary transit={temple.transit} limit={3} />
          </div>

          {(routeAvailable || temple.websiteUrl || primaryPhone) && (
            <div
              className="flex flex-wrap gap-2"
              role="group"
              aria-label="Действия"
            >
              {routeAvailable && (
                <Button
                  asChild
                  size="sm"
                  className="grow rounded-xl shadow-none sm:grow-0"
                >
                  <a
                    href={routeToYandexMaps(
                      temple.address,
                      temple.latitude,
                      temple.longitude
                    )}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <Navigation className="size-4" aria-hidden />
                    Маршрут
                  </a>
                </Button>
              )}
              {temple.websiteUrl && (
                <Button
                  asChild
                  size="sm"
                  variant="outline"
                  className="grow rounded-xl sm:grow-0"
                >
                  <a href={temple.websiteUrl} target="_blank" rel="noreferrer">
                    <ExternalLink className="size-4" aria-hidden />
                    Сайт храма
                  </a>
                </Button>
              )}
              {primaryPhone && (
                <Button
                  asChild
                  size="sm"
                  variant="outline"
                  className="grow rounded-xl sm:grow-0"
                >
                  <a href={primaryPhone}>
                    <Phone className="size-4" aria-hidden />
                    Позвонить
                  </a>
                </Button>
              )}
            </div>
          )}

          <NextServiceSummary entries={temple.scheduleEntries ?? []} />
        </header>

        {hasPhotos && (
          <TempleGallery photos={temple.photos} name={temple.name} />
        )}
      </div>

      <div className="mt-8 space-y-8 md:mt-12 md:space-y-10">
        <section
          id="schedule"
          aria-labelledby="temple-schedule-title"
          className="scroll-mt-24 border-t border-card-border pt-5 md:pt-7"
        >
          <h2 id="temple-schedule-title" className="section-title mb-4">
            Расписание богослужений
          </h2>
          <TempleSchedule temple={temple} />
        </section>

        {hasContacts && (
          <section
            aria-labelledby="temple-contacts-title"
            className="border-t border-card-border pt-5 md:pt-7"
          >
            <h2 id="temple-contacts-title" className="section-title mb-2">
              Контакты
            </h2>
            <div className="flex flex-wrap gap-x-5 gap-y-1">
              {phoneNumbers.map((phone) => {
                const href = phoneHref(phone);
                return href ? (
                  <a key={phone} className={detailLinkClass} href={href}>
                    {phone}
                  </a>
                ) : (
                  <span
                    key={phone}
                    className="inline-flex min-h-11 items-center text-sm text-muted-foreground"
                  >
                    {phone}
                  </span>
                );
              })}
              {emailAddresses.map((email) => (
                <a
                  key={email}
                  className={detailLinkClass}
                  href={`mailto:${email}`}
                >
                  {email}
                </a>
              ))}
              {temple.socialLinks.map((link, index) => (
                <a
                  key={`${link.type}-${link.label}-${link.url}-${index}`}
                  href={link.url}
                  target="_blank"
                  rel="noreferrer"
                  className={detailLinkClass}
                >
                  {link.label}
                  <ExternalLink className="size-4 shrink-0" aria-hidden />
                </a>
              ))}
            </div>
          </section>
        )}

        {mapAvailable && (
          <section
            aria-labelledby="temple-map-title"
            className="border-t border-card-border pt-5 md:pt-7"
          >
            <h2 id="temple-map-title" className="section-title mb-4">
              Как добраться
            </h2>
            <LazyTempleMap
              temples={[temple]}
              activeSlug={temple.slug}
              showPreview={false}
            />
          </section>
        )}

        <div className="divide-y divide-card-border border-y border-card-border">
          {(description ||
            history ||
            temple.shrines ||
            temple.descriptionSourceUrl) && (
            <DetailSection title="О храме">
              {description && (
                <p className="text-sm leading-7 text-muted-foreground">
                  {description}
                </p>
              )}
              {history && history !== description && (
                <InfoBlock title="История" text={history} />
              )}
              {temple.shrines && (
                <InfoBlock
                  title="Святыни и особенности"
                  text={temple.shrines}
                />
              )}
              {temple.descriptionSourceUrl && (
                <a
                  href={temple.descriptionSourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className={detailLinkClass}
                >
                  Источник сведений о храме
                </a>
              )}
            </DetailSection>
          )}

          {(temple.clergy.length > 0 || temple.rectorName) && (
            <DetailSection title="Духовенство">
              {temple.clergy.length ? (
                <ul className="divide-y divide-card-border">
                  {temple.clergy.map((person, index) => (
                    <li
                      key={`${person.name}-${person.role}-${index}`}
                      className="py-2 first:pt-0 last:pb-0"
                    >
                      <p className="font-semibold">{person.name}</p>
                      {(person.rank || person.role) && (
                        <p className="mt-1 text-sm text-muted-foreground">
                          {[person.rank, person.role]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                      )}
                      {person.details && (
                        <p className="mt-2 text-sm leading-6 text-muted-foreground">
                          {person.details}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <InfoBlock title="Настоятель" text={temple.rectorName ?? ""} />
              )}
            </DetailSection>
          )}

          <ParishServicesOverview temple={temple} />

          {details.length > 0 && (
            <DetailSection title="Сведения о храме">
              <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
                {details.map((line) => (
                  <div key={line.label}>
                    <dt className="text-xs text-muted-foreground">
                      {line.label}
                    </dt>
                    <dd className="mt-1 text-sm font-medium">{line.value}</dd>
                  </div>
                ))}
              </dl>
            </DetailSection>
          )}
        </div>

        <a
          className="inline-flex min-h-11 items-center gap-2 rounded-md text-sm text-muted-foreground transition-colors hover:text-primary"
          href={
            "mailto:" +
            env.SUPPORT_EMAIL +
            "?subject=" +
            encodeURIComponent("Ошибка в данных: " + temple.name) +
            "&body=" +
            encodeURIComponent(
              "Храм: " +
                temple.name +
                "\nСтраница: https://hramgo.ru/temples/" +
                temple.slug +
                "/\n\nЧто нужно исправить:\n"
            )
          }
        >
          <Flag className="size-4 shrink-0" aria-hidden />
          Сообщить об ошибке в карточке
        </a>
      </div>
    </article>
  );
}

const detailLinkClass =
  "inline-flex min-h-11 w-fit max-w-full items-center gap-2 rounded-md text-sm font-medium text-primary underline decoration-primary/35 underline-offset-4 [overflow-wrap:anywhere] hover:decoration-primary";

function DetailSection({
  title,
  children
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <details className="details-panel group/detail">
      <summary className="flex min-h-12 cursor-pointer items-center justify-between gap-3 rounded-sm py-2">
        <h2 className="text-base font-semibold md:text-lg">{title}</h2>
        <ChevronDown
          className="size-5 shrink-0 text-muted-foreground transition-transform duration-200 motion-reduce:transition-none group-open/detail:rotate-180"
          aria-hidden
        />
      </summary>
      <div className="grid max-w-3xl gap-3 pb-5 pt-1">{children}</div>
    </details>
  );
}

function InfoBlock({ title, text }: { title: string; text: string }) {
  return (
    <div>
      <h3 className="font-semibold">{title}</h3>
      <p className="mt-1 text-sm leading-7 text-muted-foreground">{text}</p>
    </div>
  );
}

function splitContacts(value?: string | null) {
  return [
    ...new Set(
      (value ?? "")
        .split(/[,;]/)
        .map((part) => part.trim())
        .filter(Boolean)
    )
  ];
}

function phoneHref(phone: string) {
  const number = phone.replace(/[^+\d]/g, "");
  return /\d/.test(number) ? `tel:${number}` : null;
}

function ParishServicesOverview({ temple }: { temple: TempleView }) {
  const services = temple.parishServices.map((service) => ({
    ...service,
    description:
      service.kind === "sundaySchool"
        ? temple.sundaySchoolDescription || service.description
        : service.description,
    sourceUrl:
      service.kind === "sundaySchool"
        ? temple.sundaySchoolSourceUrl || service.sourceUrl
        : service.sourceUrl
  }));
  if (
    !services.some((service) => service.kind === "sundaySchool") &&
    (temple.sundaySchoolDescription || temple.sundaySchoolSourceUrl)
  ) {
    services.unshift({
      id: "sunday-school",
      kind: "sundaySchool",
      title: getParishServiceLabel("sundaySchool"),
      description: temple.sundaySchoolDescription ?? "",
      sourceUrl: temple.sundaySchoolSourceUrl
    });
  }
  if (!services.length) return null;

  return (
    <DetailSection title="При храме">
      <ul className="divide-y divide-card-border">
        {services.map((service) => (
          <li key={service.id} className="py-3 first:pt-0 last:pb-0">
            <h3 className="text-sm font-semibold">
              {service.title || getParishServiceLabel(service.kind)}
            </h3>
            {service.description && (
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                {service.description}
              </p>
            )}
            {service.sourceUrl && (
              <a
                href={service.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className={detailLinkClass}
              >
                Источник
              </a>
            )}
          </li>
        ))}
      </ul>
    </DetailSection>
  );
}

function formatTempleAddress(address?: string | null) {
  const normalized = (address ?? "")
    .replace(/^\s*\d{6},?\s*/u, "")
    .replace(/^(г\.?\s*)?Москва,?\s*/iu, "")
    .replace(/^(город\s*)?Москва,?\s*/iu, "")
    .replace(/\s+/g, " ")
    .trim();

  if (/^(Московский\s+)?Кремль\.?$/iu.test(normalized)) {
    return "";
  }

  return normalized;
}

function getTempleDescription(temple: TempleView) {
  return temple.description?.trim() || temple.historySummary?.trim() || null;
}

function getTempleStructuredData(temple: TempleView) {
  const address = formatTempleAddress(temple.address);
  const description = getTempleDescription(temple);

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Church",
        "@id": `https://hramgo.ru/temples/${temple.slug}/#church`,
        name: temple.name,
        alternateName: temple.shortName ?? undefined,
        description: description ?? undefined,
        url: `https://hramgo.ru/temples/${temple.slug}/`,
        image: temple.photos.map((photo) => photo.imageUrl).slice(0, 8),
        telephone: temple.phone ?? undefined,
        email: temple.email ?? undefined,
        address: address
          ? {
              "@type": "PostalAddress",
              streetAddress: address,
              addressLocality: "Москва",
              addressCountry: "RU"
            }
          : undefined,
        geo:
          temple.latitude && temple.longitude
            ? {
                "@type": "GeoCoordinates",
                latitude: temple.latitude,
                longitude: temple.longitude
              }
            : undefined,
        sameAs: temple.socialLinks.map((link) => link.url)
      },
      {
        "@type": "BreadcrumbList",
        "@id": `https://hramgo.ru/temples/${temple.slug}/#breadcrumb`,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Главная",
            item: "https://hramgo.ru"
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Храмы Москвы",
            item: "https://hramgo.ru/temples/"
          },
          {
            "@type": "ListItem",
            position: 3,
            name: temple.shortName ?? temple.name,
            item: `https://hramgo.ru/temples/${temple.slug}/`
          }
        ]
      }
    ]
  };
}
