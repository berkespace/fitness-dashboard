"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"

export type AuthResult =
  | { ok: true }
  | { ok: false; error: string }

export async function signIn(formData: FormData): Promise<AuthResult> {
  const email = String(formData.get("email") || "").trim()
  const password = String(formData.get("password") || "")

  if (!email || !password) {
    return { ok: false, error: "Email ve parola zorunlu." }
  }

  const supabase = await createClient()
  const { error } = await supabase.auth.signInWithPassword({ email, password })

  if (error) {
    return { ok: false, error: error.message }
  }

  revalidatePath("/", "layout")
  redirect("/")
}

export async function signUp(formData: FormData): Promise<AuthResult> {
  const email = String(formData.get("email") || "").trim()
  const password = String(formData.get("password") || "")
  const displayName = String(formData.get("displayName") || "").trim()

  if (!email || !password) {
    return { ok: false, error: "Email ve parola zorunlu." }
  }
  if (password.length < 6) {
    return { ok: false, error: "Parola en az 6 karakter olmalı." }
  }

  const supabase = await createClient()
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { display_name: displayName || email.split("@")[0] },
    },
  })

  if (error) {
    return { ok: false, error: error.message }
  }

  // Email confirmation gerekiyorsa session boş olur
  if (!data.session) {
    return {
      ok: false,
      error:
        "Hesap oluşturuldu. Mailine gelen doğrulama linkine tıkla, sonra giriş yap.",
    }
  }

  revalidatePath("/", "layout")
  redirect("/")
}

export async function signOut() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect("/login")
}
