'use client'

import dynamic from 'next/dynamic'
import {ChunkLoading, DEFAULT_LOADING_LABEL, LoadingLabel} from './PdfLoading'
import {type PdfViewerProps} from './types'

/**
 * A PDF drawn in the browser with react-pdf: clickable links, selectable
 * text, and only the pages near the viewport rendered, so long documents
 * can't exhaust the browser's memory.
 *
 * Loaded in the browser only: pdf.js needs browser APIs (DOMMatrix) as soon
 * as it loads, so rendering it on the server fails the whole page. `ssr:
 * false` is only allowed in a Client Component, hence this wrapper.
 */
const PdfDocument = dynamic(() => import('./PdfDocument'), {
  ssr: false,
  // Shown while the viewer's code downloads, before the document can start.
  loading: () => <ChunkLoading className="min-h-screen" />
})

export default function PdfViewer({
  minHeight,
  loadingLabel = DEFAULT_LOADING_LABEL,
  ...props
}: PdfViewerProps) {
  // Holds the space from the first render, before the viewer's code arrives.
  return (
    <div style={{minHeight}}>
      <LoadingLabel.Provider value={loadingLabel}>
        <PdfDocument loadingLabel={loadingLabel} {...props} />
      </LoadingLabel.Provider>
    </div>
  )
}
