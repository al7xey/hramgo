"use client";

import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";

export function BackToSearchButton() {
  const router = useRouter();

  return (
    <Button
      type="button"
      variant="outline"
      size="icon"
      aria-label="Вернуться к поиску"
      title="Вернуться к поиску"
      className="rounded-full transition-[background-color,border-color,scale] duration-200 motion-safe:active:scale-95 dark:border-white/15 dark:bg-[#102233] dark:hover:bg-[#173045]"
      onClick={() => {
        const back = new URLSearchParams(window.location.search).get(
          "returnTo"
        );
        if (back && /^\/(temples|map)\/?(?:\?|$)/.test(back)) {
          router.push(back, { scroll: false });
          return;
        }

        router.push("/temples/");
      }}
    >
      <ArrowLeft className="size-5" aria-hidden />
    </Button>
  );
}
