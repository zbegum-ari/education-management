import { useState, useEffect, useMemo } from 'react';
import { useAuthStore } from '../store/authStore';
import { useDataStore } from '../store/dataStore';
import { Calendar } from '../components/Calendar';
import { Card } from '../components/Card';
import { Loading } from '../components/Loading';
import { useToastContext } from '../context/ToastContext';
import { format } from 'date-fns';

export const CalendarPage = () => {
  const { user } = useAuthStore();
  const { assignments, classes, isLoading, fetchAssignments, fetchClasses } = useDataStore();
  const { showToast } = useToastContext();
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  // Fetch data on mount
  useEffect(() => {
    const loadData = async () => {
      try {
        await Promise.all([
          fetchAssignments(),
          fetchClasses(),
        ]);
      } catch (error) {
        console.error('Error loading calendar data:', error);
        showToast('Veriler yüklenirken bir hata oluştu!', 'error');
      }
    };
    loadData();
  }, [fetchAssignments, fetchClasses, showToast]);

  // Öğretmen için: sadece kendi ödevleri
  // Öğrenci için: sadece kendi sınıfındaki ödevler
  const userAssignments = useMemo(() => {
    if (!user || !Array.isArray(assignments)) return [];
    
    if (user.role === 'teacher') {
      return assignments.filter((a) => a?.teacherId === user.id);
    } else {
      // Öğrencinin sınıfını bul
      const studentClassId = user.classId || (Array.isArray(classes) && classes.find((c) => {
        if ('students' in c && Array.isArray(c.students)) {
          return c.students.some((s: any) => s.id === user.id);
        }
        return 'studentIds' in c && c.studentIds.includes(user.id);
      })?.id);
      
      if (!studentClassId) return [];
      return assignments.filter((a) => a?.classId === studentClassId);
    }
  }, [assignments, classes, user]);

  const getAssignmentsForDate = (date: Date) => {
    return userAssignments.filter((a) => {
      if (!a?.dueDate) return false;
      const dueDate = new Date(a.dueDate);
      if (isNaN(dueDate.getTime())) return false;
      return (
        dueDate.getDate() === date.getDate() &&
        dueDate.getMonth() === date.getMonth() &&
        dueDate.getFullYear() === date.getFullYear()
      );
    });
  };

  const selectedDateAssignments = selectedDate ? getAssignmentsForDate(selectedDate) : [];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loading />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Takvim</h1>
        <p className="text-gray-400">Ödev ve sınav tarihlerinizi görüntüleyin</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Calendar
            assignments={userAssignments}
            onDateClick={(date) => setSelectedDate(date)}
          />
        </div>

        {selectedDate && (
          <Card>
            <h2 className="text-lg font-bold mb-4">
              {format(selectedDate, 'dd MMMM yyyy')}
            </h2>
            {selectedDateAssignments.length === 0 ? (
              <p className="text-gray-400 text-sm">Bu tarihte ödev/sınav yok</p>
            ) : (
              <div className="space-y-3">
                {selectedDateAssignments.map((assignment) => (
                  <div
                    key={assignment.id}
                    className="p-4 bg-gradient-to-br from-slate-800/60 to-slate-900/60 rounded-xl border border-cyan-500/20 hover:border-cyan-400/40 transition-all duration-300 shadow-lg shadow-cyan-900/10"
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <span>{assignment.type === 'homework' ? '📝' : '📋'}</span>
                      <h3 className="font-medium">{assignment.title}</h3>
                    </div>
                    <p className="text-sm text-gray-400">{assignment.description}</p>
                    <p className="text-xs text-gray-500 mt-2">
                      {assignment.type === 'homework' ? 'Ödev' : 'Sınav'} • {assignment.teacherName || 'Öğretmen'}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </Card>
        )}
      </div>
    </div>
  );
};

