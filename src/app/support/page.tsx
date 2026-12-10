import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Button } from "@/components/ui/button";
import { SupportPaymentForm } from "@/components/support/support-payment-form";
import { PaymentStatus } from "@/components/support/payment-status";
import { hostedSupportUrl } from "@/lib/support/config";

export const metadata: Metadata = {
  title: "Поддержать HramGo",
  description:
    "Добровольная поддержка бесплатного информационного сервиса HramGo.",
  alternates: { canonical: "/support/" }
};
export default function SupportPage() {
  const paymentUrl = hostedSupportUrl();
  return (
    <article className="mx-auto grid w-full max-w-[46rem] gap-5 py-3 md:gap-8 md:py-7">
      <header className="border-b border-card-border pb-5">
        <p className="section-kicker">О проекте</p>
        <h1 className="page-title">Поддержать HramGo</h1>
        <p className="mt-3 max-w-[62ch] leading-7 text-muted-foreground">
          HramGo бесплатный для всех. Если каталог вам полезен, можно
          добровольно поддержать проект. Сумму выбираете вы. Поддержка не
          является оплатой товара, платного доступа или индивидуальной услуги и
          не дает дополнительных преимуществ.
        </p>
      </header>
      <Suspense fallback={null}>
        <PaymentStatus hosted={Boolean(paymentUrl)} />
      </Suspense>
      <section aria-labelledby="support-checkout" className="grid gap-3">
        <h2 id="support-checkout" className="text-xl font-semibold">
          Как поддержать
        </h2>
        {paymentUrl ? (
          <>
            <p className="text-sm leading-6 text-muted-foreground">
              Сумму и способ оплаты вы выберете на странице ЮKassa. HramGo не
              запрашивает платежные данные.
            </p>
            <Button asChild size="sm" className="w-fit">
              <a href={paymentUrl} rel="noreferrer">
                Поддержать через ЮKassa
              </a>
            </Button>
          </>
        ) : (
          <SupportPaymentForm />
        )}
      </section>
      <nav
        aria-label="Условия поддержки"
        className="flex flex-wrap gap-x-5 border-t border-card-border pt-3 text-sm text-primary"
      >
        {[
          ["/legal/support-terms/", "Условия поддержки"],
          ["/legal/privacy/", "Политика обработки данных"],
          ["/legal/payment-and-refund/", "Оплата и возврат"],
          ["/legal/contacts/", "Контакты и реквизиты"]
        ].map(([href, label]) => (
          <Link
            key={href}
            href={href}
            className="inline-flex min-h-11 items-center underline underline-offset-4"
          >
            {label}
          </Link>
        ))}
      </nav>
    </article>
  );
}
