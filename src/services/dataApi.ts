import { api } from './api';
import type {
  Assignment,
  Submission,
  Grade,
  Announcement,
  Class,
} from '../types';

export const dataApi = {
  // Classes
  getClasses: async (): Promise<Class[]> => {
    return api.get<Class[]>('/classes');
  },

  createClass: async (data: { name: string; description?: string }): Promise<Class> => {
    return api.post<Class>('/classes', data);
  },

  joinClass: async (joinCode: string): Promise<Class> => {
    return api.post<Class>('/classes/join', { joinCode });
  },

  leaveClass: async (classId: string): Promise<{ success: boolean }> => {
    return api.post<{ success: boolean }>(`/classes/${classId}/leave`, {});
  },

  deleteClass: async (classId: string): Promise<{ success: boolean }> => {
    return api.delete<{ success: boolean }>(`/classes/${classId}`);
  },

  // Assignments
  getAssignments: async (): Promise<Assignment[]> => {
    return api.get<Assignment[]>('/assignments');
  },

  createAssignment: async (data: {
    title: string;
    description: string;
    type: 'homework' | 'exam';
    classId: string;
    dueDate: string;
  }): Promise<Assignment> => {
    return api.post<Assignment>('/assignments', data);
  },

  updateAssignment: async (
    id: string,
    data: Partial<Pick<Assignment, 'title' | 'description' | 'type' | 'dueDate'>>
  ): Promise<Assignment> => {
    return api.put<Assignment>(`/assignments/${id}`, data);
  },

  deleteAssignment: async (id: string): Promise<{ success: boolean }> => {
    return api.delete<{ success: boolean }>(`/assignments/${id}`);
  },

  // Submissions
  getSubmissions: async (): Promise<Submission[]> => {
    return api.get<Submission[]>('/submissions');
  },

  createSubmission: async (data: {
    assignmentId: string;
    content: string;
    files?: Array<{
      name: string;
      size: number;
      type: string;
      base64: string;
    }>;
  }): Promise<Submission> => {
    return api.post<Submission>('/submissions', data);
  },

  // Grades
  getGrades: async (): Promise<Grade[]> => {
    return api.get<Grade[]>('/grades');
  },

  createOrUpdateGrade: async (data: {
    assignmentId: string;
    studentId: string;
    grade: number;
    feedback?: string;
  }): Promise<Grade> => {
    return api.post<Grade>('/grades', data);
  },

  // Announcements
  getAnnouncements: async (): Promise<Announcement[]> => {
    return api.get<Announcement[]>('/announcements');
  },

  createAnnouncement: async (data: {
    title: string;
    content: string;
    classId: string;
    priority?: 'low' | 'medium' | 'high';
  }): Promise<Announcement> => {
    return api.post<Announcement>('/announcements', data);
  },

  deleteAnnouncement: async (id: string): Promise<{ success: boolean }> => {
    return api.delete<{ success: boolean }>(`/announcements/${id}`);
  },
};

