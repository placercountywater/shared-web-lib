'use client'

/**
 * What every viewer in this tier shares: the pdf.js worker and layer styles,
 * the download settings, and the page, loading and error pieces. Not exported
 * from the tier.
 */

import {useEffect, useRef, useState, type ReactNode} from 'react'
import {Page, pdfjs} from 'react-pdf'
// Styles for the selectable-text and clickable-link layers over each page.
import 'react-pdf/dist/Page/TextLayer.css'
import 'react-pdf/dist/Page/AnnotationLayer.css'
import {repairLayers} from './layer-a11y'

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
export const DOCUMENT_OPTIONS = {disableAutoFetch: true, disableStream: true}

// US Letter portrait, used until the first page reports its real size.
export const DEFAULT_ASPECT_RATIO = 11 / 8.5

// How far outside the viewport a page starts (and stays) rendered. Pages
// further away are swapped for a same-size placeholder, so a long PDF only
// ever holds a handful of canvases in memory.
const RENDER_MARGIN = '150% 0px'

type LazyPageProps = {
  pageIndex: number
  width: number
  aspectRatio: number
  loading: ReactNode
  onAspectRatio?: (ratio: number) => void
  className?: string
}

export const LazyPage = ({
  pageIndex,
  width,
  aspectRatio,
  loading,
  onAspectRatio,
  className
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

  // The text, link and tag layers each render on their own schedule, so
  // repair them whenever the page's DOM changes (at most once a frame).
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let frame = 0
    const observer = new MutationObserver(() => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => repairLayers(el))
    })
    observer.observe(el, {childList: true, subtree: true})
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
    }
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
          className={className}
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

export const LoadError = ({href}: {href: string}) => (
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
