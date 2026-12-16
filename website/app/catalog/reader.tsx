"use client"

import Image from "next/image"
import Link from "next/link"
import { useEffect, useRef, useState, type CSSProperties } from "react"
import {
  ArrowUpRight, Check, ChevronLeft, ChevronRight, Download, LayoutGrid,
  Link as LinkIcon, Maximize, Minimize, ZoomIn, ZoomOut,
} from "lucide-react"
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTrigger } from "@/components/ui/dialog"
import { useCatalogueReader } from "@/components/v2/catalogue-viewer"
import { latestCatalogueId } from "@/lib/catalogue-sharing"
import { ModalHeading, ShareCatalogue, useCopy } from "./share"
import "./reader.css"

type Reader = ReturnType<typeof useCatalogueReader>

function PagePicker({ catalogue, page, ready, moveTo }: Pick<Reader, "catalogue" | "page" | "ready" | "moveTo">) {
  const current = useRef<HTMLButtonElement>(null)
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button className="pb-reader-action" aria-label="Pages" disabled={!ready}>
          <LayoutGrid aria-hidden="true" /><span className="pb-reader-label">Pages</span>
        </button>
      </DialogTrigger>
      <DialogContent className="pb-reader-modal pb-reader-picker" showCloseButton={false}
        onOpenAutoFocus={(event) => {
          if (!current.current) return
          event.preventDefault()
          current.current.focus({ preventScroll: true })
          current.current.scrollIntoView({ block: "center" })
        }}>
        <ModalHeading icon={<LayoutGrid />} title="Catalogue pages" />
        <DialogDescription className="sr-only">Select a page to open it in the reader.</DialogDescription>
        <div className="pb-reader-grid">
          {catalogue.pages.map((item, index) => (
            <DialogClose asChild key={item["900"].src}>
              <button ref={page === index ? current : undefined} aria-current={page === index ? "page" : undefined}
                aria-label={`Go to page ${index + 1}`} onClick={() => moveTo(index)}>
                <Image unoptimized loading="lazy" fetchPriority="low" src={item["900"].src} alt="" width={item["900"].width} height={item["900"].height} />
                {index + 1}
              </button>
            </DialogClose>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  )
}

export function CatalogueReader({ edition, url }: { edition: string; url: string }) {
  const { catalogue, page, total, ready, scale, moveTo, onKeyDown, setZoom, slides } = useCatalogueReader(latestCatalogueId)
  const { status, copy } = useCopy()
  const [fullscreen, setFullscreen] = useState(false)
  const [focusMode, setFocusMode] = useState(false)
  const expanded = fullscreen || focusMode
  const cover = catalogue.pages[0]["900"]
  const pageImage = catalogue.pages[0]["1800"]

  useEffect(() => {
    function navigate(event: KeyboardEvent) {
      if (event.defaultPrevented || document.querySelector(".pb-reader-modal")) return
      if (event.key === "Escape") setFocusMode(false)
      onKeyDown(event)
    }
    function syncFullscreen() { setFullscreen(Boolean(document.fullscreenElement)) }
    document.addEventListener("keydown", navigate)
    document.addEventListener("fullscreenchange", syncFullscreen)
    return () => {
      document.removeEventListener("keydown", navigate)
      document.removeEventListener("fullscreenchange", syncFullscreen)
    }
  }, [onKeyDown])

  async function toggleFullscreen() {
    // Fullscreen the document so the portalled Share and Pages dialogs remain visible.
    if (focusMode) return setFocusMode(false)
    if (document.fullscreenElement) return document.exitFullscreen()
    if (document.fullscreenEnabled) {
      try {
        await document.documentElement.requestFullscreen()
        return
      } catch { /* Some mobile and embedded browsers only support fullscreen video. */ }
    }
    setFocusMode(true)
  }

  return (
    <main className="pb-reader" data-focus={focusMode}>
      <header className="pb-reader-header">
        <Link href="/" prefetch={false} className="pb-reader-brand" aria-label="Putt Brothers home">
          <Image unoptimized priority src="/images/design-mode/Logo-White.webp" alt="Putt Brothers" width={297} height={48} />
        </Link>
        <h1>{edition} Catalogue</h1>
        <div className="pb-reader-actions">
          <button className="pb-reader-action pb-reader-copy" aria-label="Copy link" title="Copy link" onClick={() => copy(url)}>
            {status === "copied" ? <Check /> : <LinkIcon />}<span>{status === "copied" ? "Copied!" : "Copy link"}</span>
          </button>
          <ShareCatalogue edition={edition} url={url} cover={cover} total={total} />
          <Link href="/" prefetch={false} className="pb-reader-action pb-reader-visit" aria-label="Visit website" title="Visit website">
            <span>Visit website</span><ArrowUpRight />
          </Link>
        </div>
        <div role="status" className={status === "failed" ? "pb-reader-notice" : "sr-only"}>
          {status === "copied" && "Link copied"}
          {status === "failed" && "Copy the link from your browser’s address bar."}
        </div>
      </header>

      <section className="pb-reader-stage" aria-label="Catalogue"
        style={{ "--page-ratio": pageImage.width / pageImage.height } as CSSProperties}>
        {slides}
        <button className="pb-reader-turn pb-reader-prev" disabled={!ready || page === 0}
          aria-label="Previous catalogue page" onClick={() => moveTo(page - 1)}><ChevronLeft /></button>
        <button className="pb-reader-turn pb-reader-next" disabled={!ready || page === total - 1}
          aria-label="Next catalogue page" onClick={() => moveTo(page + 1)}><ChevronRight /></button>
      </section>

      <footer className="pb-reader-toolbar">
        <div className="pb-reader-pages">
          <PagePicker catalogue={catalogue} page={page} ready={ready} moveTo={moveTo} />
          <span className="pb-reader-count" aria-live="polite" aria-atomic="true">{page + 1} / {total}</span>
        </div>
        <div className="pb-reader-zoom">
          <button className="pb-reader-action" aria-label="Zoom out" title="Zoom out"
            disabled={!ready || scale <= 1} onClick={() => setZoom(scale - 0.5)}><ZoomOut /></button>
          <button className="pb-reader-action pb-reader-fit" aria-label="Fit page" title="Fit page"
            disabled={!ready} onClick={() => setZoom(1)}>Fit page</button>
          <button className="pb-reader-action" aria-label="Zoom in" title="Zoom in"
            disabled={!ready || scale >= 3} onClick={() => setZoom(scale + 0.5)}><ZoomIn /></button>
          <button className="pb-reader-action pb-reader-full" onClick={toggleFullscreen}
            aria-label={expanded ? "Exit full screen" : "Full screen"} title={expanded ? "Exit full screen" : "Full screen"}>
            {expanded ? <Minimize /> : <Maximize />}
          </button>
        </div>
        <a className="pb-reader-action pb-reader-yellow pb-reader-pdf" href={catalogue.pdf} download aria-label="Download PDF" title="Download PDF">
          <Download /><span className="pb-reader-label">Download PDF</span>
        </a>
      </footer>
    </main>
  )
}
