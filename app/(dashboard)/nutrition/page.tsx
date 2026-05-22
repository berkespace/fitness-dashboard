import { Apple } from "lucide-react"
import { ComingSoon } from "@/components/dashboard/coming-soon"

export default function NutritionPage() {
  return (
    <ComingSoon
      icon={Apple}
      title="Nutrition"
      description="Yediklerini ekle, kalori ve makro dağılımını günlük takip et."
      features={[
        "Öğün öğün yemek girişi (breakfast/lunch/dinner/snack)",
        "Yemek aramayla hızlı ekleme",
        "Yeni yemek tanımlama (per 100g makro)",
        "Günlük kalori + protein/karb/yağ özeti",
        "Hedeflere göre progress bar'lar",
        "Geçmiş günlerin özeti",
      ]}
    />
  )
}
