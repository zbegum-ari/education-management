export type UserRole = 'teacher' | 'student';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatar?: string;
  classId?: string; // Öğrenciler için sınıf ID'si
}

export interface Assignment {
  id: string;
  title: string;
  description: string;
  type: 'homework' | 'exam';
  teacherId: string;
  teacherName: string;
  dueDate: string;
  createdAt: string;
  submissions?: Submission[];
  classId?: string;
}

export interface SubmittedFile {
  id: string;
  name: string;
  size: number;
  type: string;
  base64?: string; // Base64 encoded dosya içeriği
  url?: string; // Simülasyon için - gerçek uygulamada dosya URL'i olur
}

export interface Submission {
  id: string;
  assignmentId: string;
  studentId: string;
  studentName: string;
  content: string;
  submittedAt: string;
  grade?: number;
  feedback?: string;
  files?: SubmittedFile[];
}

export interface Grade {
  id: string;
  assignmentId: string;
  assignmentTitle: string;
  studentId: string;
  grade: number;
  feedback?: string;
  gradedAt: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  authorId: string;
  authorName: string;
  createdAt: string;
  priority: 'low' | 'medium' | 'high';
  classId?: string;
}

export interface Class {
  id: string;
  name: string;
  description?: string;
  teacherId: string;
  teacherName: string;
  studentIds: string[];
  joinCode: string; // Öğrencilerin sınıfa katılmak için kullanacağı kod
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  read: boolean;
  createdAt: string;
  link?: string; // İlgili sayfaya yönlendirme
}
