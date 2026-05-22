import { Dumbbell } from "lucide-react"
import { ComingSoon } from "@/components/dashboard/coming-soon"

export default function WorkoutsPage() {
  return (
    <ComingSoon
      icon={Dumbbell}
      title="Workouts"
      description="Antrenman programlarını oluştur, geçmiş antrenmanlarını ve set/rep kayıtlarını takip et."
      features={[
        "Program oluşturma (ABS, Beginner Gym, vs.)",
        "Egzersiz seçimi + hedef set / rep",
        "Antrenman sırasında set kaydı",
        "Geçmiş log tablosu",
        "Egzersiz bazında progress grafiği",
        "Bugün için planlanan antrenmanlar",
      ]}
    />
  )
}
