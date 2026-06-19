"use client"
import React, { useState, useCallback, useSyncExternalStore } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { cn } from "@/lib/utils"
import { useAuth } from "@/lib/auth-context"
import { NAV_ITEMS } from "@/lib/constants"
import { getInitials } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import {
  LayoutDashboard, FolderKanban, Flag, CheckSquare, CheckCircle,
  CreditCard, FileText, FolderOpen, BarChart3, MessageSquare, Video,
  HeadphonesIcon, Package, Settings, Users, ChevronLeft,
  ChevronRight, LogOut, Menu, X
} from "lucide-react"

const iconMap: Record<string, React.ElementType> = {
  LayoutDashboard, FolderKanban, Flag, CheckSquare, CheckCircle,
  CreditCard, FileText, FolderOpen, BarChart3, MessageSquare, Video,
  HeadphonesIcon, Package, Settings, Users,
}

interface NavItem {
  label: string
  href: string
  icon: string
}

function SidebarContent({ collapsed, navItems, pathname, user, onNavigate, onCollapse, onLogout }: {
  collapsed: boolean
  navItems: NavItem[]
  pathname: string
  user: { name: string; role?: string } | null
  onNavigate: () => void
  onCollapse: () => void
  onLogout: () => void
}) {
  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between p-4">
        <Link href="/" className="flex items-center gap-3">
          <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">GSX</span>
          </div>
          {!collapsed && (
            <div>
              <h1 className="text-white font-bold text-sm leading-tight">Global ServiceX</h1>
              <p className="text-blue-200 text-[10px]">Client Portal</p>
            </div>
          )}
        </Link>
        <button
          onClick={onCollapse}
          className="text-blue-200 hover:text-white hidden lg:flex"
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      <Separator className="bg-blue-700/50" />

      <ScrollArea className="flex-1 px-3 py-4">
        <nav className="space-y-1">
          {navItems.map((item: NavItem) => {
            const Icon = iconMap[item.icon] || LayoutDashboard
            const isActive = pathname === item.href || pathname.startsWith(item.href + "/")
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all",
                  isActive
                    ? "bg-white/15 text-white"
                    : "text-blue-100 hover:bg-white/10 hover:text-white"
                )}
              >
                <Icon size={18} />
                {!collapsed && <span>{item.label}</span>}
              </Link>
            )
          })}
        </nav>
      </ScrollArea>

      <Separator className="bg-blue-700/50" />

      <div className="p-4">
        <div className={cn("flex items-center gap-3", collapsed && "justify-center")}>
          <Avatar className="h-9 w-9 border-2 border-blue-400">
            <AvatarFallback className="bg-blue-600 text-white text-xs">
              {user ? getInitials(user.name) : "U"}
            </AvatarFallback>
          </Avatar>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-white text-sm font-medium truncate">{user?.name}</p>
              <p className="text-blue-200 text-xs truncate">{user?.role?.replace("_", " ")}</p>
            </div>
          )}
          {!collapsed && (
            <Button
              variant="ghost"
              size="icon"
              onClick={onLogout}
              className="text-blue-200 hover:text-white hover:bg-white/10 h-8 w-8"
            >
              <LogOut size={16} />
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const pathname = usePathname()
  const router = useRouter()
  const { user, logout } = useAuth()

  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  )

  const allNavItems = NAV_ITEMS as unknown as Record<string, NavItem[]>
  const navItems: NavItem[] = user ? (allNavItems[user.role] || []) : []

  const handleNavigate = useCallback(() => setMobileOpen(false), [])
  const handleCollapse = useCallback(() => setCollapsed(c => !c), [])
  const handleLogout = useCallback(() => {
    logout()
    router.push("/login")
  }, [logout, router])

  if (!mounted) return null

  return (
    <>
      <button
        onClick={() => setMobileOpen(true)}
        className="fixed top-4 left-4 z-50 lg:hidden bg-white rounded-lg shadow-md p-2"
      >
        <Menu size={20} />
      </button>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <div className="fixed left-0 top-0 h-full w-72 bg-slate-800 z-50">
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute top-4 right-4 text-white"
            >
              <X size={20} />
            </button>
            <SidebarContent
              collapsed={false}
              navItems={navItems}
              pathname={pathname}
              user={user}
              onNavigate={handleNavigate}
              onCollapse={handleCollapse}
              onLogout={handleLogout}
            />
          </div>
        </div>
      )}

      <aside
        className={cn(
          "hidden lg:flex flex-col bg-slate-800 h-screen sticky top-0 transition-all duration-300",
          collapsed ? "w-[72px]" : "w-64"
        )}
      >
        <SidebarContent
          collapsed={collapsed}
          navItems={navItems}
          pathname={pathname}
          user={user}
          onNavigate={handleNavigate}
          onCollapse={handleCollapse}
          onLogout={handleLogout}
        />
      </aside>
    </>
  )
}
