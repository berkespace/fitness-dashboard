import { Pill } from "lucide-react"
import { ComingSoon } from "@/components/dashboard/coming-soon"

export default function SupplementsPage() {
  return (
    <ComingSoon
      icon={Pill}
      title="Supplements"
      description="Vitamin ve takviyelerini, dozajlarını ve günlük alımlarını yönet."
      features={[
        "Aktif takviyeler listesi",
        "Çoklu saatte hatırlatma (örn. sabah + akşam)",
        "Bugün alındı/alınmadı tik kutusu",
        "Geçmiş alım takvimi / heatmap",
        "Takviye notları (örn. yemekle birlikte)",
      ]}
    />
  )
}
