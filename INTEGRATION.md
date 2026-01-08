# 🚀 BeEdu - Database Entegrasyon Rehberi

Bu dokümantasyon, BeEdu sisteminin localStorage'dan Prisma + SQLite database'e geçiş sürecini açıklar.

## 📋 Yapılan İşlemler

### ✅ Backend Kurulumu Tamamlandı

1. **Prisma Schema** oluşturuldu
   - 8 model: User, Class, Assignment, Submission, File, Grade, Announcement, Notification
   - SQLite database (ödev için ideal)

2. **Express Server** kuruldu
   - RESTful API endpoints
   - JWT authentication
   - Role-based authorization

3. **API Routes** oluşturuldu
   - `/api/auth` - Login/Register
   - `/api/users` - User management
   - `/api/classes` - Class management
   - `/api/assignments` - Assignment CRUD
   - `/api/submissions` - Submission management
   - `/api/grades` - Grade management
   - `/api/announcements` - Announcement CRUD
   - `/api/notifications` - Notification management

### ✅ Frontend API Service Layer

- `src/services/api.ts` - Base API client
- `src/services/authApi.ts` - Auth endpoints
- `src/services/dataApi.ts` - Data endpoints
- `src/services/notificationApi.ts` - Notification endpoints

## 🔧 Backend Kurulum

### 1. Server Dependencies

```bash
cd server
npm install
```

### 2. Environment Setup

`server/.env` dosyası oluşturun (zaten var):

```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="beedu-secret-key-change-in-production"
PORT=3001
```

### 3. Database Migration

```bash
cd server
npm run prisma:generate
npm run prisma:migrate
```

### 4. Start Server

```bash
npm run dev
```

Server `http://localhost:3001` adresinde çalışacak.

## 🔄 Frontend'i API'ye Bağlama (TODO)

Frontend store'ları henüz API'ye bağlanmadı. Şu anda localStorage kullanıyor.

### Sonraki Adımlar:

1. `authStore.ts` - localStorage yerine `authApi` kullan
2. `dataStore.ts` - localStorage yerine `dataApi` kullan
3. `notificationStore.ts` - localStorage yerine `notificationApi` kullan
4. Token management - JWT token'ı localStorage'da sakla
5. Error handling - API hatalarını handle et

## 🧪 Test

### Backend Test

```bash
# Health check
curl http://localhost:3001/api/health

# Register
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"123456","name":"Test User","role":"student"}'

# Login
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"123456"}'
```

### Prisma Studio

Database'i görselleştirmek için:

```bash
cd server
npm run prisma:studio
```

`http://localhost:5555` adresinde açılacak.

## 📊 Database Schema

- **User**: Kullanıcılar (öğretmen/öğrenci)
- **Class**: Sınıflar (joinCode ile)
- **Assignment**: Ödevler/Sınavlar
- **Submission**: Teslimler
- **File**: Teslim dosyaları (Base64)
- **Grade**: Notlar
- **Announcement**: Duyurular
- **Notification**: Bildirimler

## 🔐 Authentication

- JWT token-based authentication
- Token 7 gün geçerli
- Authorization header: `Bearer <token>`

## ⚠️ Notlar

- SQLite kullanılıyor (ödev için ideal, tek dosya)
- Production için PostgreSQL önerilir
- Base64 dosya saklama geçici (production'da S3/cloud storage)
- JWT_SECRET production'da değiştirilmeli

## 🎯 Avantajlar

✅ Gerçek database (localStorage değil)
✅ Type-safe Prisma ORM
✅ SQLite (kolay kurulum, ödev için ideal)
✅ JWT authentication
✅ RESTful API
✅ CORS enabled (frontend için)

## 📝 Sonraki Adım

Frontend store'ları API'ye bağlamak için store'ları güncellememiz gerekiyor. Bu işlemi yapmamı ister misiniz?

