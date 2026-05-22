# Fitness Dashboard

Kişisel kullanım için fitness, beslenme ve antrenman takip paneli. Next.js 16 (App Router) + TypeScript + Tailwind CSS + shadcn/ui + Supabase.

![Stack](https://img.shields.io/badge/Next.js-16-black) ![TS](https://img.shields.io/badge/TypeScript-5-blue) ![Supabase](https://img.shields.io/badge/Supabase-Auth%20%2B%20Postgres-3ecf8e)

## Özellikler (Faz 1+2)

- 🔐 Email + parola auth (Supabase Auth + RLS)
- 📊 Dashboard: ağırlık, kalp atışı, hidrasyon, blood cells stat'leri
- 🍽 Kalori donut'u + makro dağılımı (carbs / protein / fat)
- 💓 Heart rate trend grafiği
- 🎯 Bugünkü antrenman programları
- 📅 Önümüzdeki 7 günün önerilen aktivite tablosu
- 🌙 Dark tema (varsayılan)

> Workouts, Nutrition, Supplements, Progress ve Settings sayfaları için form + server action katmanı sonraki güncellemede aktif olacak. Şu an placeholder ekran var.

---

## Kurulum

### 1) Bağımlılıkları yükle

```bash
npm install
```

### 2) Supabase projesi oluştur

1. [supabase.com/dashboard](https://supabase.com/dashboard) → **New project**
2. Region: en yakın olanı seç (Frankfurt veya Stockholm AB için iyi)
3. Database password'ünü kaydet (sonra Settings → Database'ten alabilirsin)
4. Proje hazır olduğunda **Project Settings → API** sekmesine git
5. **Project URL** ve **anon public** key'i kopyala

### 3) `.env.local` oluştur

Proje kökünde `.env.local` dosyası aç (`.env.local.example`'i baz alabilirsin):

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR-ANON-KEY
```

### 4) Database şemasını yükle

1. Supabase Dashboard → **SQL Editor** → **New query**
2. `supabase/migrations/001_init.sql` dosyasının içeriğini kopyala-yapıştır
3. **Run** tuşuna bas
4. Bu çalıştırma:
   - Tüm tabloları (`profiles`, `body_metrics`, `exercises`, `workout_programs`, ...) oluşturur
   - Row Level Security (RLS) policy'lerini ekler — her kullanıcı yalnız kendi verisini görür
   - `auth.users` → `profiles` otomatik insert trigger'ı kurar
   - Sistem-default egzersizler ve gıdaları seed'ler

### 5) Auth ayarları

Supabase Dashboard → **Authentication → Providers → Email**:

- **Enable email signups:** açık olsun (ilk kayıt için)
- **Confirm email:** istersen kapatabilirsin (development için daha rahat). Açık bırakırsan ilk register sonrası mailine link gelir.

> **Test için email doğrulamayı atlamak istersen**: Authentication → Users → ilgili user'ı seç → "Confirm email" butonuna bas.

### 6) Geliştirme sunucusunu başlat

```bash
npm run dev
```

http://localhost:3000 → Otomatik `/login`'e yönlenir. `/register`'dan hesap aç, dashboard hazır.

---

## Mimari

```
app/
├── (auth)/              # /login, /register, server actions
├── (dashboard)/         # Korumalı sayfalar — middleware redirect
│   ├── layout.tsx       # Sidebar + Topbar
│   ├── page.tsx         # Ana dashboard
│   ├── workouts/, nutrition/, supplements/, progress/, settings/
└── layout.tsx           # Root: font, theme, toaster

components/
├── ui/                  # shadcn/ui primitives
└── dashboard/           # Sidebar, Topbar, StatCard, CalorieDonut, ...

lib/
├── supabase/            # Browser/server client + middleware helper
├── db/                  # Read query fonksiyonları (RSC'lerde çağrılır)
└── utils.ts             # cn()

supabase/migrations/001_init.sql   # Tüm schema + RLS
middleware.ts                       # Session refresh + auth guard
```

### Veri akışı

- **Server components** veri çekme için `lib/db/*.ts`'i kullanır (cookies'ten supabase client kurar)
- **Server actions** (`app/(auth)/actions.ts`) auth ve mutation için
- **Middleware** (`middleware.ts`) her istekte session'ı yeniler ve korumalı route'lara erişimi kontrol eder
- **RLS** ile her sorgu otomatik `user_id = auth.uid()` filtresine takılır

---

## Komutlar

```bash
npm run dev      # Geliştirme sunucusu
npm run build    # Prod build
npm run start    # Prod sunucu
npm run lint     # ESLint
```

---

## Deployment (Vercel)

1. Bu repo'yu Vercel'e import et
2. Environment variables ekle: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`
3. Deploy

---

## Sonraki adımlar

- [ ] Workouts: program oluşturma + log formu
- [ ] Nutrition: yemek arama + makro hesaplama
- [ ] Supplements: günlük tik + heatmap
- [ ] Progress: ölçüm girişi + trend grafikleri
- [ ] Settings: profil + tema toggle + parola değiştir
- [ ] Mobil responsive iyileştirmeleri
- [ ] PWA / offline cache
