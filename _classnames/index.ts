/**
 * Tailwind-aware class merger.
 *
 * This is its own tier rather than part of `core` because merging classes
 * couples it to Tailwind, and `core` is meant to be safe in any app. It is also
 * not part of `tw` so that `ui` and `slate` can use it without inheriting
 * `tw`'s Base UI dependency.
 *
 * Re-exports shadcn's `cn` package, the same `cn` a shadcn app's `@/lib/utils`
 * re-exports, so shared components and app components merge classes
 * identically. `cn` is a versioned npm package (a drop-in replacement for
 * `clsx` + `tailwind-merge`) and works in plain-Tailwind apps too, so this
 * tier doesn't make anything shadcn-only. If an app ever customizes merging
 * (custom class groups via `cn/config`), mirror it here too, or shared
 * components will merge classes differently than app components.
 */
export {cn, type ClassValue} from 'cn'
