import Link from "next/link"
import { Dumbbell } from "lucide-react"
import { RegisterForm } from "./register-form"

export default function RegisterPage() {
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
          <h1 className="text-lg font-semibold">Hesap oluştur</h1>
        </div>
      </div>

      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6 backdrop-blur">
        <h2 className="text-xl font-semibold text-zinc-50">Kayıt ol</h2>
        <p className="mt-1 text-sm text-zinc-400">
          Yeni bir hesap aç, gelişimini takibe başla.
        </p>

        <div className="mt-6">
          <RegisterForm />
        </div>

        <p className="mt-6 text-center text-sm text-zinc-400">
          Zaten hesabın var mı?{" "}
          <Link
            href="/login"
            className="font-medium text-lime-400 hover:text-lime-300"
          >
            Giriş yap
          </Link>
        </p>
      </div>
    </div>
  )
}
