import { create } from 'zustand';
import type { Assignment, Submission, Grade, Announcement, Class } from '../types';
import { dataApi } from '../services/dataApi';

interface DataState {
  // Data
  assignments: Assignment[];
  submissions: Submission[];
  grades: Grade[];
  announcements: Announcement[];
  classes: Class[];
  
  // Loading states
  isLoading: boolean;
  error: string | null;
  
  // Fetch actions
  fetchClasses: () => Promise<void>;
  fetchAssignments: () => Promise<void>;
  fetchSubmissions: () => Promise<void>;
  fetchGrades: () => Promise<void>;
  fetchAnnouncements: () => Promise<void>;
  fetchAll: () => Promise<void>;
  
  // Assignment actions
  addAssignment: (assignment: {
    title: string;
    description: string;
    type: 'homework' | 'exam';
    classId: string;
    dueDate: string | Date;
    teacherId: string;
    teacherName: string;
  }) => Promise<void>;
  updateAssignment: (id: string, assignment: Partial<Assignment>) => Promise<void>;
  deleteAssignment: (id: string) => Promise<void>;
  
  // Submission actions
  addSubmission: (submission: {
    assignmentId: string;
    content: string;
    files?: Array<{
      name: string;
      size: number;
      type: string;
      base64: string;
    }>;
  }) => Promise<void>;
  
  // Grade actions
  addGrade: (grade: {
    assignmentId: string;
    studentId: string;
    grade: number;
    feedback?: string;
  }) => Promise<void>;
  
  // Announcement actions
  addAnnouncement: (announcement: {
    title: string;
    content: string;
    classId: string;
    priority?: 'low' | 'medium' | 'high';
  }) => Promise<void>;
  deleteAnnouncement: (id: string) => Promise<void>;
  
  // Class actions
  addClass: (classItem: { name: string; description?: string }) => Promise<void>;
  deleteClass: (id: string) => Promise<void>;
  joinClass: (joinCode: string) => Promise<{ success: boolean; error?: string }>;
  leaveClass: (classId: string) => Promise<void>;
  
  // Clear error
  clearError: () => void;
}

