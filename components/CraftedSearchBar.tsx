"use client";

import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
} from "framer-motion";
import { Search } from "lucide-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";

/**
 * The one curve everything in here is tuned on. Mixing easings across layers is
 * what makes a composite like this read as several unrelated animations.
 */
const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

const DEFAULT_PHRASES = [
  "Search commands…",
  "Find project files…",
  "Ask AI agent…",
  "Jump to a document…",
];

type Ripple = { id: number; x: number; y: number };

export interface CraftedSearchBarProps {
  /** Cycled through while the field is empty. */
  phrases?: string[];
  /** Label on the tactile shortcut pill. */
  shortcutLabel?: string;
  /** Label beside the status dot, shown on focus. */
  statusLabel?: string;
  /** Milliseconds each placeholder holds before cross-fading. */
  cycleMs?: number;
  onValueChange?: (value: string) => void;
}

/**
 * The $10,000 tier.
 *
 * Requires the `craft-*` keyframes and `--accent` / `--ease-craft` custom
 * properties from `app/globals.css`. Component + that stylesheet section is
 * the whole dependency surface.
 */
export function CraftedSearchBar({
  phrases = DEFAULT_PHRASES,
  shortcutLabel = "⌘K",
  statusLabel = "READY",
  cycleMs = 2600,
  onValueChange,
}: CraftedSearchBarProps) {
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [value, setValue] = useState("");
  const [phrase, setPhrase] = useState(0);
  const [pressed, setPressed] = useState(false);
  const [ripples, setRipples] = useState<Ripple[]>([]);

  const inputRef = useRef<HTMLInputElement>(null);
  const surfaceRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLDivElement>(null);
  const rippleId = useRef(0);

  const active = hovered || focused;

  /* --- cursor spotlight: raw pointer -> spring -> css gradient ---
     These stay as MotionValues on purpose. Routing pointer coordinates
     through useState re-renders the whole component on every mousemove and
     the light visibly trails the cursor. */
  const mx = useMotionValue(-300);
  const my = useMotionValue(26);
  const sx = useSpring(mx, { stiffness: 520, damping: 46, mass: 0.35 });
  const sy = useSpring(my, { stiffness: 520, damping: 46, mass: 0.35 });
  const spotlight = useMotionTemplate`radial-gradient(190px circle at ${sx}px ${sy}px, rgba(255,255,255,0.10), rgba(167,139,250,0.055) 42%, transparent 70%)`;

  /* --- cycling placeholder --- */
  useEffect(() => {
    if (value) return;
    const id = window.setInterval(
      () => setPhrase((p) => (p + 1) % phrases.length),
      cycleMs,
    );
    return () => window.clearInterval(id);
  }, [value, phrases.length, cycleMs]);

  /* --- press ripple --- */
  const addRipple = useCallback((x: number, y: number) => {
    const id = rippleId.current++;
    setRipples((r) => [...r, { id, x, y }]);
    window.setTimeout(
      () => setRipples((r) => r.filter((v) => v.id !== id)),
      800,
    );
  }, []);

  const localPoint = (clientX: number, clientY: number) => {
    const rect = surfaceRef.current?.getBoundingClientRect();
    if (!rect) return null;
    return { x: clientX - rect.left, y: clientY - rect.top };
  };

  const handleEnter = (e: ReactPointerEvent<HTMLDivElement>) => {
    setHovered(true);
    const p = localPoint(e.clientX, e.clientY);
    if (!p) return;
    // Snap the spring to the entry point so the light doesn't fly in.
    mx.set(p.x);
    my.set(p.y);
    sx.jump(p.x);
    sy.jump(p.y);
  };

  const handleMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const p = localPoint(e.clientX, e.clientY);
    if (!p) return;
    mx.set(p.x);
    my.set(p.y);
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    const p = localPoint(e.clientX, e.clientY);
    if (p) addRipple(p.x, p.y);
  };

  const handleChange = (next: string) => {
    setValue(next);
    onValueChange?.(next);
  };

  /* --- ⌘K --- */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        inputRef.current?.focus();
        setPressed(true);
        window.setTimeout(() => setPressed(false), 170);
        const s = surfaceRef.current?.getBoundingClientRect();
        const b = badgeRef.current?.getBoundingClientRect();
        if (s && b) {
          addRipple(b.left + b.width / 2 - s.left, b.top + b.height / 2 - s.top);
        }
      }
      if (e.key === "Escape") inputRef.current?.blur();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [addRipple]);

  return (
    <motion.div
      className="relative transform-gpu"
      style={{ willChange: "transform" }}
      animate={{
        scale: focused ? 1.012 : hovered ? 1.004 : 1,
        y: focused ? -2 : 0,
      }}
      transition={{ type: "spring", stiffness: 330, damping: 26, mass: 0.7 }}
      onPointerEnter={handleEnter}
      onPointerLeave={() => setHovered(false)}
      onPointerMove={handleMove}
    >
      {/* layer 1 — wide ambient bloom.
          Outer node owns the hover/focus transition, inner node owns the
          idle drift, so the keyframes never clobber the inline state. */}
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-9 -z-20 transform-gpu blur-2xl transition-[opacity,transform] duration-700 [transition-timing-function:var(--ease-craft)]"
        style={{
          opacity: active ? 1 : 0,
          transform: active
            ? "translateZ(0) scale(1)"
            : "translateZ(0) scale(0.84)",
        }}
      >
        <div
          className="craft-drift h-full w-full transform-gpu rounded-[40px]"
          style={{
            background:
              "radial-gradient(55% 62% at 50% 50%, rgb(var(--accent-soft) / 0.45), transparent 72%)",
          }}
        />
      </div>

      {/* layer 2 — under-glow, as if the surface is lit from below */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-12 -bottom-2 -z-20 h-7 transform-gpu blur-xl transition-opacity duration-700 [transition-timing-function:var(--ease-craft)]"
        style={{
          opacity: active ? 0.85 : 0,
          background:
            "radial-gradient(50% 100% at 50% 0%, rgb(var(--accent) / 0.5), transparent 72%)",
        }}
      />

      {/* layer 3 — tight edge aura */}
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-[3px] -z-10 transform-gpu rounded-[18px] transition-[opacity,transform] duration-700 [transition-timing-function:var(--ease-craft)]"
        style={{
          opacity: active ? 1 : 0,
          transform: active
            ? "translateZ(0) scale(1)"
            : "translateZ(0) scale(0.982)",
          background:
            "linear-gradient(180deg, rgb(var(--accent) / 0.72), rgb(var(--accent-soft) / 0.38) 55%, rgba(94,234,212,0.24))",
          filter: "blur(11px)",
        }}
      />

      {/* layer 4 — gradient border hairline */}
      <div
        className="relative rounded-[15px] p-px transition-[background] duration-700 [transition-timing-function:var(--ease-craft)]"
        style={{
          background: active
            ? "linear-gradient(180deg, rgb(var(--accent) / 0.8), rgba(255,255,255,0.12) 58%, rgba(255,255,255,0.06))"
            : "linear-gradient(180deg, rgba(255,255,255,0.17), rgba(255,255,255,0.05) 55%, rgba(255,255,255,0.03))",
        }}
      >
        {/* layer 5 — the glass surface itself.
            50px + the 1px gradient hairline on each side = 52px, matching
            the untouched Tailwind input exactly. */}
        <div
          ref={surfaceRef}
          onPointerDown={handlePointerDown}
          onClick={() => inputRef.current?.focus()}
          className="relative flex h-[50px] cursor-text items-center gap-3 overflow-hidden rounded-[14px] px-3.5"
          style={{
            background:
              "linear-gradient(180deg, #17171b 0%, #0e0e12 62%, #0a0a0d 100%)",
            boxShadow:
              "inset 0 1px 0 rgba(255,255,255,0.12), inset 0 -1px 0 rgba(0,0,0,0.65), 0 1px 2px rgba(0,0,0,0.7), 0 18px 40px -14px rgba(0,0,0,0.95)",
          }}
        >
          {/* cursor spotlight */}
          <motion.div
            aria-hidden
            className="pointer-events-none absolute inset-0 transform-gpu"
            style={{ background: spotlight }}
            animate={{ opacity: focused ? 0.4 : hovered ? 1 : 0 }}
            transition={{ duration: 0.45, ease: EASE }}
          />

          {/* press ripples */}
          <AnimatePresence>
            {ripples.map((r) => (
              <motion.span
                key={r.id}
                aria-hidden
                className="pointer-events-none absolute rounded-full transform-gpu"
                style={{
                  left: r.x - 130,
                  top: r.y - 130,
                  width: 260,
                  height: 260,
                  background:
                    "radial-gradient(circle, rgba(255,255,255,0.18), rgb(var(--accent) / 0.12) 45%, transparent 68%)",
                }}
                initial={{ scale: 0.12, opacity: 0.9 }}
                animate={{ scale: 1, opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.75, ease: EASE }}
              />
            ))}
          </AnimatePresence>

          {/* top specular highlight */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-5 top-0 h-px transition-opacity duration-700 [transition-timing-function:var(--ease-craft)]"
            style={{
              opacity: active ? 1 : 0.4,
              background:
                "linear-gradient(90deg, transparent, rgba(255,255,255,0.6), transparent)",
            }}
          />

          {/* icon + focus pulse */}
          <div className="relative z-10 flex h-5 w-5 shrink-0 items-center justify-center">
            {focused && (
              <span
                aria-hidden
                className="craft-pulse absolute h-5 w-5 transform-gpu rounded-full"
                style={{
                  background:
                    "radial-gradient(circle, rgb(var(--accent) / 0.6), transparent 70%)",
                }}
              />
            )}
            <Search
              className="relative h-[17px] w-[17px] transition-colors duration-500 [transition-timing-function:var(--ease-craft)]"
              strokeWidth={2}
              style={{
                color: focused
                  ? "rgb(var(--accent))"
                  : active
                    ? "#a1a1aa"
                    : "#71717a",
              }}
            />
          </div>

          {/* input + cycling placeholder */}
          <div className="relative z-10 min-w-0 flex-1">
            <input
              ref={inputRef}
              value={value}
              onChange={(e) => handleChange(e.target.value)}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              spellCheck={false}
              aria-label="Search commands"
              className="w-full bg-transparent text-[15px] text-zinc-50 outline-none"
              style={{ caretColor: "rgb(var(--accent))" }}
            />
            {value === "" && (
              <div className="pointer-events-none absolute inset-0 flex items-center overflow-hidden">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={phrase}
                    className="block transform-gpu whitespace-nowrap text-[15px] text-zinc-500"
                    initial={{ opacity: 0, y: 10, filter: "blur(5px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={{ opacity: 0, y: -10, filter: "blur(5px)" }}
                    transition={{ duration: 0.45, ease: EASE }}
                  >
                    {phrases[phrase]}
                  </motion.span>
                </AnimatePresence>
              </div>
            )}
          </div>

          {/* live indicator + tactile shortcut pill */}
          <div className="relative z-10 flex shrink-0 items-center gap-2.5">
            <AnimatePresence initial={false}>
              {focused && (
                <motion.div
                  key="live"
                  className="flex transform-gpu items-center gap-1.5 overflow-hidden"
                  initial={{ opacity: 0, width: 0, x: 8 }}
                  animate={{ opacity: 1, width: "auto", x: 0 }}
                  exit={{ opacity: 0, width: 0, x: 8 }}
                  transition={{ duration: 0.42, ease: EASE }}
                >
                  <span className="relative flex h-1.5 w-1.5 shrink-0">
                    <span
                      className="absolute inline-flex h-full w-full animate-ping rounded-full"
                      style={{
                        background: "rgb(var(--live))",
                        opacity: 0.75,
                      }}
                    />
                    <span
                      className="relative inline-flex h-1.5 w-1.5 rounded-full"
                      style={{
                        background: "rgb(var(--live))",
                        boxShadow: "0 0 9px rgb(var(--live) / 0.9)",
                      }}
                    />
                  </span>
                  <span
                    className="whitespace-nowrap font-mono text-[9px] tracking-[0.18em]"
                    style={{ color: "rgb(var(--live) / 0.8)" }}
                  >
                    {statusLabel}
                  </span>
                </motion.div>
              )}
            </AnimatePresence>

            <motion.div
              ref={badgeRef}
              animate={{ scale: pressed ? 0.9 : 1, y: pressed ? 1 : 0 }}
              whileHover={{ scale: pressed ? 0.9 : 1.06 }}
              transition={{ type: "spring", stiffness: 700, damping: 20, mass: 0.4 }}
              className="flex h-[22px] shrink-0 transform-gpu items-center rounded-[7px] px-[7px] font-mono text-[11px] leading-none"
              style={{
                color: active ? "#e4e4e7" : "#a1a1aa",
                background:
                  "linear-gradient(180deg, rgba(255,255,255,0.13), rgba(255,255,255,0.035))",
                border: "1px solid rgba(255,255,255,0.10)",
                boxShadow: pressed
                  ? "inset 0 2px 3px rgba(0,0,0,0.75)"
                  : "inset 0 1px 0 rgba(255,255,255,0.22), inset 0 -1px 0 rgba(0,0,0,0.55), 0 1px 2px rgba(0,0,0,0.6)",
                transition:
                  "box-shadow 200ms var(--ease-craft), color 450ms var(--ease-craft)",
              }}
            >
              {shortcutLabel}
            </motion.div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
