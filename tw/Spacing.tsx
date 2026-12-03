import {cn} from '../_classnames'

type SpacingSize = 'x-small' | 'small' | 'medium' | 'large' | 'x-large'

/** How many 8px steps each size is (the old MUI theme.spacing unit). */
const STEPS: Record<SpacingSize, number> = {
  'x-small': 1,
  small: 2,
  medium: 3,
  large: 4,
  'x-large': 5
}

type SpacingProps = React.HTMLAttributes<HTMLDivElement> & {
  /** Base size of the gap. Defaults to `medium` (24px). */
  size?: SpacingSize
  /** Multiplier on the size, e.g. `factor={2}` doubles it. Defaults to 1. */
  factor?: number
}

/**
 * Spacing
 *
 * Vertical rhythm between page sections: puts top and bottom margin on a
 * block, either empty (`<Spacing />` as a spacer) or wrapping a section.
 * Tailwind replacement for the MUI `Spacing` in `share/mui`, with the same
 * sizes, so pages can swap the import without changing how they look.
 *
 * Each size is a number of 8px steps (x-small 1, small 2, medium 3, large 4,
 * x-large 5), times `factor`. Below the `sm` breakpoint it shrinks to 75%.
 * The shrink is a CSS media query, so the server renders the right size for
 * phones and nothing jumps after hydration (the MUI version used
 * `useMediaQuery`, which did).
 *
 * Margins on an empty block collapse with their neighbours in normal flow,
 * so a spacer gives `max(margins)`, not their sum; inside a flex or grid
 * column they add up. In new layouts prefer `gap-*` on the parent, which has
 * no such surprises, and keep this for migrating existing pages.
 *
 * Example:
 * ```tsx
 * <Spacing />
 * <Spacing size="large" factor={2} />
 * <Spacing size="small">
 *   <Section />
 * </Spacing>
 * ```
 */
function Spacing({
  size = 'medium',
  factor = 1,
  className,
  style,
  ...props
}: SpacingProps) {
  const steps = STEPS[size] * factor
  return (
    <div
      // --spacing is 4px, so 2 × --spacing is one 8px step (1.5 × on phones).
      className={cn(
        'my-[calc(var(--spacing)*2*var(--spacing-steps))]',
        'max-sm:my-[calc(var(--spacing)*1.5*var(--spacing-steps))]',
        className
      )}
      style={{'--spacing-steps': steps, ...style} as React.CSSProperties}
      {...props}
    />
  )
}

export {Spacing as default}
export type {SpacingProps, SpacingSize}
