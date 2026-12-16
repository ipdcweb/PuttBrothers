"use client"

import Image from "next/image"
import { useEffect, useRef, useState, type ReactNode } from "react"
import { Check, Copy, Heart, Share2, X } from "lucide-react"
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { defaultMessage, shareMessage } from "@/lib/catalogue-sharing"

function legacyCopy(text: string) {
  const previous = document.activeElement
  const field = document.createElement("textarea")
  field.value = text
  field.readOnly = true
  field.style.cssText = "position:fixed;left:0;top:0;opacity:0;pointer-events:none"
  // Respect the dialog's focus trap, including inside in-app browsers.
  const parent = document.querySelector(".pb-reader-modal") ?? document.body
  parent.appendChild(field)
  try {
    field.focus({ preventScroll: true })
    field.select()
    return document.execCommand("copy")
  } catch {
    return false
  } finally {
    field.remove()
    if (previous instanceof HTMLElement) previous.focus({ preventScroll: true })
  }
}

export function useCopy() {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle")
  const timer = useRef<number>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  function reset() {
    window.clearTimeout(timer.current)
    setStatus("idle")
  }

  async function copy(text: string) {
    reset()
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      if (!legacyCopy(text)) {
        setStatus("failed")
        return
      }
    }
    setStatus("copied")
    timer.current = window.setTimeout(reset, 2400)
  }
  return { status, copy, reset }
}

export function ModalHeading({ icon, title }: { icon: ReactNode; title: string }) {
  return (
    <div className="pb-reader-heading">
      <DialogTitle><span aria-hidden="true">{icon}</span>{title}</DialogTitle>
      <DialogClose aria-label="Close dialog"><X /></DialogClose>
    </div>
  )
}

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path fillRule="evenodd" d="M12 1.5a10.5 10.5 0 0 0-9.14 15.67L1.4 22.65l5.62-1.47A10.5 10.5 0 1 0 12 1.5Zm0 1.9a8.6 8.6 0 1 1-4.37 16.02l-.34-.2-3.17.83.84-3.08-.23-.36A8.6 8.6 0 0 1 12 3.4Z" />
      <path d="M8.2 7.2c.16-.1.44-.14.72-.14h.5c.26 0 .4.08.55.43l.94 2.21c.1.26.06.42-.05.61l-.77 1.04c-.14.16-.23.32-.07.58a7.8 7.8 0 0 0 3.68 3.14c.29.12.43.08.61-.12l1-1.24c.19-.22.38-.25.64-.15l2.13 1.02c.25.12.4.19.45.32.06.13.06.76-.19 1.43-.25.68-1.49 1.3-2.09 1.37-.6.06-1.49.1-3.39-.69-2.72-1.13-4.51-3.91-4.65-4.1-.13-.18-1.1-1.47-1.1-2.8 0-1.31.68-2.04 1.09-2.41Z" />
    </svg>
  )
}

type ShareProps = {
  edition: string
  url: string
  cover: { src: string; width: number; height: number }
  total: number
}

export function ShareCatalogue({ edition, url, cover, total }: ShareProps) {
  const [note, setNote] = useState(defaultMessage)
  const { status, copy, reset } = useCopy()
  const { message, whatsapp } = shareMessage(note, url)

  return (
    <Dialog onOpenChange={reset}>
      <DialogTrigger asChild>
        <button className="pb-reader-action pb-reader-green"><Share2 />Share</button>
      </DialogTrigger>
      <DialogContent className="pb-reader-modal" showCloseButton={false}>
        <ModalHeading icon={<Share2 />} title="Share this catalogue" />
        <div className="pb-reader-share">
          <div className="pb-reader-summary">
            <Image unoptimized src={cover.src} width={cover.width} height={cover.height} alt="" />
            <DialogDescription>
              <strong>Latest Putt Brothers catalogue</strong>
              {edition} Collection · {total} pages
            </DialogDescription>
          </div>
          <label htmlFor="catalogue-message">Your message</label>
          <div className="pb-reader-message">
            <textarea id="catalogue-message" aria-describedby="catalogue-link" rows={4} value={note}
              onChange={(event) => { reset(); setNote(event.target.value) }} />
            <strong id="catalogue-link">{url}</strong>
          </div>
          <div className="pb-reader-send">
            <button className="pb-reader-action pb-reader-yellow" onClick={() => copy(message)}>
              {status === "copied" ? <><Check />Copied!</> : <><Copy />Copy message</>}
            </button>
            <a className="pb-reader-action pb-reader-green" href={whatsapp} target="_blank" rel="noopener noreferrer">
              <WhatsAppIcon />WhatsApp
            </a>
            <DialogClose className="pb-reader-action pb-reader-dismiss">Close</DialogClose>
          </div>
          <p className="pb-reader-thanks" role="status">
            {status === "failed" ? "Select the message below to copy it manually." : (
              <><Heart fill="currentColor" aria-hidden="true" />{status === "copied" ? "Message copied!" : "Thanks for sharing!"}</>
            )}
          </p>
          {status === "failed" && (
            <textarea readOnly aria-label="Message with catalogue link" value={message} rows={5}
              onFocus={event => event.target.select()} className="pb-reader-manual" />
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
