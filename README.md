<div align="center">

# 🌟 Wordingo
### AI Destekli Modern Kelime & Dil Öğrenme Platformu (PWA)

Türk öğrencilerin ve dil öğrenicilerinin İngilizce kelime dağarcığını **Google Gemini AI** desteğiyle kişiselleştiren, **CEFR standartlarında (A1-C2)** seviyelendirilmiş ve akıllı çeldiricili interaktif quizlerle hızla geliştiren modern bir **Progressive Web App (PWA)**.

[![React](https://img.shields.io/badge/React-19.2-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6.2-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-CDN-38B2AC?style=flat-square&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Google Gemini](https://img.shields.io/badge/Google_Gemini-2.5_Flash-4285F4?style=flat-square&logo=google&logoColor=white)](https://ai.google.dev/)
[![Supabase](https://img.shields.io/badge/Supabase-Database_%26_Auth-3ECF8E?style=flat-square&logo=supabase&logoColor=white)](https://supabase.com/)
[![PWA Ready](https://img.shields.io/badge/PWA-Ready_%26_Offline-FF5722?style=flat-square&logo=pwa&logoColor=white)](https://web.dev/progressive-web-apps/)
[![Deploy](https://img.shields.io/badge/GitHub_Actions-Auto_Deploy-2088FF?style=flat-square&logo=githubactions&logoColor=white)](https://github.com/)

</div>

---

## 📌 Projenin Amacı ve Vizyonu

Geleneksel kelime ezberleme araçları statik, sıkıcı ve bağlamdan yoksundur. **Wordingo**, İngilizce öğrenen veya sınavlara (**YDS, YÖKDİL, TOEFL, IELTS**) hazırlanan öğrencilerin pasif kelime bilgilerini kalıcı ve aktif kelime bilgisine dönüştürmeyi amaçlar:

- **Pedagojik Doğruluk:** Kelimeler ve Türkçe karşılıkları CEFR seviyelerine (A1, A2, B1, B2, C1, C2) göre titizlikle dengelenir.
- **Akıllı Çeldiricilerle Gerçekçi Ölçüm:** Quizlerde rastgele kelimeler yerine öğrencinin kavrayışını ve dikkatini ölçen, yapay zeka tarafından bağlama uygun üretilmiş akıllı yanıltıcı şıklar sunulur.
- **Kişiselleştirilmiş Hata Takibi:** Yanlış yapılan kelimeler hafıza havuzunda toplanır; sıfır hatayla tamamlanan desteler ise özel başarı rozetleriyle (⭐) ödüllendirilir.

---

## ✨ Öne Çıkan Özellikler

### 🤖 1. Gemini AI ile Dinamik Deste Oluşturma
- Herhangi bir konu (örn. *"İş Görüşmesi"*, *"Tıp ve Sağlık"*) ve CEFR seviyesi (A1-C2) seçildiğinde **Google Gemini 2.5 Flash** kelimeleri ve Türkçe karşılıklarını saniyeler içinde üretir.
- Excel (XLSX) ile kendi listelerinizi içe aktarabilir, destelerinizi dışa aktarabilirsiniz.

### 🧠 2. Quiz & Kelime Kartları
- **EN ➔ TR** ve **TR ➔ EN** çift yönlü quiz; yapay zekanın ürettiği, aynı kelime türü ve anlam alanından akıllı çeldiriciler.
- Kelime kartlarıyla (flashcard) tekrar; yanlış cevaplanan kelimeler **Hatalı Kelimeler Havuzu**'nda toplanır, kusursuz tamamlanan desteler ⭐ rozetiyle ödüllendirilir.

### ⚔️ 3. 2 Kişilik Canlı Düello
Oda kodu ile arkadaşınla gerçek zamanlı (Supabase Realtime) kelime yarışı. İki mod vardır:
- **Klasik:** Herkes aynı soruları kendi hızında çözer; en çok doğru (eşitlikte en kısa süre) kazanır.
- **Kapışma:** Aynı kelime iki ekrana birden çıkar, **ilk doğru bilen puanı alır**; yanlış cevap veren o tur elenir. Normal turlar sonunda skor eşitse en fazla 5 **"altın gol"** kelimesi sorulur ve ilk puanı alan kazanır. Turun hakemi oda sahibidir.
- Kategori seçimi (Oxford, YDS, İş İngilizcesi, Phrasal Verbs, Günlük Kalıplar, Seyahat, Yazılım) veya kendi destenle oynama, rövanş ve hatalı kelimeleri havuza ekleme.

### 📘 4. Gramer Pratiği (AI)
- Seviye, konu (12 zaman/yapı: Simple Present'tan Conditionals'a) ve cümle türü (olumlu, olumsuz, soru, olumsuz soru) seçilir; Gemini fiil boşluklu cümleler üretir.
- İkinci bir yapay zeka geçişi her sorunun şıklarını doğrular; çeldirici olarak da kabul edilebilen şıklar elenir.
- Seçmeli veya yazarak cevap modu; konu ve cümle türü ipuçları gizlenebilir; sonda doğru ve yanlışlar açıklamalarıyla gösterilir.

### 🎧 5. Okuma & Dinleme (AI)
- Seviye, konu (hazır liste veya serbest metin) ve uzunluk seçilir; Gemini **tek istekte** hikayeyi, önemli kelimeleri ve 4 anlama sorusunu üretir.
- Hikaye cümle cümle seslendirilir ve okunan cümle vurgulanır; oynat/duraklat, cümle atlama, hız (yavaş/normal/hızlı) ve aksan (US/UK) kontrolleri vardır. Metin gizlenerek salt dinleme yapılabilir.
- Beğenilen hikayeler cihaza **kaydedilir** (en fazla 30); tekrar açmak yapay zeka isteği harcamaz.

### 📚 6. Hazır Çalışma Setleri (Çevrimdışı)
- **Düzensiz Fiiller** (91 fiil, V1/V2/V3) ve **Phrasal Verbs** (70 kalıp, örnek cümleli).
- Oxford 3000 (A1-B2), YDS Sık Çıkanlar, İş İngilizcesi, Seyahat, Günlük Kalıplar ve Yazılım & Teknoloji kelime setleri; bilinen kelimeler cihazda işaretlenir.
- Tüm kelimeler tarayıcının İngilizce sesiyle seslendirilir (US/UK aksan seçimi).

### 📅 7. Aktivite Takvimi, Seri ve Günlük Hedef
- Her çalışma oturumu (quiz, kart, gramer, okuma, düello vb.) takvimde güne kaydedilir; aylık toplamlar ve gün detayı görüntülenir.
- Günlük çalışma serisi (streak), toplam çalışma süresi ve ayarlanabilir günlük kelime hedefi.

### 📱 8. PWA, Bulut Senkronizasyonu ve Arayüz
- **PWA:** Ana ekrana eklenir, Workbox ile çevrimdışı açılır, yeni sürüme arka planda otomatik geçer.
- **Supabase:** E-posta/şifre ile giriş; desteler, kelimeler ve profil istatistikleri bulutta eşitlenir.
- Mobil öncelikli responsive tasarım, açık/koyu tema.

> [!NOTE]
> Yapay zeka destekli modüller (deste üretimi, gramer, okuma) Gemini API'sini kullanır. Ücretsiz katmanda günlük istek sınırı düşüktür (yaklaşık 20 istek/gün); sınır dolduğunda uygulama bunu belirten bir mesaj gösterir. Çevrimdışı setler ve kayıtlı hikayeler bu sınırdan etkilenmez.

---

## 🛠️ Teknoloji Yığını

| Alan | Teknolojiler |
| :--- | :--- |
| **Frontend Kütüphanesi** | React 19, TypeScript |
| **Stil & Arayüz** | Tailwind CSS (CDN üzerinden), Lucide React ikonları |
| **Derleme & Paketleme** | Vite 6, vite-plugin-pwa, Workbox |
| **Yapay Zeka (AI)** | Google Gemini 2.5 Flash (`@google/genai`) |
| **Ses** | Web Speech API (`speechSynthesis`), cihazda İngilizce ses yoksa yedek ses akışı |
| **Veritabanı, Auth & Realtime** | Supabase (PostgreSQL, Row Level Security, Auth, Realtime) |
| **CI / CD & Dağıtım** | GitHub Actions, GitHub Pages |

---

## 🚀 Yerel Geliştirme (Local Setup)

### Gereksinimler
- **Node.js** (v18.0.0 veya üzeri)
- **npm** veya **pnpm**
- Geçerli bir **Google Gemini API Key** ([Google AI Studio](https://aistudio.google.com/) üzerinden ücretsiz temin edilebilir)

### 1. Depoyu Klonlayın
```bash
git clone https://github.com/senolsn/Wordingo-React.git
cd Wordingo-React
```

### 2. Bağımlılıkları Yükleyin
```bash
npm install
```

### 3. Ortam Değişkenlerini Tanımlayın
Kök dizindeki `.env.example` dosyasını `.env.local` olarak kopyalayın:
```bash
cp .env.example .env.local
```

`.env.local` içeriğini kendi API anahtarlarınızla düzenleyin:
```env
GEMINI_API_KEY=your_gemini_api_key_here
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key_here
```

### 4. Geliştirme Sunucusunu Başlatın
```bash
npm run dev
```
Uygulama varsayılan olarak `http://localhost:3000` adresinde çalışacaktır. Giriş ve bulut özellikleri için Supabase değişkenlerinin tanımlı olması gerekir; `VITE_SUPABASE_*` verilmezse `lib/supabaseClient.ts` içindeki varsayılan proje kullanılır.

### 5. Üretim Derlemesi (Build)
```bash
npm run build
npm run preview
```

> Windows'ta derlenmiş sürümü hızlıca yerelde açmak için `start-word-app.bat` kullanılabilir (`dist/` klasörünü 1372 portunda sunar).

---

## 📱 PWA Olarak Telefona Yükleme Rehberi

Wordingo, herhangi bir uygulama mağazasına ihtiyaç duymadan doğrudan web tarayıcınızdan telefonunuza kurulabilir:

### 🍎 iOS (iPhone / iPad - Safari)
1. Safari tarayıcısında uygulamayı açın.
2. Ekranın altındaki **Paylaş (Share)** butonuna tıklayın.
3. Menüden **"Ana Ekrana Ekle" (Add to Home Screen)** seçeneğini seçin ve onaylayın.

### 🤖 Android (Google Chrome)
1. Chrome tarayıcısında uygulamayı açın.
2. Sağ üstteki **üç nokta (⋮)** menüsüne tıklayın.
3. **"Uygulamayı Yükle"** veya **"Ana Ekrana Ekle"** seçeneğini seçin.

> [!TIP]
> Projeye yeni bir güncelleme geldiğinde uygulamayı silip yeniden yüklemenize gerek yoktur. Service Worker yeni sürümü arka planda otomatik indirir ve bir sonraki açılışta güncel hali devreye alır.

---

## 📂 Proje Dizin Yapısı

```text
Wordingo-React/
├── .agent/, .agents/        # Geliştirme yardımcısı (agent) yetenekleri ve tasarım yönergeleri
├── .github/workflows/
│   └── deploy.yml           # GitHub Pages dağıtımı (build ve deploy ayrı işler)
├── components/
│   ├── Auth.tsx                     # Giriş / kayıt
│   ├── WordGroupManager.tsx         # Deste listesi ve filtreleme
│   ├── WordGroupEditor.tsx          # Deste ve kelime düzenleme, Excel içe/dışa aktarma
│   ├── Quiz.tsx                     # Çift yönlü quiz
│   ├── FlashcardPractice.tsx        # Kelime kartları
│   ├── GrammarPractice.tsx          # AI gramer pratiği
│   ├── ReadingPractice.tsx          # AI okuma & dinleme
│   ├── DuelPractice.tsx             # 2 kişilik canlı düello (Klasik / Kapışma)
│   ├── IrregularVerbsPractice.tsx   # Düzensiz fiiller
│   ├── PhrasalVerbsPractice.tsx     # Phrasal verbs
│   ├── CuratedVocabularyPractice.tsx# Oxford, YDS, İş, Seyahat, Günlük, Yazılım setleri
│   ├── ActivityCalendar.tsx         # Aktivite takvimi
│   ├── DailyGoalModal.tsx           # Günlük hedef
│   └── ...                          # ConfirmDialog, LanguageBadge, PwaInstallModal
├── data/                    # Çevrimdışı kelime / fiil setleri
├── lib/
│   └── supabaseClient.ts    # Supabase istemcisi
├── services/
│   ├── geminiService.ts         # Deste, quiz, gramer ve hikaye üretimi (Gemini)
│   ├── ttsService.ts            # İngilizce seslendirme (US/UK, yedek akış)
│   ├── activityService.ts       # Aktivite geçmişi (localStorage)
│   └── savedStoriesService.ts   # Kaydedilen okuma hikayeleri (localStorage)
├── types.ts                 # Ortak TypeScript tipleri ve ViewState
├── App.tsx                  # Uygulama kabuğu, gezinme, profil ve seri yönetimi
├── index.html               # HTML şablonu (Tailwind CDN yapılandırması burada)
├── vite.config.ts           # Vite ve PWA yapılandırması
├── PRODUCT.md / DESIGN.md   # Ürün ve tasarım yönergeleri
└── package.json
```

---

## 🗄️ Veri Modeli

**Supabase (PostgreSQL)** üç tablo kullanır:

1. **`word_groups`**: Kelime destesi (başlık, CEFR seviyesi, `user_id`, `perfect_completion_count`).
2. **`words`**: Desteye bağlı kelimeler (`group_id`, İngilizce, Türkçe, hata sayısı `wrong_count`).
3. **`user_profiles`**: Kullanıcı profili ve istatistikleri (`streak_days`, `study_time_minutes`, `daily_goal_words`, tema tercihi vb.).

Tablolarda **Row Level Security (RLS)** aktiftir; kullanıcılar yalnızca kendi kayıtlarını görüntüleyip değiştirebilir. Düello odaları veritabanı kullanmaz, Supabase Realtime kanalları (broadcast + presence) üzerinden çalışır.

**Cihazda (localStorage) tutulanlar:** aktivite geçmişi (takvim), kaydedilen okuma hikayeleri, "öğrendim" işaretleri, gramer ipucu tercihleri ve TTS aksan seçimi. Bunlar hesaba değil cihaza bağlıdır; tarayıcı verisi silinirse kaybolur.

---

## 🚀 CI / CD & Canlıya Dağıtım

`main` dalına her `push` yapıldığında (`.github/workflows/deploy.yml`):
1. **Build işi:** Node.js 22 ile bağımlılıklar kurulur, `GEMINI_API_KEY` repo secret'ından verilerek `npm run build` ile PWA derlenir ve `dist/` Pages artifact'ı olarak yüklenir.
2. **Deploy işi:** Artifact **GitHub Pages**'a yayınlanır.

Workflow elle de (`workflow_dispatch`) çalıştırılabilir. Kullanıcıların tarayıcısına gömülen Gemini anahtarı herkes tarafından görülebilir; bu yüzden anahtarın Google tarafında kota ve alan adı kısıtlamalarıyla sınırlandırılması önerilir.

---

## 📄 Lisans

Bu proje kişisel ve eğitim amaçlı geliştirilmiş modern bir web uygulamasıdır. Detaylar için depo yöneticisi ile iletişime geçebilirsiniz.
