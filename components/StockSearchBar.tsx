import { Search } from "lucide-react";

export interface StockSearchBarProps {
  placeholder?: string;
  shortcutLabel?: string;
}

/**
 * The $99 tier: what a prompt hands you.
 *
 * Stock Tailwind — one layer, a static icon, and the default focus ring.
 * Deliberately has no transitions of any kind. Don't "improve" this file.
 */
export function StockSearchBar({
  placeholder = "Search...",
  shortcutLabel = "⌘K",
}: StockSearchBarProps) {
  return (
    <div className="relative">
      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
      <input
        type="text"
        placeholder={placeholder}
        spellCheck={false}
        className="h-[52px] w-full rounded-lg border border-zinc-700 bg-zinc-800 pl-10 pr-[70px] text-[15px] text-zinc-100 placeholder:text-zinc-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
      <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rounded border border-zinc-600 bg-zinc-700 px-1.5 py-0.5 text-xs text-zinc-400">
        {shortcutLabel}
      </div>
    </div>
  );
}
