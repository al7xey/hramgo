"use client";

import { ContextLink } from "./context-link";
import { usePathname } from "next/navigation";
import { Home, Map, Search } from "lucide-react";
import {
  useCallback,
  useLayoutEffect,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent
} from "react";

import styles from "./bottom-nav.module.css";

const items = [
  { href: "/", label: "Главная", icon: Home },
  { href: "/temples", label: "Поиск", icon: Search },
  { href: "/map", label: "Карта", icon: Map }
] as const;

const DRAG_PX = 6;
const MOVE_MS = 440;

function cellsOf(host: HTMLElement) {
  return Array.from(host.querySelectorAll<HTMLAnchorElement>("a"), (link) => ({
    link,
    left: link.offsetLeft,
    width: link.offsetWidth
  }));
}

type Gesture = {
  id: number;
  x: number;
  y: number;
  grabOffset: number;
  moved: boolean;
  cells: ReturnType<typeof cellsOf>;
};

// Rubber Dock, adapted from TopRepet1's TabBar and rubberPillFrames.
function rubberPillFrames(from: number, to: number): Keyframe[] {
  const edge = to > from ? "left center" : "right center";
  const stretch = Math.min(0.12, Math.abs(to - from) / 800);
  return [
    { scale: "1 1", offset: 0 },
    { scale: `${1 + stretch} .95`, offset: 0.32 },
    { scale: ".995 1.005", offset: 0.78 },
    { scale: "1 1", offset: 1 }
  ].map((frame) => ({
    ...frame,
    transformOrigin: edge,
    transform: `translateX(${from + (to - from) * frame.offset}px)`
  }));
}

function positionAt(
  host: HTMLElement,
  clientX: number,
  cells: Gesture["cells"]
) {
  const first = cells[0];
  const second = cells[1];
  if (!first || !second) return 0;
  const bounds = host.getBoundingClientRect();
  const scale = bounds.width / host.offsetWidth || 1;
  const x = (clientX - bounds.left) / scale;
  return Math.max(
    0,
    Math.min(
      (x - first.left - first.width / 2) / (second.left - first.left),
      cells.length - 1
    )
  );
}

