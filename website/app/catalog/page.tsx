import type { Metadata } from "next"
import { headers } from "next/headers"
import catalogues from "@/lib/catalogue-pages.json"
import { catalogueUrl, latestCatalogueId } from "@/lib/catalogue-sharing"
import { CatalogueReader } from "./reader"

const catalogue = catalogues[latestCatalogueId]
const edition = catalogue.title.replace(/^Complete /, "")
const title = `${edition} Catalogue`
const description = "Explore the latest Putt Brothers collection of mini golf, table golf and interactive experiences."

export async function generateMetadata(): Promise<Metadata> {
  const url = catalogueUrl((await headers()).get("host"))
  const cover = catalogue.pages[0]["900"]
  return {
    title,
    description,
    alternates: { canonical: catalogueUrl(null) },
    openGraph: {
      title: `Putt Brothers ${title}`,
      description,
      type: "website",
      url,
      images: [{
        url: new URL(cover.src, url).href, width: cover.width, height: cover.height,
        alt: `Putt Brothers ${title} cover`,
      }],
    },
  }
}

export default async function CatalogPage() {
  const url = catalogueUrl((await headers()).get("host"))
  return <CatalogueReader edition={edition} url={url} />
}
