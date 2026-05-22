import { Settings } from "lucide-react"
import { ComingSoon } from "@/components/dashboard/coming-soon"

export default function SettingsPage() {
  return (
    <ComingSoon
      icon={Settings}
      title="Settings"
      description="Profilini, hedeflerini ve uygulama tercihlerini yönet."
      features={[
        "Profil: isim, boy, hedef kilo",
        "Günlük kalori / su / protein / karb / yağ hedefleri",
        "Tema (dark / light / system)",
        "Bildirim tercihleri",
        "Parola değiştir",
        "Hesabı sil",
      ]}
    />
  )
}
