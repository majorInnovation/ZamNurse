"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  BookOpen,
  Download,
  FileText,
  Home,
  LogOut,
  Search,
  Settings,
  Star,
  User,
  FileUp,
  BadgeDollarSign,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useAuth } from "@/lib/auth-context"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"

// Defines the structure for student-facing navigation items
const studentNavigation = [
  { name: "Dashboard", href: "/dashboard", icon: Home },
  { name: "Browse", href: "/dashboard/browse", icon: Search },
  { name: "My Downloads", href: "/dashboard/downloads", icon: Download },
  { name: "Saved", href: "/dashboard/saved", icon: Star },
]

// Defines the structure for seller-facing navigation items
const sellerNavigation = [
  { name: "Seller Dashboard", href: "/dashboard/seller", icon: BadgeDollarSign },
  { name: "Submit Material", href: "/dashboard/submit", icon: FileUp },
  { name: "My Submissions", href: "/dashboard/seller/submissions", icon: FileText },
]

// Defines the structure for user profile and settings navigation
const userNavigation = [
  { name: "Profile", href: "/dashboard/profile", icon: User },
  { name: "Settings", href: "/dashboard/settings", icon: Settings },
]

export function Sidebar() {
  const pathname = usePathname()
  const { user, logout } = useAuth()

  // Helper function to render a list of navigation links
  const renderNavLinks = (links: { name: string; href: string; icon: React.ElementType }[]) => {
    return links.map((item) => {
      const isActive = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href))
      return (
        <Link
          key={item.name}
          href={item.href}
          className={cn(
            "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
            isActive
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:bg-muted hover:text-foreground",
          )}
        >
          <item.icon className="h-5 w-5" />
          {item.name}
        </Link>
      )
    })
  }

  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r bg-card lg:flex">
      <div className="flex h-16 shrink-0 items-center gap-2 border-b px-6">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
          <BookOpen className="h-5 w-5 text-primary-foreground" />
        </div>
        <span className="text-xl font-bold">Zam Nurse</span>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        <nav className="flex flex-col gap-4">
          {/* Student navigation section */}
          <div className="space-y-1">
            <h4 className="px-3 py-1 text-xs font-semibold text-muted-foreground/80">Student</h4>
            {renderNavLinks(studentNavigation)}
          </div>

          {/* Seller navigation section */}
          <div className="space-y-1">
            <h4 className="px-3 py-1 text-xs font-semibold text-muted-foreground/80">Selling</h4>
            {renderNavLinks(sellerNavigation)}
          </div>

          {/* User profile navigation section */}
          <div className="space-y-1">
            <h4 className="px-3 py-1 text-xs font-semibold text-muted-foreground/80">Account</h4>
            {renderNavLinks(userNavigation)}
          </div>
        </nav>
      </div>

      <div className="border-t p-4">
        {user?.subscriptionStatus === "active" ? (
          <div className="mb-4 rounded-lg bg-primary/10 p-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-primary">Pro Subscriber</span>
              <Badge variant="secondary" className="text-xs">
                {user.subscriptionPlan}
              </Badge>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">Expires: {user.subscriptionExpiry}</p>
          </div>
        ) : (
          <Link href="/subscribe">
            <div className="mb-4 rounded-lg border border-dashed border-primary/50 p-3 text-center transition-colors hover:bg-primary/5">
              <FileText className="mx-auto mb-1 h-5 w-5 text-primary" />
              <p className="text-xs font-medium">Subscribe Now</p>
              <p className="text-xs text-muted-foreground">Get unlimited access</p>
            </div>
          </Link>
        )}

        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-sm font-medium text-primary">
            {user?.name?.charAt(0) || "U"}
          </div>
          <div className="flex-1 truncate">
            <p className="truncate text-sm font-medium">{user?.name}</p>
            <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
          </div>
          <Button variant="ghost" size="icon" onClick={logout} className="shrink-0">
            <LogOut className="h-4 w-4" />
            <span className="sr-only">Log out</span>
          </Button>
        </div>
      </div>
    </aside>
  )
}