const useDataStore = create<DataState>()((set, get) => ({
  // Initial state
  assignments: [],
  submissions: [],
  grades: [],
  announcements: [],
  classes: [],
  isLoading: false,
  error: null,

  // Fetch actions
  fetchClasses: async () => {
    try {
      set({ isLoading: true, error: null });
      const classes = await dataApi.getClasses();
      set({ classes, isLoading: false });
    } catch (error: any) {
      console.error('Fetch classes error:', error);
      set({ error: error.message || 'Sınıflar yüklenemedi', isLoading: false });
    }
  },

  fetchAssignments: async () => {
    try {
      set({ isLoading: true, error: null });
      const assignments = await dataApi.getAssignments();
      set({ assignments, isLoading: false });
    } catch (error: any) {
      console.error('Fetch assignments error:', error);
      set({ error: error.message || 'Ödevler yüklenemedi', isLoading: false });
    }
  },

  fetchSubmissions: async () => {
    try {
      set({ isLoading: true, error: null });
      const submissions = await dataApi.getSubmissions();
      set({ submissions, isLoading: false });
    } catch (error: any) {
      console.error('Fetch submissions error:', error);
      set({ error: error.message || 'Teslimler yüklenemedi', isLoading: false });
    }
  },

  fetchGrades: async () => {
    try {
      set({ isLoading: true, error: null });
      const grades = await dataApi.getGrades();
      set({ grades, isLoading: false });
    } catch (error: any) {
      console.error('Fetch grades error:', error);
      set({ error: error.message || 'Notlar yüklenemedi', isLoading: false });
    }
  },

  fetchAnnouncements: async () => {
    try {
      set({ isLoading: true, error: null });
      const announcements = await dataApi.getAnnouncements();
      set({ announcements, isLoading: false });
    } catch (error: any) {
      console.error('Fetch announcements error:', error);
      set({ error: error.message || 'Duyurular yüklenemedi', isLoading: false });
    }
  },

  fetchAll: async () => {
    try {
      set({ isLoading: true, error: null });
      await Promise.all([
        get().fetchClasses(),
        get().fetchAssignments(),
        get().fetchSubmissions(),
        get().fetchGrades(),
        get().fetchAnnouncements(),
      ]);
    } catch (error: any) {
      console.error('Fetch all error:', error);
      set({ error: error.message || 'Veriler yüklenemedi', isLoading: false });
    }
  },

  // Assignment actions
  addAssignment: async (assignment) => {
    try {
      set({ error: null });
      if (!assignment.classId) {
        throw new Error('Sınıf seçilmedi');
      }
      const dueDate = typeof assignment.dueDate === 'string'
        ? assignment.dueDate
        : assignment.dueDate.toISOString();
      const newAssignment = await dataApi.createAssignment({
        title: assignment.title,
        description: assignment.description,
        type: assignment.type as 'homework' | 'exam',
        classId: assignment.classId,
        dueDate,
      });
      set((state) => ({
        assignments: [...state.assignments, newAssignment],
      }));
    } catch (error: any) {
      console.error('Add assignment error:', error);
      set({ error: error.message || 'Ödev oluşturulamadı' });
      throw error;
    }
  },

  updateAssignment: async (id, updates) => {
    try {
      set({ error: null });
      const updated = await dataApi.updateAssignment(id, updates);
      set((state) => ({
        assignments: state.assignments.map((a) => (a.id === id ? updated : a)),
      }));
    } catch (error: any) {
      console.error('Update assignment error:', error);
      set({ error: error.message || 'Ödev güncellenemedi' });
      throw error;
    }
  },

  deleteAssignment: async (id) => {
    try {
      set({ error: null });
      await dataApi.deleteAssignment(id);
      set((state) => ({
        assignments: state.assignments.filter((a) => a.id !== id),
      }));
    } catch (error: any) {
      console.error('Delete assignment error:', error);
      set({ error: error.message || 'Ödev silinemedi' });
      throw error;
    }
  },

  // Submission actions
  addSubmission: async (submission) => {
    try {
      set({ error: null });
      const newSubmission = await dataApi.createSubmission(submission);
      set((state) => ({
        submissions: [...state.submissions, newSubmission],
      }));
      // Refresh assignments to get updated submission count
      await get().fetchAssignments();
    } catch (error: any) {
      console.error('Add submission error:', error);
      set({ error: error.message || 'Teslim edilemedi' });
      throw error;
    }
  },

  // Grade actions
  addGrade: async (grade) => {
    try {
      set({ error: null });
      const newGrade = await dataApi.createOrUpdateGrade(grade);
      set((state) => {
        const existingIndex = state.grades.findIndex(
          (g) => g.assignmentId === grade.assignmentId && g.studentId === grade.studentId
        );
        if (existingIndex >= 0) {
          const updated = [...state.grades];
          updated[existingIndex] = newGrade;
          return { grades: updated };
        }
        return { grades: [...state.grades, newGrade] };
      });
      // Refresh submissions to reflect grade
      await get().fetchSubmissions();
    } catch (error: any) {
      console.error('Add grade error:', error);
      set({ error: error.message || 'Not verilemedi' });
      throw error;
    }
  },

  // Announcement actions
  addAnnouncement: async (announcement) => {
    try {
      set({ error: null });
      const newAnnouncement = await dataApi.createAnnouncement(announcement);
      set((state) => ({
        announcements: [newAnnouncement, ...state.announcements],
      }));
    } catch (error: any) {
      console.error('Add announcement error:', error);
      set({ error: error.message || 'Duyuru oluşturulamadı' });
      throw error;
    }
  },

  deleteAnnouncement: async (id) => {
    try {
      set({ error: null });
      await dataApi.deleteAnnouncement(id);
      set((state) => ({
        announcements: state.announcements.filter((a) => a.id !== id),
      }));
    } catch (error: any) {
      console.error('Delete announcement error:', error);
      set({ error: error.message || 'Duyuru silinemedi' });
      throw error;
    }
  },

  // Class actions
  addClass: async (classItem) => {
    try {
      set({ error: null });
      const newClass = await dataApi.createClass(classItem);
      set((state) => ({
        classes: [...state.classes, newClass],
      }));
    } catch (error: any) {
      console.error('Add class error:', error);
      set({ error: error.message || 'Sınıf oluşturulamadı' });
      throw error;
    }
  },

  deleteClass: async (id) => {
    try {
      set({ error: null });
      await dataApi.deleteClass(id);
      set((state) => ({
        classes: state.classes.filter((c) => c.id !== id),
      }));
    } catch (error: any) {
      console.error('Delete class error:', error);
      set({ error: error.message || 'Sınıf silinemedi' });
      throw error;
    }
  },

  joinClass: async (joinCode) => {
    try {
      set({ error: null });
      const newClass = await dataApi.joinClass(joinCode);
      set((state) => {
        const exists = state.classes.some((c) => c.id === newClass.id);
        if (exists) {
          return {
            classes: state.classes.map((c) => (c.id === newClass.id ? newClass : c)),
          };
        }
        return { classes: [...state.classes, newClass] };
      });
      // Update user's classId in authStore
      try {
        const authStore = (await import('./authStore')).useAuthStore;
        const user = authStore.getState().user;
        if (user) {
          await authStore.getState().getCurrentUser();
        }
      } catch (authError) {
        console.error('Failed to update auth store:', authError);
      }
      return { success: true };
    } catch (error: any) {
      console.error('Join class error:', error);
      const errorMessage = error.message || 'Sınıfa katılamadı';
      set({ error: errorMessage });
      return { success: false, error: errorMessage };
    }
  },

  leaveClass: async (classId) => {
    try {
      set({ error: null });
      await dataApi.leaveClass(classId);
      set((state) => ({
        classes: state.classes.filter((c) => c.id !== classId),
      }));
      // Update user's classId in authStore
      try {
        const authStore = (await import('./authStore')).useAuthStore;
        const user = authStore.getState().user;
        if (user) {
          await authStore.getState().getCurrentUser();
        }
      } catch (authError) {
        console.error('Failed to update auth store:', authError);
      }
    } catch (error: any) {
      console.error('Leave class error:', error);
      set({ error: error.message || 'Sınıftan ayrılamadı' });
      throw error;
    }
  },

  clearError: () => set({ error: null }),
}));

export { useDataStore };

// Initialize: Fetch all data on mount if authenticated
if (typeof window !== 'undefined') {
  // Check if user is authenticated, then fetch data
  const checkAndFetch = async () => {
    try {
      const authStore = (await import('./authStore')).useAuthStore;
      const { isAuthenticated } = authStore.getState();
      if (isAuthenticated) {
        useDataStore.getState().fetchAll();
      }
    } catch (error) {
      console.error('Failed to initialize data store:', error);
    }
  };
  checkAndFetch();
  
  // Listen for logout events
  window.addEventListener('auth:logout', () => {
    useDataStore.setState({
      assignments: [],
      submissions: [],
      grades: [],
      announcements: [],
      classes: [],
    });
  });
}
