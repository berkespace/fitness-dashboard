import { LineChart } from "lucide-react"
import { ComingSoon } from "@/components/dashboard/coming-soon"

export default function ProgressPage() {
  return (
    <ComingSoon
      icon={LineChart}
      title="Progress"
      description="Vücut ölçümlerini, su tüketimini, kalp atışını zaman içinde izle."
      features={[
        "Hızlı ölçüm girişi (kilo, kalp atışı, su, blood cells)",
        "Tartı trendi (son 90 gün)",
        "Hydration trendi",
        "Heart rate trendi",
        "Hedefe yaklaşma yüzdesi",
        "CSV / pdf export (ileride)",
      ]}
    />
  )
}
