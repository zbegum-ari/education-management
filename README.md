# 🐝 BeEdu - Eğitim Yönetim Sistemi

Modern, kullanıcı dostu ve dark mode destekli bir eğitim yönetim sistemi. Öğretmenler ve öğrenciler için tasarlanmış, React ve TypeScript ile geliştirilmiştir.

**BeEdu** - "Be Educated, Be Better" - Arı gibi çalışkan, bal gibi tatlı eğitim deneyimi.

## 🚀 Özellikler

### Öğretmen Paneli
- 📝 Ödev ve sınav oluşturma
- 📋 Öğrencilere ödev/sınav atama
- ✅ Öğrenci teslimlerini görüntüleme
- ⭐ Öğrencilere not verme ve geri bildirim
- 📊 İstatistikler ve dashboard

### Öğrenci Paneli
- 📚 Ödev ve sınavları görüntüleme
- ✍️ Ödev ve sınav teslim etme
- 📈 Notlarını görüntüleme
- 💬 Öğretmen geri bildirimlerini görme
- 📊 Performans istatistikleri

## 🛠️ Teknolojiler

- **React 19** - UI framework
- **TypeScript** - Tip güvenliği
- **Vite** - Build tool ve dev server
- **React Router** - Routing
- **Zustand** - State management
- **React Hook Form** - Form yönetimi
- **Tailwind CSS** - Styling (Dark mode destekli)
- **date-fns** - Tarih formatlama

## 📦 Kurulum

```bash
# Bağımlılıkları yükle
npm install

# Development server'ı başlat
npm run dev

# Production build
npm run build

# Build'i önizle
npm run preview
```

## 🔐 Kullanım

### Demo Giriş

Sistem demo modunda çalışmaktadır. Giriş yaparken:
- **Rol seçin**: Öğretmen veya Öğrenci
- **Herhangi bir e-posta** ve **şifre** ile giriş yapabilirsiniz
- Sistem seçtiğiniz role göre panelleri açacaktır

### Öğretmen İşlemleri

1. **Ödev/Sınav Oluşturma**: 
   - "Ödevler" veya "Sınavlar" menüsünden yeni ödev/sınav oluşturun
   - Başlık, açıklama ve teslim tarihi belirleyin

2. **Not Verme**:
   - "Notlar" menüsünden öğrenci teslimlerini görüntüleyin
   - Her teslim için not ve geri bildirim verin

### Öğrenci İşlemleri

1. **Ödev/Sınav Görüntüleme**:
   - "Ödevlerim" veya "Sınavlarım" menüsünden atanan görevleri görüntüleyin

2. **Teslim Etme**:
   - Ödev/sınav detayından "Teslim Et" butonuna tıklayın
   - İçeriğinizi yazın ve teslim edin

3. **Notları Görüntüleme**:
   - "Notlarım" menüsünden tüm notlarınızı ve ortalamayı görüntüleyin

## 🎨 Tasarım

- **Dark Mode**: Tam dark mode desteği
- **Modern UI**: Gradient'ler, hover efektleri ve smooth animasyonlar
- **Responsive**: Mobil ve tablet uyumlu
- **Accessible**: Erişilebilir tasarım prensipleri

## 📁 Proje Yapısı

```
src/
├── components/       # UI bileşenleri
│   ├── Layout.tsx
│   ├── Button.tsx
│   ├── Card.tsx
│   └── ProtectedRoute.tsx
├── pages/           # Sayfalar
│   ├── Login.tsx
│   ├── Dashboard.tsx
│   ├── teacher/     # Öğretmen sayfaları
│   └── student/     # Öğrenci sayfaları
├── store/           # State management
│   ├── authStore.ts
│   └── dataStore.ts
├── types/           # TypeScript tipleri
│   └── index.ts
└── App.tsx          # Ana uygulama
```

## 🔮 Gelecek Özellikler

- [ ] Dosya yükleme desteği
- [ ] Gerçek backend entegrasyonu
- [ ] Bildirim sistemi
- [ ] Chat/mesajlaşma
- [ ] Takvim entegrasyonu
- [ ] Çoklu dil desteği

## 📝 Lisans

Bu proje eğitim amaçlı geliştirilmiştir.
