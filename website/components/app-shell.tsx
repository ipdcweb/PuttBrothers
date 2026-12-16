"use client"

import type React from "react"
import { usePathname } from "next/navigation"
import ScrollToTop from "@/components/scroll-to-top"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { ScrollToTopOnRouteChange } from "@/components/scroll-to-top-on-route-change"
import { FloatingEnquiry } from "@/components/floating-enquiry"

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const isPlannerRoute = pathname?.startsWith("/layout-planner")

  if (isPlannerRoute || pathname === "/catalog" || pathname === "/catalog/") {
    return <>{children}</>
  }

  return (
    <>
      <ScrollToTopOnRouteChange />
      <Header />
      {children}
      <Footer />
      <FloatingEnquiry key={pathname ?? "/"} pathname={pathname ?? "/"} />
      <ScrollToTop />
    </>
  )
}
