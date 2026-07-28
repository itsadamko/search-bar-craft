# Two search bars

The same search bar, twice. Left is what a prompt hands you. Right is the same brief
after sitting with it for an evening.

**[Try it →](https://search-bar-craft.vercel.app)** — hover the right one first, the
GIF flattens the cursor spotlight and the springs.

![preview](docs/preview.gif)

## Why

I did this with buttons already, and the objection I got back was that a button is a
special case — of course you'd polish the one thing people click. So: a search bar.

Every generated search input is the same input. Magnifying glass left, `Search...`, a
gray `⌘K` box floated right, and `focus:ring-2 focus:ring-blue-500`. That ring is the
tell. It's the only interaction the component has, and it's a hard 2px outline that
appears between one frame and the next.

It isn't wrong — it's accessible, it's obvious, it ships. But a search bar is the
control you touch most in any app you actually live in. Inertness costs more there
than anywhere else, and the left-hand column exists to make that feel expensive
rather than argue it.

## What's in the right one

Five layers under the surface, composited in order:

- a **wide ambient bloom**, blurred 40px, expanding from `scale(0.84)` — with a slow
  7s idle drift so it isn't dead before you touch it
- an **under-glow** beneath the bar, which is the layer that makes it read as sitting
  *on* the canvas rather than floating in front of it
- a **tight edge aura** hugging the border, violet falling into a little teal at the
  bottom
- a **gradient hairline**, 1px, warming from white to `--accent` when active
- the **glass surface** — three-stop background, four-stop shadow with a specular top
  edge and a 40px cast below

Then, on top: a 190px cursor spotlight, spring-damped; the placeholder cross-fading
through a 5px blur; `scale(1.012)` and a 2px lift on focus, both springs; a status dot
that slides in and shoves the shortcut pill sideways; and a ripple that fires from
wherever you actually clicked — or from the pill itself when you hit `⌘K`.

One curve throughout, `cubic-bezier(0.16, 1, 0.3, 1)`, as `--ease-craft`. Mixing
easings across layers is what makes a composite read as several unrelated animations
that happen to start at the same time.

## The part worth stealing

The bloom needs two things at once: an idle breathe, and an opacity transition on
hover. Put both on one element and the breathe silently wins — a `@keyframes` rule
outranks an inline style for every property it touches, so the inline `opacity: 0`
never lands.

What you get is an aura that's always on and a hover state that appears to do
nothing, which sends you off to debug the React. Nothing is wrong with the React. The
fix is a node each:

```tsx
<div style={{ opacity: active ? 1 : 0, transform: scale }}>   {/* transition */}
  <div className="craft-drift" style={{ background: bloom }} /> {/* keyframes */}
</div>
```

The other one is specific to side-by-sides. The hairline is a 1px padding wrapper, so
the inner surface has to be `h-[50px]` for the bar to total 52 and match the stock
input. Get it wrong and the crafted one stands 2px taller — which, in a comparison
shot, is the only thing anyone is going to see.

## Running it

```bash
npm install
npm run dev
```

## Honestly

It doesn't search anything. No result list, no filtering, no `cmdk` — it's a study of
one input's resting, hover and focus states, and that's the whole scope.

Worth saying too: at rest the crafted bar is *darker* than the stock one, so a still
frame slightly favours the left. All of the difference is in the motion.

## Stack

Next.js 16, React 19, Tailwind v4, Framer Motion, Lucide. No component library, no
combobox primitive. `components/CraftedSearchBar.tsx` is self-contained apart from the
`craft-*` keyframes and the `--accent` / `--ease-craft` variables in
`app/globals.css`, so lifting it out is a copy of two files.

## License

MIT.
