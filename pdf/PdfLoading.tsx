'use client'

import {createContext, useContext} from 'react'
import {cn} from '../_classnames'

export const DEFAULT_LOADING_LABEL = 'Loading…'

// next/dynamic's `loading` component gets no props, so a viewer's label
// reaches it through context.
export const LoadingLabel = createContext(DEFAULT_LOADING_LABEL)

/** The loading state shown while a viewer's code downloads. */
export const ChunkLoading = ({className}: {className?: string}) => (
  <PdfLoading label={useContext(LoadingLabel)} className={className} />
)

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
