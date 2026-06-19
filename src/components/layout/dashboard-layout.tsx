"use client"
import React from "react"
import { Sidebar } from "./sidebar"
import { Header } from "./header"
import { AuthProvider } from "@/lib/auth-context"
import { AppProvider } from "@/lib/app-context"
import { QueryProvider } from "@/lib/query-provider"
import { TooltipProvider } from "@/components/ui/tooltip"

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <TooltipProvider>
      <AuthProvider>
        <AppProvider>
          <QueryProvider>
            <div className="flex h-screen bg-gray-50">
              <Sidebar />
              <div className="flex-1 flex flex-col overflow-hidden">
                <Header />
                <main className="flex-1 overflow-y-auto p-4 lg:p-6">
                  {children}
                </main>
              </div>
            </div>
          </QueryProvider>
        </AppProvider>
      </AuthProvider>
    </TooltipProvider>
  )
}
