import { Bell, Search } from "lucide-react"
import { signOut } from "@/app/(auth)/actions"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

function greeting() {
  const h = new Date().getHours()
  if (h < 6) return "Good night"
  if (h < 12) return "Good morning"
  if (h < 18) return "Good afternoon"
  return "Good evening"
}

export function Topbar({
  displayName,
  email,
}: {
  displayName: string
  email: string
}) {
  return (
    <header className="flex flex-col gap-4 border-b border-zinc-900 bg-zinc-950/70 px-6 py-5 backdrop-blur md:flex-row md:items-center md:justify-between">
      <div>
        <p className="text-xs text-zinc-500">{greeting()},</p>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-50">
          Welcome Back, {displayName}!
        </h1>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative hidden sm:block">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input
            type="search"
            placeholder="Search..."
            className="h-10 w-64 rounded-xl border border-zinc-800 bg-zinc-900 pl-9 pr-3 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-lime-400/40"
          />
        </div>

        <button
          type="button"
          aria-label="Notifications"
          className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900 text-zinc-300 hover:bg-zinc-800"
        >
          <Bell className="h-4 w-4" />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-lime-400" />
        </button>

        <DropdownMenu>
          <DropdownMenuTrigger className="flex h-10 items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900 px-2 pr-3 text-sm text-zinc-100 hover:bg-zinc-800 focus:outline-none">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-lime-300 to-emerald-600 text-xs font-semibold text-zinc-950">
              {displayName.slice(0, 1).toUpperCase()}
            </span>
            <span className="hidden md:inline">{displayName}</span>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="w-56 border-zinc-800 bg-zinc-900 text-zinc-100"
          >
            <DropdownMenuLabel className="text-zinc-400">
              {email}
            </DropdownMenuLabel>
            <DropdownMenuSeparator className="bg-zinc-800" />
            <DropdownMenuItem
              render={<a href="/settings">Settings</a>}
            />
            <DropdownMenuSeparator className="bg-zinc-800" />
            <form action={signOut}>
              <DropdownMenuItem
                render={
                  <button type="submit" className="w-full text-left">
                    Çıkış yap
                  </button>
                }
              />
            </form>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
