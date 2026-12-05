'use client'

import dynamic from 'next/dynamic'
import {ChunkLoading, DEFAULT_LOADING_LABEL, LoadingLabel} from './PdfLoading'
import {type PdfPageViewerProps} from './types'

/**
 * A PDF one page at a time, in a card with Prev/Next below it, for a short
 * document shown alongside other content. Same loading, error and
 * range-request behavior as PdfViewer; client-only for the same reason.
 */
const PdfPageDocument = dynamic(() => import('./PdfPageDocument'), {
  ssr: false,
  loading: () => <ChunkLoading className="py-12" />
})

export default function PdfPageViewer({
  loadingLabel = DEFAULT_LOADING_LABEL,
  ...props
}: PdfPageViewerProps) {
  return (
    <LoadingLabel.Provider value={loadingLabel}>
      <PdfPageDocument loadingLabel={loadingLabel} {...props} />
    </LoadingLabel.Provider>
  )
}
