'use client'

import {Fragment, useEffect, useRef, useState, type ReactNode} from 'react'
import {Document, Page, pdfjs} from 'react-pdf'
// Styles for the selectable-text and clickable-link layers over each page.
import 'react-pdf/dist/Page/TextLayer.css'
import 'react-pdf/dist/Page/AnnotationLayer.css'
import useElementSize from '../hooks/useElementSize'
import {cn} from '../_classnames'
import PdfLoading from './PdfLoading'
import {type PdfViewerProps} from './types'

// Bundled with the app rather than fetched from a CDN, so the worker always
// matches the installed pdfjs-dist and works offline/behind a CSP.
pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString()

// Fetch only the byte ranges the visible pages need instead of streaming the
// whole file in the background. Only works when the browser can read the
// file's Content-Length/Accept-Ranges, i.e. a same-origin URL (or storage that
// exposes those headers to CORS); otherwise pdf.js falls back to one full
// download. Module scope keeps the object stable: react-pdf reloads the
// document whenever `options` changes identity.
const DOCUMENT_OPTIONS = {disableAutoFetch: true, disableStream: true}

// US Letter portrait, used until the first page reports its real size.
const DEFAULT_ASPECT_RATIO = 11 / 8.5

// How far outside the viewport a page starts (and stays) rendered. Pages
// further away are swapped for a same-size placeholder, so a long PDF only
// ever holds a handful of canvases in memory.
const RENDER_MARGIN = '150% 0px'

// A spread's page is this share of the container width, leaving a gutter.
const SPREAD_COLUMN = 0.45

type LazyPageProps = {
  pageIndex: number
  width: number
  aspectRatio: number
  loading: ReactNode
  onAspectRatio?: (ratio: number) => void
}

const LazyPage = ({
  pageIndex,
  width,
  aspectRatio,
  loading,
  onAspectRatio
}: LazyPageProps) => {
  const ref = useRef<HTMLDivElement>(null)
  const [isNear, setIsNear] = useState(pageIndex === 0)
  // Real height once loaded, so swapping back to the placeholder doesn't
  // shift the scroll position.
  const [height, setHeight] = useState<number>()

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => setIsNear(entry.isIntersecting),
      {rootMargin: RENDER_MARGIN}
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const placeholderHeight = height ?? Math.round(width * aspectRatio)

  return (
    <div ref={ref} style={{width, minHeight: placeholderHeight}}>
      {isNear ? (
        <Page
          // react-pdf 11 suspends by default. A suspending page makes React
          // hide everything up to the nearest Suspense boundary -- the whole
          // viewer -- for a frame, so each page that starts loading made the
          // document flash. Show `loading` in place instead.
          suspense={false}
          loading={loading}
          width={width}
          pageIndex={pageIndex}
          onLoadSuccess={(page) => {
            const ratio = page.originalHeight / page.originalWidth
            setHeight(Math.round(width * ratio))
            onAspectRatio?.(ratio)
          }}
        />
      ) : null}
    </div>
  )
}

const LoadError = ({href}: {href: string}) => (
  <div className="px-6 py-12 text-center">
    <p className="mb-2">
      This PDF couldn&rsquo;t be displayed in your browser.
    </p>
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="underline underline-offset-4"
    >
      Open the PDF in a new tab
    </a>
  </div>
)

export default function PdfDocument({
  url,
  layout = 'scroll',
  maxWidth = 900,
  loadingLabel = 'Loading…',
  fallbackUrl,
  className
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
    />
  )

  return (
    <div
      ref={ref}
      className={cn(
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
          <ScrollPages numPages={numPages} page={page} />
        )}
      </Document>
    </div>
  )
}

type PagesProps = {
  numPages: number
  page: (index: number) => ReactNode
}

/** One page under another, divided by a rule. */
const ScrollPages = ({numPages, page}: PagesProps) =>
  Array.from({length: numPages}, (_el, index) => (
    <Fragment key={index}>
      {page(index)}
      {index < numPages - 1 ? (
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
