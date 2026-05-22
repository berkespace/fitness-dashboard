import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Sidebar } from "@/components/dashboard/sidebar"
import { Topbar } from "@/components/dashboard/topbar"

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name")
    .eq("id", user.id)
    .maybeSingle()

  const displayName =
    profile?.display_name || user.email?.split("@")[0] || "Athlete"

  return (
    <div className="flex min-h-svh bg-zinc-950 text-zinc-100">
      <Sidebar displayName={displayName} email={user.email ?? ""} />
      <div className="flex min-h-svh flex-1 flex-col">
        <Topbar displayName={displayName} email={user.email ?? ""} />
        <main className="flex-1 overflow-x-hidden p-6">{children}</main>
      </div>
    </div>
  )
}
