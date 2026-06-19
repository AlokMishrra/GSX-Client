import type { Metadata } from "next"
import { DashboardLayout } from "@/components/layout/dashboard-layout"

export const metadata: Metadata = {
  title: "GSX Client Hub | Global ServiceX",
  description: "Client Success & Project Management Portal",
}

export default function DashboardRootLayout({ children }: { children: React.ReactNode }) {
  return <DashboardLayout>{children}</DashboardLayout>
}
