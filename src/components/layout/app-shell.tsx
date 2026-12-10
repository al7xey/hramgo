import { BottomNav } from "@/components/layout/bottom-nav";
import { Header } from "@/components/layout/header";
import { LegalFooter } from "@/components/layout/legal-footer";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen pb-[calc(82px+env(safe-area-inset-bottom,0px))] md:pb-0">
      <a href="#main-content" className="skip-link">
        К содержимому
      </a>
      <Header />
      <main
        id="main-content"
        className="site-container min-h-[calc(100svh-12rem)] pb-7 pt-5 md:pb-10 md:pt-9"
      >
        {children}
      </main>
      <LegalFooter />
      <BottomNav />
    </div>
  );
}
