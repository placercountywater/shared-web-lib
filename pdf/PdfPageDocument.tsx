'use client'

import {useState} from 'react'
import {Document} from 'react-pdf'
import {Button} from '../../components/ui/button'
import useElementSize from '../hooks/useElementSize'
import {cn} from '../_classnames'
import {
  DEFAULT_ASPECT_RATIO,
  DOCUMENT_OPTIONS,
  LazyPage,
  LoadError
} from './internal'
import PdfLoading from './PdfLoading'
import {type PdfPageViewerProps} from './types'

export default function PdfPageDocument({
  url,
  maxWidth = 900,
  loadingLabel = 'Loading…',
  fallbackUrl,
  className,
  prevIcon,
  nextIcon
}: PdfPageViewerProps) {
  const [ref, {width}] = useElementSize<HTMLDivElement>()
  const [numPages, setNumPages] = useState(0)
  const [pageIndex, setPageIndex] = useState(0)
  const [aspectRatio, setAspectRatio] = useState(DEFAULT_ASPECT_RATIO)

  const pageWidth = Math.min(width || maxWidth, maxWidth)

  return (
    // One card holds the page and its pager, so the controls read as part of
    // the document rather than loose buttons under it.
    <div
      className={cn(
        'relative overflow-hidden rounded-xl border bg-white shadow-sm',
        className
      )}
    >
      <div ref={ref} className="flex w-full flex-col items-center">
        <Document
          file={url}
          options={DOCUMENT_OPTIONS}
          // See LazyPage: react-pdf 11 suspends by default, which hides the
          // viewer instead of showing `loading`.
          suspense={false}
          // About a page tall, so the card doesn't jump when the page arrives.
          loading={
            <div
              className="w-full"
              style={{minHeight: Math.round(pageWidth * aspectRatio)}}
            >
              <PdfLoading label={loadingLabel} />
            </div>
          }
          error={<LoadError href={fallbackUrl ?? url} />}
          onLoadSuccess={(pdf) => setNumPages(pdf.numPages)}
          onLoadError={(e) => console.error(e)}
          className="w-full"
        >
          {numPages > 0 ? (
            <div className="flex justify-center">
              <LazyPage
                // A fresh slot per page, sized from the pages seen so far,
                // so the pager stays put while the next page draws.
                key={pageIndex}
                pageIndex={pageIndex}
                width={pageWidth}
                aspectRatio={aspectRatio}
                loading={
                  pageIndex === 0 ? <PdfLoading label={loadingLabel} /> : null
                }
                onAspectRatio={setAspectRatio}
              />
            </div>
          ) : null}
          {numPages > 1 ? (
            <div
              role="group"
              aria-label="PDF pages"
              className="bg-muted/40 flex items-center justify-between gap-2 border-t px-3 py-2"
            >
              <Button
                variant="outline"
                size="sm"
                className="text-primary hover:text-primary bg-white"
                onClick={() => setPageIndex((i) => i - 1)}
                disabled={pageIndex === 0}
              >
                {prevIcon}
                Prev
              </Button>
              <p
                className="text-muted-foreground text-sm tabular-nums"
                aria-live="polite"
              >
                Page {pageIndex + 1} of {numPages}
              </p>
              <Button
                variant="outline"
                size="sm"
                className="text-primary hover:text-primary bg-white"
                onClick={() => setPageIndex((i) => i + 1)}
                disabled={pageIndex >= numPages - 1}
              >
                Next
                {nextIcon}
              </Button>
            </div>
          ) : null}
        </Document>
      </div>
    </div>
  )
}
