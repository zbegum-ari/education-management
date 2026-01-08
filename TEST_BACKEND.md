# 🧪 Backend Test Rehberi

## ✅ Kurulum Tamamlandı

1. ✅ Dependencies yüklendi
2. ✅ Prisma Client generate edildi
3. ✅ Database migration yapıldı (SQLite: `server/prisma/dev.db`)
4. ✅ .env dosyası oluşturuldu

## 🚀 Server'ı Başlatma

### Terminal 1: Server'ı Başlat

```bash
cd server
npm run dev
```

Server başladığında şu mesajı göreceksiniz:
```
🚀 Server is running on http://localhost:3001
📊 Prisma Studio: npx prisma studio
```

## 🧪 Test İstekleri

### Terminal 2: Test İstekleri

#### 1. Health Check
```bash
curl http://localhost:3001/api/health
```

Beklenen yanıt:
```json
{"status":"ok","message":"BeEdu API is running"}
```

#### 2. Register (Yeni Kullanıcı)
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

Beklenen yanıt:
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "...",
    "email": "test@test.com",
    "name": "Test User",
    "role": "student",
    "avatar": null
  }
}
```

#### 3. Login
```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email":"test@test.com",
    "password":"123456"
  }'
```

#### 4. Get Current User (Token gerekli)
```bash
# Önce token'ı kaydedin (register/login response'dan)
TOKEN="your_token_here"

curl http://localhost:3001/api/users/me \
  -H "Authorization: Bearer $TOKEN"
```

#### 5. Create Class (Teacher)
```bash
curl -X POST http://localhost:3001/api/classes \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name":"Matematik 101",
    "description":"Temel matematik dersi"
  }'
```

#### 6. Get Classes
```bash
curl http://localhost:3001/api/classes \
  -H "Authorization: Bearer $TOKEN"
```

## 📊 Prisma Studio

Database'i görselleştirmek için:

```bash
cd server
npm run prisma:studio
```

`http://localhost:5555` adresinde açılacak.

## ⚠️ Notlar

- Server `http://localhost:3001` adresinde çalışacak
- Database: `server/prisma/dev.db` (SQLite)
- Token 7 gün geçerli
- Frontend'i test etmek için server'ın çalışıyor olması gerekiyor

## 🔍 Sorun Giderme

### Server başlamıyor?
- Port 3001 kullanımda mı? `lsof -i :3001` ile kontrol edin
- `.env` dosyası var mı? `server/.env` kontrol edin
- Dependencies yüklü mü? `cd server && npm install`

### Database hatası?
- Migration yapıldı mı? `cd server && npm run prisma:migrate`
- Prisma Client generate edildi mi? `cd server && npm run prisma:generate`

### Connection refused?
- Server çalışıyor mu? Terminal'de `npm run dev` çıktısını kontrol edin
- Port doğru mu? `.env` dosyasında `PORT=3001` kontrol edin

