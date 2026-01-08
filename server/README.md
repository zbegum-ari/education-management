# BeEdu Backend Server

Express + Prisma + SQLite backend API for BeEdu education management system.

## 🚀 Quick Start

### 1. Install Dependencies

```bash
cd server
npm install
```

### 2. Setup Database

```bash
# Create .env file (already created, but check DATABASE_URL)
# Generate Prisma Client
npm run prisma:generate

# Run migrations (creates database)
npm run prisma:migrate
```

### 3. Start Server

```bash
# Development mode (with auto-reload)
npm run dev

# Production mode
npm run build
npm start
```

Server will run on `http://localhost:3001`

## 📊 Prisma Studio

View and manage your database:

```bash
npm run prisma:studio
```

This opens Prisma Studio on `http://localhost:5555`

## 🔧 Configuration

### Environment Variables

Create `.env` file in `server/` directory:

```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="beedu-secret-key-change-in-production"
PORT=3001
```

## 📡 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Users
- `GET /api/users/me` - Get current user
- `PUT /api/users/me` - Update profile
- `PUT /api/users/me/avatar` - Update avatar
- `PUT /api/users/me/password` - Change password
- `GET /api/users/students` - Get all students (teacher only)

### Classes
- `GET /api/classes` - Get classes
- `POST /api/classes` - Create class (teacher)
- `POST /api/classes/join` - Join class by code (student)
- `POST /api/classes/:id/leave` - Leave class (student)
- `DELETE /api/classes/:id` - Delete class (teacher)

### Assignments
- `GET /api/assignments` - Get assignments
- `POST /api/assignments` - Create assignment (teacher)
- `PUT /api/assignments/:id` - Update assignment (teacher)
- `DELETE /api/assignments/:id` - Delete assignment (teacher)

### Submissions
- `GET /api/submissions` - Get submissions
- `POST /api/submissions` - Create submission (student)

### Grades
- `GET /api/grades` - Get grades
- `POST /api/grades` - Create/update grade (teacher)

### Announcements
- `GET /api/announcements` - Get announcements
- `POST /api/announcements` - Create announcement (teacher)
- `DELETE /api/announcements/:id` - Delete announcement (teacher)

### Notifications
- `GET /api/notifications` - Get notifications
- `GET /api/notifications/unread-count` - Get unread count
- `POST /api/notifications` - Create notification
- `PUT /api/notifications/:id/read` - Mark as read
- `PUT /api/notifications/read-all` - Mark all as read
- `DELETE /api/notifications/:id` - Delete notification
- `DELETE /api/notifications` - Clear all notifications

## 🔐 Authentication

All protected routes require JWT token in Authorization header:

```
Authorization: Bearer <token>
```

## 🗄️ Database

Using SQLite with Prisma ORM. Database file: `server/prisma/dev.db`

## 📝 Notes

- This is for educational purposes (homework/project)
- SQLite is used for simplicity (single file database)
- For production, consider PostgreSQL/MySQL
- JWT tokens expire after 7 days

