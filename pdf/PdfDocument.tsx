'use client'

import {Fragment, useState, type ReactNode} from 'react'
import {Document} from 'react-pdf'
import useElementSize from '../hooks/useElementSize'
import {cn} from '../_classnames'
import {
  DEFAULT_ASPECT_RATIO,
  DOCUMENT_OPTIONS,
  LazyPage,
  LoadError
} from './internal'
import PdfLoading from './PdfLoading'
import {type PdfViewerProps} from './types'

// A spread's page is this share of the container width, leaving a gutter.
const SPREAD_COLUMN = 0.45

export default function PdfDocument({
  url,
  layout = 'scroll',
  maxWidth = 900,
  loadingLabel = 'Loading…',
  fallbackUrl,
  className,
  pageClassName,
  dividers = true
}: Omit<PdfViewerProps, 'minHeight'>) {
  const [ref, {width}] = useElementSize<HTMLDivElement>()
  const [numPages, setNumPages] = useState(0)
  const [aspectRatio, setAspectRatio] = useState(DEFAULT_ASPECT_RATIO)

  const containerWidth = width || maxWidth // Avoid 0 width before measure
  const pageWidth =
    layout === 'spread'
      ? Math.floor(containerWidth * SPREAD_COLUMN)
      : Math.min(containerWidth, maxWidth)

  const page = (index: number) => (
    <LazyPage
      pageIndex={index}
      width={pageWidth}
      aspectRatio={aspectRatio}
      // Only the first page shows the loading state; the rest are blank
      // until drawn.
      loading={index === 0 ? <PdfLoading label={loadingLabel} /> : null}
      onAspectRatio={index === 0 ? setAspectRatio : undefined}
      className={pageClassName}
    />
  )

  return (
    <div
      ref={ref}
      className={cn(
        // overflow-hidden: on phones a spread can stick out for a frame as a
        // page draws, scrolling the whole page sideways. It also clips page
        // borders/shadows at the edges; pad the viewer if pages are cards.
        'flex w-full flex-col items-center overflow-hidden',
        className
      )}
    >
      <Document
        file={url}
        options={DOCUMENT_OPTIONS}
        // See the note on Page: without this react-pdf ignores `loading` and
        // suspends, showing nothing while the document loads.
        suspense={false}
        // A screen tall, so the footer doesn't flash into view and jump away
        // when the first page arrives.
        loading={<PdfLoading label={loadingLabel} className="min-h-screen" />}
        error={<LoadError href={fallbackUrl ?? url} />}
        onLoadSuccess={(pdf) => setNumPages(pdf.numPages)}
        onLoadError={(e) => console.error(e)}
      >
        {layout === 'spread' ? (
          <SpreadPages numPages={numPages} page={page} />
        ) : (
          <ScrollPages numPages={numPages} page={page} dividers={dividers} />
        )}
      </Document>
    </div>
  )
}

type PagesProps = {
  numPages: number
  page: (index: number) => ReactNode
}

/** One page under another, divided by a rule unless `dividers` is off. */
const ScrollPages = ({
  numPages,
  page,
  dividers
}: PagesProps & {dividers: boolean}) =>
  Array.from({length: numPages}, (_el, index) => (
    <Fragment key={index}>
      {page(index)}
      {dividers && index < numPages - 1 ? (
        <hr className="border-border w-full" aria-hidden />
      ) : null}
    </Fragment>
  ))

/**
 * A printed booklet: the cover alone, then facing pages side by side
 * (2-3, 4-5, ...).
 */
const SpreadPages = ({numPages, page}: PagesProps) => {
  if (numPages === 0) return null
  const spreads = Math.ceil((numPages - 1) / 2)
  return (
    <>
      <div className="mb-6 flex justify-center">{page(0)}</div>
      {Array.from({length: spreads}, (_el, index) => {
        const left = index * 2 + 1
        const right = left + 1
        return (
          <div key={left} className="mb-6 flex justify-center">
            {page(left)}
            {right < numPages ? page(right) : null}
          </div>
        )
      })}
    </>
  )
}