export function BottomNav() {
  const pathname = (usePathname() ?? "/").replace(/\/$/, "") || "/";
  const active = items.findIndex(
    ({ href }) =>
      pathname === href || (href !== "/" && pathname.startsWith(`${href}/`))
  );
  const bar = useRef<HTMLElement>(null);
  const pill = useRef<HTMLSpanElement>(null);
  const gesture = useRef<Gesture | null>(null);
  const motion = useRef<{
    animation: Animation;
    dest: number;
    width: number;
  } | null>(null);
  const placed = useRef(false);
  const suppressClick = useRef(false);
  const [preview, setPreview] = useState<number | null>(null);

  const glide = useCallback((dest: number, width: number) => {
    const el = pill.current;
    const host = bar.current;
    if (!el || !host || width <= 0) return;
    if (motion.current?.dest === dest && motion.current.width === width) return;
    const bounds = host.getBoundingClientRect();
    const scale = bounds.width / host.offsetWidth || 1;
    const live =
      placed.current && Math.abs(parseFloat(el.style.width) - width) < 1
        ? (el.getBoundingClientRect().left - bounds.left) / scale
        : dest;
    motion.current?.animation.cancel();
    motion.current = null;
    placed.current = true;
    el.style.width = `${width}px`;
    el.style.transform = `translateX(${dest}px)`;
    const distance = Math.abs(dest - live);
    if (
      distance < 1 ||
      typeof el.animate !== "function" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;

    const duration = Math.round(Math.min(MOVE_MS, 300 + distance * 0.6));
    const animation = el.animate(rubberPillFrames(live, dest), {
      duration,
      easing: "cubic-bezier(.22,.65,.25,1)",
      fill: "both"
    });
    animation.pause();
    animation.currentTime = 0;
    motion.current = { animation, dest, width };
    let elapsed = 0;
    let previous: number | undefined;
    const frame = (now: number) => {
      if (!el.isConnected || motion.current?.animation !== animation) return;
      elapsed += Math.min(now - (previous ?? now), 36);
      previous = now;
      if (elapsed >= duration) {
        animation.cancel();
        motion.current = null;
      } else {
        animation.currentTime = elapsed;
        requestAnimationFrame(frame);
      }
    };
    requestAnimationFrame(frame);
  }, []);

  useLayoutEffect(() => {
    const host = bar.current;
    if (!host) return;
    const align = () => {
      if (gesture.current) return;
      const cell = cellsOf(host)[active];
      if (cell) glide(cell.left, cell.width);
      else {
        motion.current?.animation.cancel();
        motion.current = null;
        placed.current = false;
      }
    };
    align();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(align);
    observer.observe(host);
    return () => observer.disconnect();
  }, [active, glide]);

  useLayoutEffect(
    () => () => {
      motion.current?.animation.cancel();
      motion.current = null;
    },
    []
  );

  function start(event: PointerEvent<HTMLElement>) {
    if (
      !event.isPrimary ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    const host = event.currentTarget;
    const cells = cellsOf(host);
    const cell = cells[Math.round(positionAt(host, event.clientX, cells))];
    if (!cell) return;
    const bounds = host.getBoundingClientRect();
    const scale = bounds.width / host.offsetWidth || 1;
    gesture.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      grabOffset:
        event.clientX - bounds.left - (cell.left + cell.width / 2) * scale,
      moved: false,
      cells
    };
  }

  function move(event: PointerEvent<HTMLElement>) {
    const g = gesture.current;
    const el = pill.current;
    const host = event.currentTarget;
    if (!g || g.id !== event.pointerId || !el) return;
    if (!g.moved) {
      const dx = Math.abs(event.clientX - g.x);
      const dy = Math.abs(event.clientY - g.y);
      if (dy > DRAG_PX && dy >= dx) {
        gesture.current = null;
        return;
      }
      if (dx <= DRAG_PX) return;
      g.moved = true;
      try {
        host.setPointerCapture(event.pointerId);
      } catch {
        /* The pointer has already ended. */
      }
    }
    const pos = positionAt(host, event.clientX - g.grabOffset, g.cells);
    const left = g.cells[0].left + pos * (g.cells[1].left - g.cells[0].left);
    motion.current?.animation.cancel();
    motion.current = null;
    el.style.width = `${g.cells[0].width}px`;
    el.style.transform = `translateX(${left}px)`;
    placed.current = true;
    setPreview(Math.round(pos));
  }

  function finish(event: PointerEvent<HTMLElement>, cancelled = false) {
    const g = gesture.current;
    if (!g || g.id !== event.pointerId) return;
    gesture.current = null;
    if (!g.moved) return;
    setPreview(null);
    const host = event.currentTarget;
    const bounds = host.getBoundingClientRect();
    const inside =
      event.clientX >= bounds.left &&
      event.clientX <= bounds.right &&
      event.clientY >= bounds.top - 20 &&
      event.clientY <= bounds.bottom + 20;
    const index =
      !cancelled && inside
        ? Math.round(positionAt(host, event.clientX - g.grabOffset, g.cells))
        : active;
    const cell = g.cells[index];
    if (cell) glide(cell.left, cell.width);
    suppressClick.current = !cancelled;
    window.setTimeout(() => {
      suppressClick.current = false;
    }, 0);
    // Reuse ContextLink so gestures and ordinary taps preserve the same search filters.
    if (!cancelled && inside && cell && pathname !== items[index]?.href)
      cell.link.click();
  }

  const [keyboard, setKeyboard] = useState(false);
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;
    let frame = 0;
    function update() {
      const field = document.activeElement;
      const isField =
        field instanceof HTMLElement &&
        field.matches(
          "input:not([type=checkbox]):not([type=radio]), textarea, [contenteditable=true]"
        );
      setKeyboard(
        Boolean(
          isField &&
          viewport &&
          viewport.scale === 1 &&
          window.innerHeight - viewport.height > 100
        )
      );
    }
    function schedule() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    }
    viewport.addEventListener("resize", schedule);
    document.addEventListener("focusin", schedule);
    document.addEventListener("focusout", schedule);
    return () => {
      cancelAnimationFrame(frame);
      viewport.removeEventListener("resize", schedule);
      document.removeEventListener("focusin", schedule);
      document.removeEventListener("focusout", schedule);
    };
  }, []);
  const shown = preview ?? active;
  return (
    <nav
      ref={bar}
      aria-label="Основная навигация"
      className={styles.dock}
      data-keyboard={keyboard ? "" : undefined}
      data-dragging={preview !== null ? "" : undefined}
      style={
        {
          "--dock-index": Math.max(active, 0),
          "--dock-count": items.length
        } as CSSProperties
      }
      onPointerDown={start}
      onPointerMove={move}
      onPointerUp={(event) => finish(event)}
      onPointerLeave={(event) => {
        if (!gesture.current?.moved) finish(event, true);
      }}
      onPointerCancel={(event) => finish(event, true)}
      onLostPointerCapture={(event) => {
        // Touch starts with implicit capture on the icon. Moving capture to
        // the dock releases the icon, but must not end the dock gesture.
        if (event.target === event.currentTarget) finish(event, true);
      }}
      onClickCapture={(event) => {
        if (suppressClick.current && event.detail > 0) event.preventDefault();
      }}
      onContextMenu={(event) => event.preventDefault()}
    >
      <span
        className={styles.pill}
        ref={pill}
        hidden={shown < 0}
        aria-hidden="true"
      />
      {items.map(({ href, label, icon: Icon }, index) => (
        <ContextLink
          key={href}
          href={href}
          prefetch
          draggable={false}
          className={styles.tab}
          data-selected={index === shown ? "" : undefined}
          aria-current={index === active ? "page" : undefined}
          aria-label={label}
        >
          <Icon aria-hidden="true" />
          <span>{label}</span>
        </ContextLink>
      ))}
    </nav>
  );
}
