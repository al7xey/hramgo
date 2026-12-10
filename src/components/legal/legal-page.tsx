import type { ReactNode } from "react";

export function LegalPage({
  title,
  description,
  label = "О проекте",
  children
}: {
  title: string;
  description?: string;
  label?: string;
  children: ReactNode;
}) {
  return (
    <article className="mx-auto w-full max-w-[46rem] py-3 md:py-7">
      <header className="border-b border-card-border pb-5 md:pb-7">
        <p className="section-kicker">{label}</p>
        <h1 className="page-title">{title}</h1>
        {description && (
          <p className="mt-3 max-w-[62ch] leading-7 text-muted-foreground">
            {description}
          </p>
        )}
      </header>
      <div className="prose prose-slate mt-6 max-w-none break-words dark:prose-invert prose-headings:font-semibold prose-h2:mb-2 prose-h2:mt-7 prose-h2:text-xl prose-p:leading-7 prose-li:leading-7 prose-a:text-primary prose-a:underline-offset-4 [&>:first-child]:mt-0">
        {children}
      </div>
    </article>
  );
}
