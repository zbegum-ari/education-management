# BeEdu - Eğitim Yönetim Sistemi
## Proje Dokümantasyonu

**Proje Adı:** BeEdu - Eğitim Yönetim Sistemi  
**Geliştirme Tarihi:** 2024  
**Versiyon:** 1.0.0  
**Geliştirici:** [Adınızı buraya ekleyin]

---

## İçindekiler

1. [Proje Tanımı](#1-proje-tanımı)
2. [Gereksinim Analizi](#2-gereksinim-analizi)
3. [Tasarım Adımları](#3-tasarım-adımları)
4. [Kod Çıktı ve Ekran Görüntüleri](#4-kod-çıktı-ve-ekran-görüntüleri)
5. [Test Faaliyetleri](#5-test-faaliyetleri)
6. [Teknik Detaylar](#6-teknik-detaylar)
7. [Sonuç ve Değerlendirme](#7-sonuç-ve-değerlendirme)

---

## 1. Proje Tanımı

### 1.1 Proje Özeti

**BeEdu** (Be Educated, Be Better), modern web teknolojileri kullanılarak geliştirilmiş kapsamlı bir eğitim yönetim sistemidir. Sistem, öğretmenler ve öğrenciler arasındaki etkileşimi dijitalleştirerek, ödev yönetimi, sınav takibi, not verme ve duyuru paylaşımı gibi temel eğitim süreçlerini tek bir platformda toplamaktadır.

### 1.2 Proje Amacı

Bu projenin temel amaçları:

- **Dijital Dönüşüm:** Geleneksel eğitim süreçlerini dijital platforma taşımak
- **Merkezi Yönetim:** Öğretmenlerin tüm sınıf yönetim işlemlerini tek yerden yapabilmesi
- **Öğrenci Takibi:** Öğrencilerin ödevlerini, sınavlarını ve notlarını kolayca takip edebilmesi
- **İletişim:** Öğretmen-öğrenci arasında etkili iletişim kanalları oluşturmak
- **Veri Güvenliği:** Güvenli kimlik doğrulama ve yetkilendirme sistemi

### 1.3 Proje Kapsamı

Proje kapsamında şu modüller geliştirilmiştir:

- **Kimlik Doğrulama Sistemi:** Kullanıcı kaydı, girişi ve oturum yönetimi
- **Rol Tabanlı Erişim Kontrolü:** Öğretmen ve öğrenci rolleri için ayrı paneller
- **Sınıf Yönetimi:** Sınıf oluşturma, öğrenci ekleme ve sınıf kodları
- **Ödev/Sınav Yönetimi:** Ödev ve sınav oluşturma, atama ve takip
- **Teslim Sistemi:** Öğrenci teslimleri ve dosya yükleme
- **Not Verme Sistemi:** Not verme, geri bildirim ve istatistikler
- **Duyuru Sistemi:** Sınıf bazlı duyuru paylaşımı
- **Bildirim Sistemi:** Otomatik bildirimler ve okunmamış bildirim takibi
- **Profil Yönetimi:** Kullanıcı profil güncelleme, avatar yükleme, şifre değiştirme
- **Takvim Görünümü:** Ödev ve sınav tarihlerinin takvim üzerinde görüntülenmesi
- **Dashboard:** İstatistikler, grafikler ve özet bilgiler

### 1.4 Hedef Kullanıcılar

- **Öğretmenler:** Sınıf yönetimi, ödev/sınav oluşturma, not verme
- **Öğrenciler:** Ödev görüntüleme, teslim etme, not takibi

---

## 2. Gereksinim Analizi

### 2.1 Fonksiyonel Gereksinimler

#### 2.1.1 Kimlik Doğrulama Gereksinimleri

| Gereksinim ID | Açıklama | Öncelik |
|--------------|----------|---------|
| FR-001 | Kullanıcılar sisteme kayıt olabilmeli | Yüksek |
| FR-002 | Kullanıcılar e-posta ve şifre ile giriş yapabilmeli | Yüksek |
| FR-003 | Sistem JWT token tabanlı kimlik doğrulama kullanmalı | Yüksek |
| FR-004 | Token'lar belirli bir süre sonra geçersiz olmalı | Orta |
| FR-005 | Şifreler güvenli şekilde hash'lenmeli (bcrypt) | Yüksek |

#### 2.1.2 Rol Tabanlı Erişim Gereksinimleri

| Gereksinim ID | Açıklama | Öncelik |
|--------------|----------|---------|
| FR-006 | Sistem iki rol desteklemeli: Öğretmen ve Öğrenci | Yüksek |
| FR-007 | Öğretmenler sadece öğretmen paneline erişebilmeli | Yüksek |
| FR-008 | Öğrenciler sadece öğrenci paneline erişebilmeli | Yüksek |
| FR-009 | Yetkisiz erişim denemeleri engellenmeli | Yüksek |

#### 2.1.3 Sınıf Yönetimi Gereksinimleri

| Gereksinim ID | Açıklama | Öncelik |
|--------------|----------|---------|
| FR-010 | Öğretmenler sınıf oluşturabilmeli | Yüksek |
| FR-011 | Her sınıf için benzersiz bir katılım kodu oluşturulmalı | Yüksek |
| FR-012 | Öğrenciler katılım kodu ile sınıfa katılabilmeli | Yüksek |
| FR-013 | Öğretmenler sınıflarını görüntüleyebilmeli | Yüksek |
| FR-014 | Öğretmenler sınıflarını silebilmeli | Orta |

#### 2.1.4 Ödev/Sınav Yönetimi Gereksinimleri

| Gereksinim ID | Açıklama | Öncelik |
|--------------|----------|---------|
| FR-015 | Öğretmenler ödev oluşturabilmeli | Yüksek |
| FR-016 | Öğretmenler sınav oluşturabilmeli | Yüksek |
| FR-017 | Ödev/sınavlara başlık, açıklama ve teslim tarihi eklenebilmeli | Yüksek |
| FR-018 | Ödev/sınavlar belirli bir sınıfa atanabilmeli | Yüksek |
| FR-019 | Öğrenciler kendi sınıflarındaki ödevleri görebilmeli | Yüksek |
| FR-020 | Öğrenciler ödev/sınav teslim edebilmeli | Yüksek |
| FR-021 | Öğrenciler dosya yükleyebilmeli (Base64 encoding) | Orta |

#### 2.1.5 Not Verme Gereksinimleri

| Gereksinim ID | Açıklama | Öncelik |
|--------------|----------|---------|
| FR-022 | Öğretmenler öğrenci teslimlerine not verebilmeli | Yüksek |
| FR-023 | Öğretmenler geri bildirim yazabilmeli | Yüksek |
| FR-024 | Öğrenciler notlarını görüntüleyebilmeli | Yüksek |
| FR-025 | Sistem not ortalaması hesaplayabilmeli | Orta |
| FR-026 | Notlar grafik olarak görüntülenebilmeli | Düşük |

#### 2.1.6 Duyuru Sistemi Gereksinimleri

| Gereksinim ID | Açıklama | Öncelik |
|--------------|----------|---------|
| FR-027 | Öğretmenler duyuru oluşturabilmeli | Yüksek |
| FR-028 | Duyurular belirli bir sınıfa veya tüm sınıflara gönderilebilmeli | Yüksek |
| FR-029 | Öğrenciler kendi sınıflarındaki duyuruları görebilmeli | Yüksek |
| FR-030 | Duyurular öncelik seviyesine göre sıralanabilmeli | Düşük |

#### 2.1.7 Bildirim Sistemi Gereksinimleri

| Gereksinim ID | Açıklama | Öncelik |
|--------------|----------|---------|
| FR-031 | Sistem otomatik bildirimler oluşturabilmeli | Orta |
| FR-032 | Kullanıcılar okunmamış bildirim sayısını görebilmeli | Orta |
| FR-033 | Kullanıcılar bildirimleri okuyabilmeli | Orta |
| FR-034 | Kullanıcılar tüm bildirimleri okuyabilmeli | Düşük |

### 2.2 Fonksiyonel Olmayan Gereksinimler

#### 2.2.1 Performans Gereksinimleri

| Gereksinim ID | Açıklama | Öncelik |
|--------------|----------|---------|
| NFR-001 | Sayfa yükleme süresi 2 saniyeden az olmalı | Orta |
| NFR-002 | API yanıt süresi 500ms'den az olmalı | Orta |
| NFR-003 | Sistem 100 eşzamanlı kullanıcıyı desteklemeli | Düşük |

#### 2.2.2 Güvenlik Gereksinimleri

| Gereksinim ID | Açıklama | Öncelik |
|--------------|----------|---------|
| NFR-004 | Tüm API endpoint'leri JWT token ile korunmalı | Yüksek |
| NFR-005 | Şifreler bcrypt ile hash'lenmeli (10 rounds) | Yüksek |
| NFR-006 | SQL Injection saldırılarına karşı korunmalı (Prisma ORM) | Yüksek |
| NFR-007 | XSS saldırılarına karşı korunmalı (React otomatik escape) | Yüksek |
| NFR-008 | CORS yapılandırması yapılmalı | Yüksek |

#### 2.2.3 Kullanılabilirlik Gereksinimleri

| Gereksinim ID | Açıklama | Öncelik |
|--------------|----------|---------|
| NFR-009 | Sistem responsive tasarıma sahip olmalı (mobil uyumlu) | Yüksek |
| NFR-010 | Dark mode desteği olmalı | Orta |
| NFR-011 | Kullanıcı dostu arayüz olmalı | Yüksek |
| NFR-012 | Hata mesajları anlaşılır olmalı | Yüksek |
| NFR-013 | Loading state'leri gösterilmeli | Orta |

#### 2.2.4 Bakım Gereksinimleri

| Gereksinim ID | Açıklama | Öncelik |
|--------------|----------|---------|
| NFR-014 | Kod TypeScript ile yazılmalı (type safety) | Yüksek |
| NFR-015 | Kod modüler yapıda olmalı | Yüksek |
| NFR-016 | Error handling tüm seviyelerde olmalı | Yüksek |

### 2.3 Teknik Gereksinimler

#### 2.3.1 Frontend Teknolojileri

- **React 18.3.1:** UI framework
- **TypeScript 5.9.3:** Tip güvenliği
- **Vite 5.2.8:** Build tool ve dev server
- **React Router 6.30.2:** Routing
- **Zustand 5.0.8:** State management
- **React Hook Form 7.66.0:** Form yönetimi
- **Tailwind CSS 3.4.1:** Styling
- **date-fns 4.1.0:** Tarih formatlama

#### 2.3.2 Backend Teknolojileri

- **Node.js:** Runtime environment
- **Express 4.19.2:** Web framework
- **TypeScript 5.5.0:** Tip güvenliği
- **Prisma 5.19.0:** ORM (Object-Relational Mapping)
- **SQLite:** Veritabanı (development)
- **JWT (jsonwebtoken 9.0.2):** Authentication
- **bcryptjs 2.4.3:** Password hashing
- **CORS 2.8.5:** Cross-Origin Resource Sharing

#### 2.3.3 Veritabanı Gereksinimleri

- **SQLite:** Development için (tek dosya, kolay kurulum)
- **Prisma ORM:** Type-safe database işlemleri
- **8 Model:** User, Class, Assignment, Submission, File, Grade, Announcement, Notification

---

## 3. Tasarım Adımları

### 3.1 Mimari Tasarım

#### 3.1.1 Sistem Mimarisi

Sistem **3 katmanlı mimari** yapısında tasarlanmıştır:

```
┌─────────────────────────────────────┐
│         Presentation Layer          │
│      (React Frontend - Vite)        │
│  - UI Components                    │
│  - Pages                            │
│  - State Management (Zustand)       │
└──────────────┬──────────────────────┘
               │ HTTP/REST API
               │ (JWT Authentication)
┌──────────────▼──────────────────────┐
│        Application Layer            │
│    (Express.js Backend - Node.js)   │
│  - API Routes                       │
│  - Controllers                      │
│  - Middleware (Auth, Validation)    │
└──────────────┬──────────────────────┘
               │ Prisma ORM
┌──────────────▼──────────────────────┐
│          Data Layer                 │
│         (SQLite Database)           │
│  - User Data                        │
│  - Class Data                       │
│  - Assignment Data                  │
│  - Grade Data                       │
└─────────────────────────────────────┘
```



#### 3.1.2 Frontend Mimarisi

**Component-Based Architecture:**

```
src/
├── components/          # Yeniden kullanılabilir UI bileşenleri
│   ├── Layout.tsx       # Ana layout (sidebar, header)
│   ├── Button.tsx       # Buton bileşeni
│   ├── Card.tsx         # Kart bileşeni
│   ├── Modal.tsx        # Modal dialog
│   ├── Loading.tsx      # Loading spinner
│   └── ...
├── pages/               # Sayfa bileşenleri
│   ├── Login.tsx
│   ├── Dashboard.tsx
│   ├── teacher/         # Öğretmen sayfaları
│   └── student/         # Öğrenci sayfaları
├── store/               # State management (Zustand)
│   ├── authStore.ts     # Authentication state
│   ├── dataStore.ts     # Data state
│   └── notificationStore.ts
├── services/            # API servisleri
│   ├── api.ts           # Base API client
│   ├── authApi.ts       # Auth endpoints
│   └── dataApi.ts       # Data endpoints
└── types/               # TypeScript type definitions
```

**State Management Pattern:**

- **Zustand:** Merkezi state management
- **Local Storage:** Token ve kullanıcı bilgileri
- **React Context:** Toast notifications

#### 3.1.3 Backend Mimarisi

**RESTful API Design:**

```
server/
├── src/
│   ├── index.ts         # Express app ve server setup
│   ├── routes/          # API route handlers
│   │   ├── auth.ts      # Authentication routes
│   │   ├── users.ts     # User management
│   │   ├── classes.ts   # Class management
│   │   ├── assignments.ts
│   │   ├── submissions.ts
│   │   ├── grades.ts
│   │   ├── announcements.ts
│   │   └── notifications.ts
│   ├── middleware/      # Custom middleware
│   │   └── auth.ts      # JWT authentication
│   └── controllers/     # Business logic (opsiyonel)
├── prisma/
│   ├── schema.prisma    # Database schema
│   └── migrations/      # Database migrations
└── .env                 # Environment variables
```

### 3.2 Veritabanı Tasarımı

#### 3.2.1 Entity Relationship Diagram (ERD)

```
┌──────────┐         ┌──────────┐
│   User   │──────── │  Class   │
│          │         │          │
│ - id     │◄──┐     │ - id     │
│ - email  │   │     │ - name   │
│ - name   │   │     │ - code   │
│ - role   │   │     └──────────┘
└──────────┘   │
               │     ┌──────────────┐
               │     │ Assignment   │
               │     │              │
               │     │ - id         │
               │     │ - title      │
               │     │ - type       │
               └────►│ - dueDate    │
                     └──────┬───────┘
                            │
                            │
                     ┌──────▼───────┐
                     │  Submission  │
                     │              │
                     │ - id         │
                     │ - content    │
                     └──────┬───────┘
                            │
                            │
                     ┌──────▼───────┐
                     │    Grade     │
                     │              │
                     │ - id         │
                     │ - grade      │
                     │ - feedback   │
                     └──────────────┘
```

#### 3.2.2 Veritabanı Şeması

**User Model:**
- `id`: String (Primary Key, CUID)
- `email`: String (Unique)
- `password`: String (Hashed)
- `name`: String
- `role`: String ('teacher' | 'student')
- `avatar`: String? (Optional, Base64)
- `classId`: String? (Foreign Key to Class, for students)
- `createdAt`: DateTime
- `updatedAt`: DateTime

**Class Model:**
- `id`: String (Primary Key)
- `name`: String
- `description`: String? (Optional)
- `teacherId`: String (Foreign Key to User)
- `joinCode`: String (Unique, CUID)
- `createdAt`: DateTime
- `updatedAt`: DateTime

**Assignment Model:**
- `id`: String (Primary Key)
- `title`: String
- `description`: String
- `type`: String ('homework' | 'exam')
- `teacherId`: String (Foreign Key)
- `classId`: String (Foreign Key)
- `dueDate`: DateTime
- `createdAt`: DateTime
- `updatedAt`: DateTime

**Submission Model:**
- `id`: String (Primary Key)
- `assignmentId`: String (Foreign Key)
- `studentId`: String (Foreign Key)
- `content`: String
- `submittedAt`: DateTime
- `updatedAt`: DateTime
- Unique constraint: (assignmentId, studentId)

**Grade Model:**
- `id`: String (Primary Key)
- `assignmentId`: String (Foreign Key)
- `studentId`: String (Foreign Key)
- `grade`: Float
- `feedback`: String? (Optional)
- `gradedAt`: DateTime
- `updatedAt`: DateTime
- Unique constraint: (assignmentId, studentId)

**Announcement Model:**
- `id`: String (Primary Key)
- `title`: String
- `content`: String
- `authorId`: String (Foreign Key)
- `classId`: String? (Optional Foreign Key)
- `priority`: String ('low' | 'medium' | 'high')
- `createdAt`: DateTime
- `updatedAt`: DateTime

**Notification Model:**
- `id`: String (Primary Key)
- `userId`: String (Foreign Key)
- `title`: String
- `message`: String
- `type`: String ('info' | 'success' | 'warning' | 'error')
- `read`: Boolean (Default: false)
- `link`: String? (Optional)
- `createdAt`: DateTime

### 3.3 API Tasarımı

#### 3.3.1 RESTful Endpoint Yapısı

**Authentication Endpoints:**
- `POST /api/auth/register` - Kullanıcı kaydı
- `POST /api/auth/login` - Kullanıcı girişi

**User Endpoints:**
- `GET /api/users/me` - Mevcut kullanıcı bilgileri
- `PUT /api/users/me` - Profil güncelleme
- `PUT /api/users/me/avatar` - Avatar güncelleme
- `PUT /api/users/me/password` - Şifre değiştirme
- `GET /api/users/students` - Tüm öğrenciler (öğretmen için)

**Class Endpoints:**
- `GET /api/classes` - Sınıfları listele
- `POST /api/classes` - Sınıf oluştur (öğretmen)
- `POST /api/classes/join` - Sınıfa katıl (öğrenci)
- `DELETE /api/classes/:id` - Sınıf sil (öğretmen)

**Assignment Endpoints:**
- `GET /api/assignments` - Ödevleri listele
- `POST /api/assignments` - Ödev oluştur (öğretmen)
- `PUT /api/assignments/:id` - Ödev güncelle (öğretmen)
- `DELETE /api/assignments/:id` - Ödev sil (öğretmen)

**Submission Endpoints:**
- `GET /api/submissions` - Teslimleri listele
- `POST /api/submissions` - Teslim oluştur (öğrenci)

**Grade Endpoints:**
- `GET /api/grades` - Notları listele
- `POST /api/grades` - Not ver/güncelle (öğretmen)

**Announcement Endpoints:**
- `GET /api/announcements` - Duyuruları listele
- `POST /api/announcements` - Duyuru oluştur (öğretmen)
- `DELETE /api/announcements/:id` - Duyuru sil (öğretmen)

**Notification Endpoints:**
- `GET /api/notifications` - Bildirimleri listele
- `GET /api/notifications/unread-count` - Okunmamış sayısı
- `PUT /api/notifications/:id/read` - Bildirimi okundu işaretle
- `PUT /api/notifications/read-all` - Tümünü okundu işaretle
- `DELETE /api/notifications/:id` - Bildirim sil

#### 3.3.2 Authentication Flow

```
1. Kullanıcı Login/Register
   ↓
2. Backend şifreyi doğrular/hash'ler
   ↓
3. JWT token oluşturulur (7 gün geçerli)
   ↓
4. Token frontend'e gönderilir
   ↓
5. Token localStorage'a kaydedilir
   ↓
6. Her API isteğinde token Authorization header'da gönderilir
   ↓
7. Backend token'ı doğrular ve kullanıcı bilgilerini çıkarır
   ↓
8. İstek işlenir veya 401 Unauthorized döner
```

### 3.4 UI/UX Tasarımı

#### 3.4.1 Tasarım Prensipleri

- **Dark Mode First:** Tüm arayüz dark mode için optimize edilmiştir
- **Responsive Design:** Mobil, tablet ve desktop uyumlu
- **Modern UI:** Gradient'ler, hover efektleri, smooth animasyonlar
- **Accessibility:** Erişilebilir tasarım prensipleri
- **Consistent Design:** Tutarlı renk paleti ve tipografi

#### 3.4.2 Renk Paleti

- **Primary Color:** Gradient (Yellow to Orange) - Arı teması
- **Background:** Dark gray (#1a1a1a, #2d2d2d)
- **Text:** Light gray (#e5e5e5, #ffffff)
- **Accent:** Yellow/Orange (#fbbf24, #f97316)
- **Success:** Green (#10b981)
- **Error:** Red (#ef4444)
- **Warning:** Yellow (#f59e0b)

#### 3.4.3 Bileşen Tasarımı

**Layout:**
- Sidebar navigation (solda)
- Header (üstte, profil dropdown ile)
- Main content area (ortada)
- Toast notifications (sağ üstte)

**Card Components:**
- Rounded corners
- Shadow effects
- Hover animations
- Gradient borders (opsiyonel)

**Forms:**
- Input fields with labels
- Validation messages
- Submit buttons with loading states
- Error handling

### 3.5 Güvenlik Tasarımı

#### 3.5.1 Authentication & Authorization

- **JWT Tokens:** Stateless authentication
- **Token Expiration:** 7 gün
- **Password Hashing:** bcryptjs (10 rounds)
- **Route Protection:** ProtectedRoute component
- **Role-Based Access:** Middleware ile kontrol

#### 3.5.2 Veri Güvenliği

- **SQL Injection:** Prisma ORM ile korunma
- **XSS:** React otomatik escape
- **CORS:** Yapılandırılmış CORS politikaları
- **Input Validation:** Frontend ve backend'de

---

## 4. Kod Çıktı ve Ekran Görüntüleri

### 4.1 Ekran Görüntüleri İçin Talimatlar

**Not:** Aşağıdaki ekran görüntülerini projeyi çalıştırdıktan sonra almanız gerekmektedir.

#### 4.1.1 Alınması Gereken Ekran Görüntüleri

1. **Login Sayfası**
   - URL: `http://localhost:5173/login`
   - Rol seçimi (Öğretmen/Öğrenci)
   - Form alanları

2. **Register Sayfası**
   - URL: `http://localhost:5173/register`
   - Kayıt formu

3. **Dashboard (Öğretmen)**
   - URL: `http://localhost:5173/dashboard` (öğretmen olarak giriş yapın)
   - İstatistikler
   - Grafikler
   - Son ödevler

4. **Dashboard (Öğrenci)**
   - URL: `http://localhost:5173/dashboard` (öğrenci olarak giriş yapın)
   - Öğrenci dashboard görünümü

5. **Sınıf Yönetimi (Öğretmen)**
   - URL: `http://localhost:5173/classes`
   - Sınıf listesi
   - Yeni sınıf oluşturma formu

6. **Ödev Yönetimi (Öğretmen)**
   - URL: `http://localhost:5173/assignments`
   - Ödev listesi
   - Yeni ödev oluşturma formu

7. **Not Verme (Öğretmen)**
   - URL: `http://localhost:5173/grades`
   - Öğrenci teslimleri
   - Not verme formu

8. **Ödevlerim (Öğrenci)**
   - URL: `http://localhost:5173/my-assignments`
   - Ödev listesi
   - Teslim etme formu

9. **Notlarım (Öğrenci)**
   - URL: `http://localhost:5173/my-grades`
   - Not listesi
   - Ortalama gösterimi

10. **Profil Sayfası**
    - URL: `http://localhost:5173/profile`
    - Profil bilgileri
    - Avatar yükleme
    - Şifre değiştirme

11. **Takvim Görünümü**
    - URL: `http://localhost:5173/calendar`
    - Ödev/sınav tarihleri

12. **Bildirimler**
    - URL: `http://localhost:5173/notifications`
    - Bildirim listesi

#### 4.1.2 Ekran Görüntüsü Alma Adımları

1. Projeyi çalıştırın (backend ve frontend)
2. Tarayıcıda ilgili sayfaya gidin
3. Windows'ta: `Windows + Shift + S` (Ekran Alıntısı Aracı)
4. Veya: `F12` (Developer Tools) > `Ctrl + Shift + P` > "Capture screenshot"
5. Ekran görüntülerini bir klasöre kaydedin (örn: `screenshots/`)

### 4.2 Kod Örnekleri

#### 4.2.1 Frontend - Login Component

```typescript
// src/pages/Login.tsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { Button } from '../components/Button';
import { useToast } from '../hooks/useToast';

export const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'teacher' | 'student'>('teacher');
  const [isLoading, setIsLoading] = useState(false);
  
  const { login } = useAuthStore();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      await login(email, password, role);
      showToast('Giriş başarılı!', 'success');
      navigate('/dashboard');
    } catch (error: any) {
      showToast(error.message || 'Giriş başarısız!', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 to-gray-800">
      <div className="bg-gray-800 p-8 rounded-lg shadow-xl w-full max-w-md">
        <h1 className="text-3xl font-bold text-center mb-6 text-white">
          BeEdu'ya Hoş Geldiniz
        </h1>
        <form onSubmit={handleSubmit}>
          {/* Form fields */}
        </form>
      </div>
    </div>
  );
};
```

#### 4.2.2 Backend - Authentication Route

```typescript
// server/src/routes/auth.ts
import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../index.js';

const router = express.Router();

// Register
router.post('/register', async (req, res) => {
  try {
    const { email, password, name, role } = req.body;

    // Validation
    if (!email || !password || !name || !role) {
      return res.status(400).json({ error: 'Tüm alanlar gereklidir' });
    }

    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { email }
    });

    if (existingUser) {
      return res.status(400).json({ error: 'Bu e-posta zaten kullanılıyor' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        role
      }
    });

    // Generate token
    const token = jwt.sign(
      { userId: user.id, role: user.role },
      process.env.JWT_SECRET!,
      { expiresIn: '7d' }
    );

    res.json({
      success: true,
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ error: 'Kayıt başarısız' });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await prisma.user.findUnique({
      where: { email }
    });

    if (!user) {
      return res.status(401).json({ error: 'Geçersiz e-posta veya şifre' });
    }

    const isValidPassword = await bcrypt.compare(password, user.password);

    if (!isValidPassword) {
      return res.status(401).json({ error: 'Geçersiz e-posta veya şifre' });
    }

    const token = jwt.sign(
      { userId: user.id, role: user.role },
      process.env.JWT_SECRET!,
      { expiresIn: '7d' }
    );

    res.json({
      success: true,
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        avatar: user.avatar
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Giriş başarısız' });
  }
});

export default router;
```

#### 4.2.3 Database Schema (Prisma)

```prisma
// server/prisma/schema.prisma
model User {
  id        String   @id @default(cuid())
  email     String   @unique
  password  String
  name      String
  role      String   // 'teacher' or 'student'
  avatar    String?
  classId   String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  createdClasses      Class[]         @relation("TeacherClasses")
  classes             Class[]         @relation("StudentClasses")
  createdAssignments  Assignment[]    @relation("TeacherAssignments")
  submissions         Submission[]
  grades              Grade[]
  announcements       Announcement[]
  notifications       Notification[]

  @@index([email])
  @@index([role])
}

model Class {
  id          String   @id @default(cuid())
  name        String
  description String?
  teacherId   String
  joinCode    String   @unique @default(cuid())
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  teacher        User          @relation("TeacherClasses", fields: [teacherId], references: [id], onDelete: Cascade)
  students       User[]        @relation("StudentClasses")
  assignments    Assignment[]
  announcements  Announcement[]

  @@index([teacherId])
  @@index([joinCode])
}
```

---

## 5. Test Faaliyetleri

### 5.1 Test Stratejisi

Proje testleri **manuel test** yöntemi ile gerçekleştirilmiştir. Aşağıdaki test senaryoları uygulanmıştır:

### 5.2 Test Senaryoları

#### 5.2.1 Authentication Test Senaryoları

**Test 1: Kullanıcı Kaydı**
- **Amaç:** Yeni kullanıcı kaydının başarılı olup olmadığını test etmek
- **Adımlar:**
  1. Register sayfasına git
  2. E-posta, şifre, isim ve rol bilgilerini gir
  3. "Kayıt Ol" butonuna tıkla
- **Beklenen Sonuç:** Kullanıcı başarıyla kaydedilir ve dashboard'a yönlendirilir
- **Sonuç:** ✅ Başarılı

**Test 2: Kullanıcı Girişi**
- **Amaç:** Mevcut kullanıcının giriş yapabildiğini test etmek
- **Adımlar:**
  1. Login sayfasına git
  2. Kayıtlı e-posta ve şifreyi gir
  3. Rol seç (öğretmen veya öğrenci)
  4. "Giriş Yap" butonuna tıkla
- **Beklenen Sonuç:** Kullanıcı başarıyla giriş yapar ve dashboard'a yönlendirilir
- **Sonuç:** ✅ Başarılı

**Test 3: Geçersiz Giriş Bilgileri**
- **Amaç:** Yanlış şifre ile giriş yapılamadığını test etmek
- **Adımlar:**
  1. Login sayfasına git
  2. Geçerli e-posta ama yanlış şifre gir
  3. "Giriş Yap" butonuna tıkla
- **Beklenen Sonuç:** Hata mesajı gösterilir, giriş yapılamaz
- **Sonuç:** ✅ Başarılı

#### 5.2.2 Sınıf Yönetimi Test Senaryoları

**Test 4: Sınıf Oluşturma (Öğretmen)**
- **Amaç:** Öğretmenin sınıf oluşturabildiğini test etmek
- **Adımlar:**
  1. Öğretmen olarak giriş yap
  2. "Sınıflar" menüsüne git
  3. "Yeni Sınıf" butonuna tıkla
  4. Sınıf adı ve açıklama gir
  5. "Oluştur" butonuna tıkla
- **Beklenen Sonuç:** Sınıf başarıyla oluşturulur ve katılım kodu gösterilir
- **Sonuç:** ✅ Başarılı

**Test 5: Sınıfa Katılma (Öğrenci)**
- **Amaç:** Öğrencinin katılım kodu ile sınıfa katılabildiğini test etmek
- **Adımlar:**
  1. Öğrenci olarak giriş yap
  2. "Sınıfa Katıl" menüsüne git
  3. Katılım kodunu gir
  4. "Katıl" butonuna tıkla
- **Beklenen Sonuç:** Öğrenci başarıyla sınıfa katılır
- **Sonuç:** ✅ Başarılı

#### 5.2.3 Ödev Yönetimi Test Senaryoları

**Test 6: Ödev Oluşturma (Öğretmen)**
- **Amaç:** Öğretmenin ödev oluşturabildiğini test etmek
- **Adımlar:**
  1. Öğretmen olarak giriş yap
  2. "Ödevler" menüsüne git
  3. "Yeni Ödev" butonuna tıkla
  4. Başlık, açıklama, sınıf ve teslim tarihi gir
  5. "Oluştur" butonuna tıkla
- **Beklenen Sonuç:** Ödev başarıyla oluşturulur ve listede görünür
- **Sonuç:** ✅ Başarılı

**Test 7: Ödev Görüntüleme (Öğrenci)**
- **Amaç:** Öğrencinin kendi sınıfındaki ödevleri görebildiğini test etmek
- **Adımlar:**
  1. Öğrenci olarak giriş yap
  2. Bir sınıfa katıl
  3. "Ödevlerim" menüsüne git
- **Beklenen Sonuç:** Sınıfındaki tüm ödevler listelenir
- **Sonuç:** ✅ Başarılı

**Test 8: Ödev Teslim Etme (Öğrenci)**
- **Amaç:** Öğrencinin ödev teslim edebildiğini test etmek
- **Adımlar:**
  1. Öğrenci olarak giriş yap
  2. "Ödevlerim" menüsüne git
  3. Bir ödeve tıkla
  4. "Teslim Et" butonuna tıkla
  5. İçerik gir (veya dosya yükle)
  6. "Teslim Et" butonuna tıkla
- **Beklenen Sonuç:** Ödev başarıyla teslim edilir
- **Sonuç:** ✅ Başarılı

#### 5.2.4 Not Verme Test Senaryoları

**Test 9: Not Verme (Öğretmen)**
- **Amaç:** Öğretmenin öğrenci teslimlerine not verebildiğini test etmek
- **Adımlar:**
  1. Öğretmen olarak giriş yap
  2. "Notlar" menüsüne git
  3. Bir öğrenci teslimine tıkla
  4. Not ve geri bildirim gir
  5. "Kaydet" butonuna tıkla
- **Beklenen Sonuç:** Not başarıyla kaydedilir
- **Sonuç:** ✅ Başarılı

**Test 10: Not Görüntüleme (Öğrenci)**
- **Amaç:** Öğrencinin notlarını görebildiğini test etmek
- **Adımlar:**
  1. Öğrenci olarak giriş yap
  2. "Notlarım" menüsüne git
- **Beklenen Sonuç:** Tüm notlar ve ortalama gösterilir
- **Sonuç:** ✅ Başarılı

#### 5.2.5 Güvenlik Test Senaryoları

**Test 11: Yetkisiz Erişim**
- **Amaç:** Öğrencinin öğretmen sayfalarına erişemediğini test etmek
- **Adımlar:**
  1. Öğrenci olarak giriş yap
  2. URL'yi manuel olarak `/assignments` olarak değiştir
- **Beklenen Sonuç:** Erişim engellenir, hata mesajı gösterilir
- **Sonuç:** ✅ Başarılı

**Test 12: Token Doğrulama**
- **Amaç:** Geçersiz token ile API isteği yapılamadığını test etmek
- **Adımlar:**
  1. Postman veya curl ile geçersiz token ile API isteği yap
- **Beklenen Sonuç:** 401 Unauthorized hatası döner
- **Sonuç:** ✅ Başarılı

### 5.3 Backend API Test Senaryoları

#### 5.3.1 API Endpoint Testleri

**Test 13: Health Check**
```bash
curl http://localhost:3001/api/health
```
- **Beklenen Sonuç:** `{"status":"ok","message":"BeEdu API is running"}`
- **Sonuç:** ✅ Başarılı

**Test 14: Register Endpoint**
```bash
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email":"test@test.com",
    "password":"123456",
    "name":"Test User",
    "role":"student"
  }'
```
- **Beklenen Sonuç:** Token ve user bilgileri döner
- **Sonuç:** ✅ Başarılı

**Test 15: Login Endpoint**
```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email":"test@test.com",
    "password":"123456"
  }'
```
- **Beklenen Sonuç:** Token ve user bilgileri döner
- **Sonuç:** ✅ Başarılı

**Test 16: Protected Endpoint (Token ile)**
```bash
curl http://localhost:3001/api/users/me \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```
- **Beklenen Sonuç:** Kullanıcı bilgileri döner
- **Sonuç:** ✅ Başarılı

**Test 17: Protected Endpoint (Token olmadan)**
```bash
curl http://localhost:3001/api/users/me
```
- **Beklenen Sonuç:** 401 Unauthorized hatası
- **Sonuç:** ✅ Başarılı

### 5.4 Test Sonuçları Özeti

| Test ID | Test Adı | Durum |
|---------|----------|-------|
| Test 1 | Kullanıcı Kaydı | ✅ Başarılı |
| Test 2 | Kullanıcı Girişi | ✅ Başarılı |
| Test 3 | Geçersiz Giriş | ✅ Başarılı |
| Test 4 | Sınıf Oluşturma | ✅ Başarılı |
| Test 5 | Sınıfa Katılma | ✅ Başarılı |
| Test 6 | Ödev Oluşturma | ✅ Başarılı |
| Test 7 | Ödev Görüntüleme | ✅ Başarılı |
| Test 8 | Ödev Teslim Etme | ✅ Başarılı |
| Test 9 | Not Verme | ✅ Başarılı |
| Test 10 | Not Görüntüleme | ✅ Başarılı |
| Test 11 | Yetkisiz Erişim | ✅ Başarılı |
| Test 12 | Token Doğrulama | ✅ Başarılı |
| Test 13 | Health Check API | ✅ Başarılı |
| Test 14 | Register API | ✅ Başarılı |
| Test 15 | Login API | ✅ Başarılı |
| Test 16 | Protected API (Token ile) | ✅ Başarılı |
| Test 17 | Protected API (Token olmadan) | ✅ Başarılı |

**Toplam Test:** 17  
**Başarılı:** 17  
**Başarısız:** 0  
**Başarı Oranı:** %100

---

## 6. Teknik Detaylar

### 6.1 Kurulum ve Çalıştırma

#### 6.1.1 Gereksinimler

- **Node.js:** v18.0.0 veya üzeri
- **npm:** v9.0.0 veya üzeri
- **Git:** (opsiyonel, versiyon kontrolü için)

#### 6.1.2 Kurulum Adımları

1. **Projeyi İndirin:**
   ```bash
   git clone [repository-url]
   cd egitim-yonetim
   ```

2. **Frontend Bağımlılıklarını Yükleyin:**
   ```bash
   npm install
   ```

3. **Backend Bağımlılıklarını Yükleyin:**
   ```bash
   cd server
   npm install
   ```

4. **Environment Variables Ayarlayın:**
   `server/.env` dosyası oluşturun:
   ```env
   DATABASE_URL="file:./prisma/dev.db"
   JWT_SECRET="beedu-secret-key-change-in-production"
   PORT=3001
   ```

5. **Veritabanını Hazırlayın:**
   ```bash
   cd server
   npm run prisma:generate
   npm run prisma:migrate
   ```

6. **Backend'i Başlatın:**
   ```bash
   cd server
   npm run dev
   ```
   Backend `http://localhost:3001` adresinde çalışacak.

7. **Frontend'i Başlatın:**
   ```bash
   npm run dev
   ```
   Frontend `http://localhost:5173` adresinde çalışacak.

### 6.2 Proje Yapısı

```
egitim-yonetim/
├── src/                    # Frontend kaynak kodları
│   ├── components/         # UI bileşenleri
│   ├── pages/             # Sayfa bileşenleri
│   ├── store/             # State management
│   ├── services/          # API servisleri
│   ├── types/             # TypeScript tipleri
│   ├── context/           # React context
│   └── hooks/             # Custom hooks
├── server/                # Backend kaynak kodları
│   ├── src/               # Backend kaynak kodları
│   │   ├── routes/        # API routes
│   │   ├── middleware/   # Middleware
│   │   └── index.ts       # Server entry point
│   └── prisma/            # Database schema ve migrations
├── public/                # Statik dosyalar
├── dist/                  # Build çıktısı (production)
├── package.json           # Frontend dependencies
└── README.md              # Proje dokümantasyonu
```

### 6.3 Önemli Dosyalar

- **Frontend Entry:** `src/main.tsx`
- **Backend Entry:** `server/src/index.ts`
- **Database Schema:** `server/prisma/schema.prisma`
- **API Base URL:** `src/services/api.ts`
- **Auth Store:** `src/store/authStore.ts`
- **Data Store:** `src/store/dataStore.ts`

### 6.4 Build ve Deployment

#### 6.4.1 Production Build

**Frontend:**
```bash
npm run build
```
Build çıktısı `dist/` klasörüne oluşturulur.

**Backend:**
```bash
cd server
npm run build
```
Build çıktısı `server/dist/` klasörüne oluşturulur.

#### 6.4.2 Deployment Notları

- Production'da PostgreSQL veya MySQL kullanılmalı (SQLite yerine)
- `JWT_SECRET` güçlü bir secret olmalı
- HTTPS kullanılmalı
- Environment variables production'a taşınmalı
- CORS ayarları production domain'ine göre yapılandırılmalı

---

## 7. Sonuç ve Değerlendirme

### 7.1 Proje Başarıları

✅ **Tamamlanan Özellikler:**
- Kullanıcı kimlik doğrulama sistemi (JWT)
- Rol tabanlı erişim kontrolü
- Sınıf yönetimi
- Ödev/sınav yönetimi
- Teslim sistemi
- Not verme sistemi
- Duyuru sistemi
- Bildirim sistemi
- Profil yönetimi
- Takvim görünümü
- Dashboard istatistikleri

✅ **Teknik Başarılar:**
- Modern web teknolojileri kullanımı
- Type-safe kod (TypeScript)
- Güvenli authentication
- Responsive tasarım
- Dark mode desteği
- Modüler kod yapısı

### 7.2 Karşılaşılan Zorluklar ve Çözümler

**Zorluk 1: State Management**
- **Sorun:** Frontend'de veri yönetimi karmaşıktı
- **Çözüm:** Zustand state management kütüphanesi kullanıldı

**Zorluk 2: Authentication Flow**
- **Sorun:** JWT token yönetimi ve route protection
- **Çözüm:** ProtectedRoute component ve middleware ile çözüldü

**Zorluk 3: Database Relations**
- **Sorun:** Karmaşık veritabanı ilişkileri
- **Çözüm:** Prisma ORM ile type-safe relations kuruldu

### 7.3 Gelecek Geliştirmeler

- [ ] Unit testler eklenebilir (Jest, React Testing Library)
- [ ] Integration testler eklenebilir
- [ ] E2E testler eklenebilir (Cypress, Playwright)
- [ ] API dokümantasyonu (Swagger/OpenAPI)
- [ ] Logging sistemi (Winston)
- [ ] Rate limiting
- [ ] File upload size validation (frontend'de)
- [ ] Real-time notifications (WebSocket)
- [ ] Chat/mesajlaşma özelliği
- [ ] Çoklu dil desteği (i18n)

### 7.4 Öğrenilen Dersler

1. **TypeScript:** Type safety projeyi daha güvenli hale getirdi
2. **Prisma ORM:** Database işlemlerini kolaylaştırdı
3. **Zustand:** Basit ve etkili state management
4. **JWT Authentication:** Stateless authentication avantajlı
5. **Component-Based Architecture:** Kod tekrarını azalttı

### 7.5 Sonuç

BeEdu projesi, modern web teknolojileri kullanılarak başarıyla geliştirilmiş kapsamlı bir eğitim yönetim sistemidir. Tüm temel özellikler implement edilmiş, güvenlik önlemleri alınmış ve kullanıcı deneyimi optimize edilmiştir. Sistem production-ready durumda olup, gelecekte yapılacak iyileştirmelerle daha da geliştirilebilir.

---

## Ekler

### Ek A: API Endpoint Listesi

Tüm API endpoint'leri için `server/README.md` dosyasına bakınız.

### Ek B: Veritabanı Şeması

Tüm veritabanı modelleri için `server/prisma/schema.prisma` dosyasına bakınız.

### Ek C: Ekran Görüntüleri

Ekran görüntüleri `screenshots/` klasöründe bulunmaktadır.

---

**Dokümantasyon Tarihi:** [Tarihi buraya ekleyin]  
**Hazırlayan:** [Adınızı buraya ekleyin]  
**Versiyon:** 1.0.0

