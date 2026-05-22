"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  Dumbbell,
  Apple,
  Pill,
  LineChart,
  Settings,
  LifeBuoy,
  Sparkles,
  Bell,
} from "lucide-react"
import { cn } from "@/lib/utils"

const mainItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/workouts", label: "Workouts", icon: Dumbbell },
  { href: "/nutrition", label: "Nutrition", icon: Apple },
  { href: "/supplements", label: "Supplements", icon: Pill },
  { href: "/progress", label: "Progress", icon: LineChart },
]

const supportItems = [
  { href: "/settings", label: "Settings", icon: Settings },
  { href: "/settings#appearance", label: "Appearance", icon: Sparkles },
  { href: "/settings#notifications", label: "Notifications", icon: Bell },
  { href: "/settings#support", label: "Support", icon: LifeBuoy },
]

export function Sidebar({ displayName }: { displayName: string }) {
  const pathname = usePathname()

  return (
    <aside className="hidden h-svh w-64 shrink-0 flex-col border-r border-zinc-900 bg-zinc-950 px-4 py-6 md:flex">
      <div className="mb-8 flex items-center gap-3 px-2">
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-zinc-900 ring-1 ring-zinc-800">
          <div className="h-7 w-7 rounded-full bg-gradient-to-br from-lime-300 to-emerald-500" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-zinc-100">
            {displayName}
          </p>
          <p className="truncate text-xs text-zinc-500">Premium member</p>
        </div>
      </div>

      <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-widest text-zinc-600">
        Main menu
      </p>
      <nav className="flex flex-col gap-1">
        {mainItems.map((item) => {
          const Icon = item.icon
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href)
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "group flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors",
                active
                  ? "bg-zinc-900 text-zinc-50 ring-1 ring-zinc-800"
                  : "text-zinc-400 hover:bg-zinc-900/60 hover:text-zinc-100"
              )}
            >
              <Icon
                className={cn(
                  "h-4 w-4",
                  active ? "text-lime-400" : "text-zinc-500"
                )}
              />
              {item.label}
            </Link>
          )
        })}
      </nav>

      <p className="mb-2 mt-8 px-3 text-[10px] font-semibold uppercase tracking-widest text-zinc-600">
        Settings & Help
      </p>
      <nav className="flex flex-col gap-1">
        {supportItems.map((item) => {
          const Icon = item.icon
          return (
            <Link
              key={item.label}
              href={item.href}
              className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-zinc-400 transition-colors hover:bg-zinc-900/60 hover:text-zinc-100"
            >
              <Icon className="h-4 w-4 text-zinc-500" />
              {item.label}
            </Link>
          )
        })}
      </nav>

      <div className="mt-auto rounded-2xl border border-zinc-800 bg-gradient-to-br from-zinc-900 to-zinc-950 p-4">
        <div className="mb-3 h-10 w-10 rounded-full bg-gradient-to-br from-lime-300 to-emerald-600" />
        <p className="text-sm font-medium text-zinc-100">
          Join the community
        </p>
        <p className="mt-1 text-xs text-zinc-500">
          Diğer üyelerle motivasyonunu paylaş.
        </p>
      </div>
    </aside>
  )
}
