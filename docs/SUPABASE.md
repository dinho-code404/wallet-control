# Hamyon — Supabase sozlash (avtomatik qurilmalararo sinxronizatsiya)

Ilova ikki rejimda ishlaydi:

- **Lokal rejim** (env kalitlarsiz): ma’lumotlar faqat shu brauzerda (localStorage).
- **Cloud rejim** (Supabase kalitlari bor): foydalanuvchi email/parol (yoki Google)
  bilan kiradi, ma’lumotlar `user_finance` jadvaliga sinxronlanadi va barcha
  qurilmalarda bir xil ko‘rinadi (Realtime orqali jonli yangilanadi).

## 1. Supabase loyiha yarating

1. [supabase.com](https://supabase.com) da hisob yarating → **New project**.
2. Loyiha tayyor bo‘lgach: **Settings → API** bo‘limidan oling:
   - `Project URL` → `VITE_SUPABASE_URL`
   - `anon public` kalit → `VITE_SUPABASE_ANON_KEY`

## 2. Bazani tayyorlang

**SQL Editor → New query** → `supabase/schema.sql` faylidagi SQL’ni qo‘yib **Run** bosing.
Bu `user_finance` jadvali, RLS siyosatlari (har kim faqat o‘z qatorini ko‘radi) va
Realtime’ni yoqadi.

## 3. Auth sozlamalari

**Authentication → Providers:**

- **Email**: yoqing. Mahsulotga chiqishda *Confirm email*’ni o‘chirib qo‘yish qulay
  (aks holda foydalanuvchi xatni tasdiqlamaguncha kirish bo‘lmaydi — ilova buni
  “Tasdiqlash havolasi yuborildi” deb ko‘rsatadi).
- **Google**: quyidagi 5-bobga qarang (alohida Google Cloud sozlash kerak).

## 4.1 Google bilan kirish (OAuth)

Ilovadagi **Google** tugmasi Supabase OAuth oqimini boshlaydi
(`redirectTo = <sayt-origin>/login`). Ikkala tomonda sozlash kerak:

### A. Google Cloud’da OAuth client yarating

1. [Google Cloud Console](https://console.cloud.google.com/apis/credentials) →
   loyihani tanlang yoki yangisini yarating (masalan `hamyon`).
2. **APIs & Services → OAuth consent screen**: External turi, ilova nomi `Hamyon`,
   support email — keyinroq ham o‘zgartirsa bo‘ladi. (Publish qilmasdan ham
   o‘z hisobingiz bilan ishlaydi.)
3. **Credentials → Create Credentials → OAuth client ID → Web application**:
   - **Authorized JavaScript origins**:
     - `http://localhost:5173`
     - `http://127.0.0.1:5173`
     - `http://192.168.11.87:5173` (telefon LAN test uchun; IP o‘zgarsa yangilang)
     - `https://<netlify-domeningiz>` (prod)
   - **Authorized redirect URI** (faqat bitta, aynan shu):
     - `https://iuauayranxmenltvhuwt.supabase.co/auth/v1/callback`
4. Yaratilgach **Client ID** va **Client Secret** chiqadi.

### B. Supabase’da Google provayderni yoqing

**Authentication → Providers → Google** → Enable → Client ID va Secret’ni joylashtiring
(**Secret’ni faqat shu yerga kiriting** — uni chatga, frontend’ga yozmang).

### C. Redirect URL’larni ruxsat bering

**Authentication → URL Configuration**:

- **Site URL**: `http://localhost:5173` (prod domeningiz bo‘lsa shuni yozasiz;
  OAuth qaytishi har doim origin’ga bog‘liq, noto‘g‘ri bo‘lsa Site URL’ga tushadi)
- **Redirect URLs** ro‘yxatiga qo‘shing:
  - `http://localhost:5173/login`
  - `http://127.0.0.1:5173/login`
  - `http://192.168.11.87:5173/login`
  - `https://<netlify-domeningiz>/login`
  - Parol tiklash havolasi uchun ham qo‘shing: `http://localhost:5173/reset-password`,
    `http://127.0.0.1:5173/reset-password`, `http://192.168.11.87:5173/reset-password`,
    `https://<netlify-domeningiz>/reset-password`

Hammasi tayyor bo‘lgach, ilovadagi **Google** tugmasi Google oynasiga olib boradi,
muvaffaqiyatli kirgach `/login` ga qaytib, sessiya ochiladi va ilova sinxronlanadi.

## 4. Kalitlarni joylashtiring

Lokal ishlab chiqish uchun `.env.example` ni `.env` ga nusxalab, kalitlarni yozing:

```
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-public-key
```

Netlify’da: **Site configuration → Environment variables** → shu ikki o‘zgaruvchini
qo‘shing (build’dan oldin), keyin redeploy qiling. Anon kalit public — uni yashirish
shart emas; himoya RLS siyosatlari orqali ta’minlanadi.

## 5. Sinxronizatsiya qanday ishlaydi

- Kirishdan so‘ng ilova cloud’dagi qatorni tortadi: yo‘q bo‘lsa lokal ma’lumotni
  yuklaydi, yangi bo‘lsa uni qo‘llaydi (last-write-wins, `updated_at` bo‘yicha).
- Lokal o‘zgarishlar 0,8 soniya debounce bilan avtomatik yuboriladi.
- Boshqa qurilmadagi o‘zgarish Realtime orqali ~1 soniyada yetib keladi.
- Kirishni istamagan foydalanuvchi login sahifasida **“Hisobsiz davom etish”**ni
  bosib, lokal rejimda qolishi mumkin (tanlov eslab qolinadi).

## Cheklovlar (v1)

- Ziddiyatda yozuvlar birlashtiriladi (union merge): ikki qurilma ham offline
  tahrirlagan bo‘lsa, yozuvlar yo‘qolmaydi; bir xil yozuvda lokal nusxa ustun,
  maqsad summa­larida kattarog‘i olinadi. (O‘chirilgan yozuv ziddiyatda qaytishi mumkin.)
- Faqat bitta jadvalga JSON blob yoziladi — kesimlararo zaxira sifatida
  Sozlamalar → Eksport/Import hamon ishlaydi.

## 6. Admin panel (`/admin`)

Saytda yashirin `/admin` sahifasi bor (menyuda havola yo‘q):

1. **Authentication → Users → Add user**: email `net-4dmin0o0@hamyon.internal`,
   parolingizni kiriting, **Auto Confirm User** ni belgilang.
2. `supabase/schema.sql` dagi oxirgi admin siyosatini SQL Editor’da ishga tushiring
   (faqat shu admin hisob barcha qatorlarni o‘qiy oladi).
3. `/admin` manzilida **username** (emailning @ belgidan oldingi qismi) va parol bilan kiring.

Panelda: umumiy statistika, foydalanuvchilar ro‘yxati (display name, email, oxirgi
faollik) va tanlangan foydalanuvchining preview’si (balans, kirim/chiqim, kategoriyalar,
oylik grafik, maqsadlar, byudjetlar, tag’lar, oxirgi operatsiyalar).

Xavfsizlik: parol kodda yo‘q — Supabase Auth tekshiradi. Bu parolni hech kimga
yubormang; kerak bo‘lsa Authentication → Users dan almashtiring.
