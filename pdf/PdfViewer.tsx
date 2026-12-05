'use client'

import dynamic from 'next/dynamic'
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
const PdfDocument = dynamic(() => import('./PdfDocument'), {ssr: false})

export default function PdfViewer({minHeight, ...props}: PdfViewerProps) {
  // Holds the space from the first render, before the viewer's code arrives.
  return (
    <div style={{minHeight}}>
      <PdfDocument {...props} />
    </div>
  )
}
