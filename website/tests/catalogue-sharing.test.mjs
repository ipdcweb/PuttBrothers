import { test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { catalogueUrl, defaultMessage, latestCatalogueId, shareMessage } from "../lib/catalogue-sharing.ts"

test("the standalone reader shares the current complete catalogue without leaking preview or tracking URLs", () => {
  const catalogues = JSON.parse(readFileSync(new URL("../lib/catalogue-pages.json", import.meta.url)))
  assert.ok(catalogues[latestCatalogueId].pages[0]["900"].src)
  for (const host of ["dev.puttbrothers.com", "puttbrothers-v2-preview.team-web-592.workers.dev"]) {
    assert.equal(catalogueUrl(host), "https://dev.puttbrothers.com/catalog")
  }
  for (const host of ["puttbrothers.com", "www.puttbrothers.com", "dev.puttbrothers.com.example.org", null]) {
    assert.equal(catalogueUrl(host), "https://puttbrothers.com/catalog")
  }
  assert.equal(catalogueUrl("127.0.0.1:8792"), "http://127.0.0.1:8792/catalog")
})

test("WhatsApp gets the same edited message as Copy message and never specifies a recipient", () => {
  const url = catalogueUrl("dev.puttbrothers.com")
  for (const note of [defaultMessage, "Hi 👋\n\nJosé & Léa + 50% #1? ⛳", "  ", "🎉"]) {
    const { message, whatsapp } = shareMessage(note, url)
    assert.equal(message, [note.trim(), url].filter(Boolean).join("\n\n"))
    const target = new URL(whatsapp)
    assert.equal(target.origin + target.pathname, "https://wa.me/")
    assert.deepEqual([...target.searchParams], [["text", message]])
    assert.equal(target.hash, "")
  }
})
