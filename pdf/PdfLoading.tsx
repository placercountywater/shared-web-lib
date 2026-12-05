import {cn} from '../_classnames'

/**
 * The viewer's one loading state: a spinner and a label. Used while the
 * viewer's code downloads, while the document loads, and while the first
 * page draws, so the reader sees the same thing throughout.
 */
export default function PdfLoading({
  label,
  className
}: {
  label: string
  className?: string
}) {
  return (
    <div
      role="status"
      className={cn('flex w-full items-start justify-center pt-24', className)}
    >
      <div className="text-muted-foreground flex items-center gap-2 text-sm">
        <span
          aria-hidden
          className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent"
        />
        {label}
      </div>
    </div>
  )
}
