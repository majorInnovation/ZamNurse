"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  Download,
  FileText,
  Home,
  LogOut,
  Menu,
  Search,
  Star,
  User,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useAuth } from "@/lib/auth-context"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"

const mainNavigation = [
  { name: "Home", href: "/dashboard", icon: Home },
  { name: "Browse", href: "/dashboard/browse", icon: Search },
  { name: "Downloads", href: "/dashboard/downloads", icon: Download },
  { name: "Saved", href: "/dashboard/saved", icon: Star },
]

export function MobileNav() {
  const pathname = usePathname()
  const { logout } = useAuth()
  const router = useRouter()
  const [isSheetOpen, setSheetOpen] = useState(false)

  const handleLogout = async () => {
    await logout()
    router.push("/")
  }

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t bg-card lg:hidden">
      <div className="flex items-center justify-around">
        {mainNavigation.map((item) => {
          const isActive = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href))
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex flex-1 flex-col items-center gap-1 py-3 text-xs",
                isActive ? "text-primary" : "text-muted-foreground",
              )}
            >
              <item.icon className="h-5 w-5" />
              <span>{item.name}</span>
            </Link>
          )
        })}
        <Sheet open={isSheetOpen} onOpenChange={setSheetOpen}>
          <SheetTrigger asChild>
            <button
              className={cn(
                "flex flex-1 flex-col items-center gap-1 py-3 text-xs",
                pathname.startsWith("/dashboard/seller") ||
                  pathname.startsWith("/dashboard/profile")
                  ? "text-primary"
                  : "text-muted-foreground",
              )}
            >
              <Menu className="h-5 w-5" />
              <span>More</span>
            </button>
          </SheetTrigger>
          <SheetContent side="bottom" className="h-auto flex flex-col p-0">
            <SheetHeader className="p-4 border-b">
              <SheetTitle>More</SheetTitle>
            </SheetHeader>
            <div className="p-4">
              <nav className="flex flex-col gap-1">
                <Link
                  href="/dashboard/seller"
                  onClick={() => setSheetOpen(false)}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-base font-medium transition-colors",
                    pathname.startsWith("/dashboard/seller")
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                >
                  <FileText className="h-5 w-5" />
                  Sell
                </Link>
                <Link
                  href="/dashboard/profile"
                  onClick={() => setSheetOpen(false)}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-base font-medium transition-colors",
                    pathname.startsWith("/dashboard/profile")
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                >
                  <User className="h-5 w-5" />
                  Profile
                </Link>
                <Button
                  variant="ghost"
                  onClick={() => {
                    setSheetOpen(false)
                    handleLogout()
                  }}
                  className="w-full justify-start gap-3 rounded-lg px-3 py-2 text-base font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  <LogOut className="h-5 w-5" />
                  Log Out
                </Button>
              </nav>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </nav>
  )
}
