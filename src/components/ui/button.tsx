import { Slot } from "@radix-ui/react-slot";
import { type VariantProps, cva } from "class-variance-authority";
import type * as React from "react";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex min-h-12 min-w-0 items-center justify-center gap-2 rounded-[13px] px-4 text-center text-sm font-semibold leading-tight transition-colors duration-150 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary:
          "bg-action text-white [&_svg]:text-white [@media(hover:hover)_and_(pointer:fine)]:hover:bg-action/90",
        secondary:
          "border border-primary/15 bg-primary-soft text-foreground [@media(hover:hover)_and_(pointer:fine)]:hover:border-primary/35 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-primary-soft/80",
        ghost:
          "text-foreground [@media(hover:hover)_and_(pointer:fine)]:hover:bg-muted [@media(hover:hover)_and_(pointer:fine)]:hover:text-primary",
        outline:
          "border border-primary/25 bg-card text-primary [@media(hover:hover)_and_(pointer:fine)]:hover:border-primary/50 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-primary-soft",
        danger:
          "bg-danger text-white [@media(hover:hover)_and_(pointer:fine)]:hover:bg-danger/90"
      },
      size: {
        sm: "min-h-11 px-3 text-sm",
        md: "min-h-12 px-4",
        lg: "min-h-12 px-5 text-base",
        icon: "size-11 min-h-11 rounded-[13px] p-0"
      }
    },
    defaultVariants: {
      variant: "primary",
      size: "md"
    }
  }
);

export interface ButtonProps
  extends
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot : "button";

  return (
    <Comp
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}
