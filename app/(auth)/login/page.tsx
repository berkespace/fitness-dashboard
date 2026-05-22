import Link from "next/link"
import { Dumbbell } from "lucide-react"
import { LoginForm } from "./login-form"

export default function LoginPage() {
  return (
    <div className="w-full max-w-md">
      <div className="mb-8 flex items-center gap-3 text-zinc-50">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-lime-400 text-zinc-950">
          <Dumbbell className="h-5 w-5" />
        </div>
        <div>
          <p className="text-xs uppercase tracking-widest text-zinc-400">
            Fitness Dashboard
          </p>
          <h1 className="text-lg font-semibold">Welcome back</h1>
        </div>
      </div>

      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6 backdrop-blur">
        <h2 className="text-xl font-semibold text-zinc-50">Giriş yap</h2>
        <p className="mt-1 text-sm text-zinc-400">
          Hesabına gir ve antrenmanına devam et.
        </p>

        <div className="mt-6">
          <LoginForm />
        </div>

        <p className="mt-6 text-center text-sm text-zinc-400">
          Hesabın yok mu?{" "}
          <Link
            href="/register"
            className="font-medium text-lime-400 hover:text-lime-300"
          >
            Kayıt ol
          </Link>
        </p>
      </div>
    </div>
  )
}
