// The home banner, standalone reader and social preview follow the same edition.
export const latestCatalogueId = "complete2026"
export const defaultMessage = "Hey! 👋\n\nI was flipping through the Putt Brothers catalogue and thought of you. Which hole would you try first? ⛳"

// Do not forward tracking parameters, fragments, or an unrecognised Host header.
export function catalogueUrl(host: string | null) {
  if (host === "dev.puttbrothers.com" || host === "puttbrothers-v2-preview.team-web-592.workers.dev") {
    return "https://dev.puttbrothers.com/catalog"
  }
  if (host && /^(localhost|127\.0\.0\.1)(:\d{1,5})?$/.test(host)) return `http://${host}/catalog`
  return "https://puttbrothers.com/catalog"
}

export function shareMessage(note: string, url: string) {
  const text = note.trim()
  const message = text ? `${text}\n\n${url}` : url
  return { message, whatsapp: `https://wa.me/?text=${encodeURIComponent(message)}` }
}
