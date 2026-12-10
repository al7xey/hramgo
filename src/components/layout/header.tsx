import Link from "next/link";
import { Map, MapPin, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ContextLink } from "./context-link";

const navItems = [
  { href: "/temples", label: "Поиск", icon: Search },
  { href: "/map", label: "Карта", icon: Map }
];

export function Header() {
  return (
    <header className="relative z-20 border-b border-card-border bg-card pt-[env(safe-area-inset-top,0px)] md:sticky md:top-0 md:z-[1000]">
      <div className="site-container flex h-14 md:h-16 items-center justify-between">
        <Link
          href="/"
          className="flex items-center gap-2 rounded-lg font-bold"
          aria-label="HramGo"
        >
          <span className="flex size-9 items-center justify-center rounded-xl bg-primary-soft text-primary">
            <MapPin className="size-5" aria-hidden />
          </span>
          <span className="text-lg">HramGo</span>
        </Link>
        <nav
          className="hidden items-center gap-1 md:flex"
          aria-label="Основная навигация"
        >
          {navItems.map((item) => (
            <Button asChild key={item.href} variant="ghost" size="sm">
              <ContextLink
                href={item.href}
                prefetch={false}
                className="aria-[current=page]:bg-primary-soft"
              >
                <item.icon className="size-4" aria-hidden />
                {item.label}
              </ContextLink>
            </Button>
          ))}
        </nav>
      </div>
    </header>
  );
}
