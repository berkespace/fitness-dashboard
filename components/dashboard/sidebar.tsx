"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  Activity,
  Apple,
  Brush,
  Disc3,
  Dumbbell,
  HelpCircle,
  LayoutGrid,
  Pencil,
  Pill,
  Plus,
} from "lucide-react"
import { cn } from "@/lib/utils"

const mainItems = [
  { href: "/", label: "Dashboard", icon: LayoutGrid },
  { href: "/workouts", label: "Workouts", icon: Dumbbell },
  { href: "/nutrition", label: "Nutrition", icon: Apple },
  { href: "/supplements", label: "Supplements", icon: Pill },
  { href: "/progress", label: "Progress", icon: Activity },
]

const supportItems = [
  { href: "/settings", label: "Settings", icon: Disc3 },
  { href: "/settings#appearance", label: "Appearance", icon: Brush },
  { href: "/settings#support", label: "Support", icon: HelpCircle },
]

export function Sidebar({
  displayName,
  email,
}: {
  displayName: string
  email: string
}) {
  const pathname = usePathname()
  const handle =
    "@" +
    (email.split("@")[0] || displayName.toLowerCase().replace(/\s+/g, ""))

  return (
    <aside className="hidden h-svh w-[260px] shrink-0 flex-col bg-zinc-950 px-4 py-5 md:flex">
      <div className="flex items-center gap-3 rounded-2xl bg-zinc-900 p-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-amber-300 via-rose-400 to-pink-500 text-base font-semibold text-zinc-950">
          {displayName.slice(0, 1).toUpperCase()}
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-zinc-50">
            {displayName}
          </p>
          <div className="mt-0.5 flex items-center gap-1.5">
            <span className="truncate text-xs text-zinc-500">{handle}</span>
            <span className="shrink-0 rounded-full bg-zinc-50 px-2 py-0.5 text-[10px] font-semibold text-zinc-900">
              Pro
            </span>
          </div>
        </div>
      </div>

      <div className="mb-3 mt-7 flex items-center justify-between px-2">
        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-500">
          Main menu
        </p>
        <Pencil className="h-3.5 w-3.5 text-zinc-500" />
      </div>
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
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-zinc-900 text-zinc-50 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.04)]"
                  : "text-zinc-400 hover:bg-zinc-900/50 hover:text-zinc-100"
              )}
            >
              <Icon
                className={cn(
                  "h-[18px] w-[18px]",
                  active ? "text-zinc-50" : "text-zinc-500"
                )}
              />
              <span>{item.label}</span>
            </Link>
          )
        })}
      </nav>

      <p className="mb-3 mt-7 px-2 text-xs text-zinc-500">Settings &amp; Help</p>
      <nav className="flex flex-col gap-1">
        {supportItems.map((item) => {
          const Icon = item.icon
          return (
            <Link
              key={item.label}
              href={item.href}
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-zinc-400 transition-colors hover:bg-zinc-900/50 hover:text-zinc-100"
            >
              <Icon className="h-[18px] w-[18px] text-zinc-500" />
              <span>{item.label}</span>
            </Link>
          )
        })}
      </nav>

      <div className="mt-auto rounded-2xl bg-zinc-900/70 p-5 text-center">
        <div className="flex -space-x-3 justify-center">
          <div className="h-10 w-10 rounded-full bg-gradient-to-br from-violet-400 to-fuchsia-500 ring-[3px] ring-zinc-950" />
          <div className="h-10 w-10 rounded-full bg-gradient-to-br from-amber-300 to-rose-500 ring-[3px] ring-zinc-950" />
          <button
            type="button"
            aria-label="Join community"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-zinc-50 text-zinc-900 ring-[3px] ring-zinc-950 hover:bg-white"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
        <p className="mt-4 text-xs leading-snug text-zinc-300">
          Join the community and
          <br />
          find out more
        </p>
      </div>
    </aside>
  )
}
