import { CraftedSearchBar } from "@/components/CraftedSearchBar";
import { StockSearchBar } from "@/components/StockSearchBar";

function StockBadge() {
  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900/60 px-3 py-1.5">
      <span className="h-1.5 w-1.5 rounded-full bg-zinc-600" />
      <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-500">
        Prompted by a vibe coder ($99)
      </span>
    </div>
  );
}

function CraftBadge() {
  return (
    <div
      className="inline-flex items-center gap-2 rounded-full px-3 py-1.5"
      style={{
        background:
          "linear-gradient(180deg, rgb(var(--accent) / 0.16), rgb(var(--accent) / 0.04))",
        border: "1px solid rgb(var(--accent) / 0.3)",
        boxShadow:
          "0 0 26px rgb(var(--accent-soft) / 0.25), inset 0 1px 0 rgba(255,255,255,0.16)",
      }}
    >
      <span
        className="h-1.5 w-1.5 rounded-full"
        style={{
          background: "rgb(var(--accent))",
          boxShadow: "0 0 9px rgb(var(--accent))",
        }}
      />
      <span
        className="font-mono text-[10px] uppercase tracking-[0.16em]"
        style={{ color: "#ddd6fe" }}
      >
        Crafted with taste ($10,000)
      </span>
    </div>
  );
}

function Specs({ text, tone }: { text: string; tone: "stock" | "craft" }) {
  return (
    <p
      className={`mt-6 font-mono text-[11px] leading-relaxed ${
        tone === "stock" ? "text-zinc-700" : "text-zinc-600"
      }`}
      style={
        tone === "craft" ? { color: "rgb(var(--accent) / 0.42)" } : undefined
      }
    >
      {text}
    </p>
  );
}

export default function Page() {
  return (
    <main className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-[#09090b] px-6 py-24">
      <div
        aria-hidden
        className="canvas-grid pointer-events-none absolute inset-0"
      />
      <div
        aria-hidden
        className="canvas-vignette pointer-events-none absolute inset-0"
      />

      <div className="relative z-10 w-full max-w-5xl">
        <header className="mb-16 text-center">
          <p className="font-mono text-[10px] uppercase tracking-[0.34em] text-zinc-600">
            Same brief · same component · two outcomes
          </p>
          <h1 className="mt-4 text-3xl font-medium tracking-tight text-zinc-200 text-balance sm:text-[34px]">
            A search bar is never <span className="text-zinc-600">just</span> a
            search bar
          </h1>
        </header>

        <div className="grid gap-16 md:grid-cols-2 md:gap-10 lg:gap-16">
          <section>
            <StockBadge />
            <div className="mt-6">
              <StockSearchBar />
            </div>
            <Specs
              tone="stock"
              text="bg-zinc-800 · static icon · default focus ring · 1 layer"
            />
          </section>

          <section>
            <CraftBadge />
            <div className="mt-6">
              <CraftedSearchBar />
            </div>
            <Specs
              tone="craft"
              text="glassmorphic · animated cycling placeholder · ambient focus aura · cursor spotlight · spring physics"
            />
          </section>
        </div>

        <p className="mt-20 text-center font-mono text-[10px] uppercase tracking-[0.3em] text-zinc-700">
          Hover · focus · press ⌘K
        </p>
      </div>
    </main>
  );
}
