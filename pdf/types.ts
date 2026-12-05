import {type ReactNode} from 'react'

export type PdfViewerProps = {
  /**
   * The PDF to show. Prefer a same-origin path (e.g. one proxied by a rewrite
   * to the storage bucket): the viewer can then download only the parts of
   * the file the visible pages need, instead of the whole file up front.
   */
  url: string
  /**
   * `scroll` (default): one page under another. `spread`: the cover alone,
   * then facing pages side by side, for booklets laid out as spreads.
   */
  layout?: 'scroll' | 'spread'
  /** Widest a page is drawn in the `scroll` layout, in px. Default 900. */
  maxWidth?: number
  /** Space held for the viewer while it loads, so the page doesn't jump. */
  minHeight?: string | number
  /** Shown while the document and its first page load. Default "Loading…". */
  loadingLabel?: string
  /**
   * Where the "Open the PDF in a new tab" link points if the viewer can't
   * show the file. Defaults to `url`; pass the storage URL to skip the proxy.
   */
  fallbackUrl?: string
  /** Classes for the viewer's outer box. */
  className?: string
  /**
   * Classes for each drawn page (react-pdf's `.react-pdf__Page`), e.g. to show
   * every page as a card. Pages far from the viewport are blank placeholders
   * and don't get them until drawn. Pair with `dividers={false}`.
   */
  pageClassName?: string
  /**
   * The rule between pages in the `scroll` layout. Default true; turn off when
   * `pageClassName` already separates them.
   */
  dividers?: boolean
}

export type PdfPageViewerProps = Pick<
  PdfViewerProps,
  'url' | 'maxWidth' | 'loadingLabel' | 'fallbackUrl' | 'className'
> & {
  /**
   * Icon before "Prev" and after "Next". Passed in because no tier ships
   * icons (see the README); give them `data-icon="inline-start"` /
   * `data-icon="inline-end"` so the shadcn Button spaces them.
   */
  prevIcon?: ReactNode
  nextIcon?: ReactNode
}
