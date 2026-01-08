import { useEffect, useMemo } from 'react';
import { useAuthStore } from '../../store/authStore';
import { useDataStore } from '../../store/dataStore';
import { Card } from '../../components/Card';
import { Loading } from '../../components/Loading';
import { useToastContext } from '../../context/ToastContext';
import { format } from 'date-fns';

export const StudentGrades = () => {
  const { user } = useAuthStore();
  const { grades, isLoading, fetchGrades } = useDataStore();
  const { showToast } = useToastContext();

  // Fetch data on mount
  useEffect(() => {
    const loadData = async () => {
      try {
        await fetchGrades();
      } catch (error) {
        console.error('Error loading grades:', error);
        showToast('Notlar yüklenirken bir hata oluştu!', 'error');
      }
    };
    loadData();
  }, [fetchGrades, showToast]);

  const studentGrades = useMemo(() => {
    if (!user || !Array.isArray(grades)) return [];
    return grades.filter((g) => g?.studentId === user.id);
  }, [grades, user]);

  const averageGrade = useMemo(() => {
    if (studentGrades.length === 0) return '0';
    const sum = studentGrades.reduce((sum, g) => sum + (g?.grade || 0), 0);
    return (sum / studentGrades.length).toFixed(1);
  }, [studentGrades]);

  const gradeStats = useMemo(() => ({
    excellent: studentGrades.filter((g) => g?.grade >= 90).length,
    good: studentGrades.filter((g) => g?.grade >= 70 && g?.grade < 90).length,
    average: studentGrades.filter((g) => g?.grade >= 50 && g?.grade < 70).length,
    below: studentGrades.filter((g) => (g?.grade || 0) < 50).length,
  }), [studentGrades]);

  const getGradeColor = (grade: number) => {
    if (grade >= 90) return 'text-green-400';
    if (grade >= 70) return 'text-blue-400';
    if (grade >= 50) return 'text-yellow-400';
    return 'text-red-400';
  };

  const getGradeEmoji = (grade: number) => {
    if (grade >= 90) return '🌟';
    if (grade >= 70) return '⭐';
    if (grade >= 50) return '💫';
    return '📝';
  };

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
        <h1 className="text-3xl font-bold mb-2">Notlarım</h1>
        <p className="text-gray-400">Tüm notlarınızı görüntüleyin</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card>
          <div className="text-center">
            <p className="text-sm text-gray-400 mb-1">Ortalama Not</p>
            <p className="text-3xl font-bold text-blue-400">{averageGrade}</p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-sm text-gray-400 mb-1">Mükemmel (90+)</p>
            <p className="text-3xl font-bold text-green-400">
              {gradeStats.excellent}
            </p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-sm text-gray-400 mb-1">İyi (70-89)</p>
            <p className="text-3xl font-bold text-blue-400">
              {gradeStats.good}
            </p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-sm text-gray-400 mb-1">Orta (50-69)</p>
            <p className="text-3xl font-bold text-yellow-400">
              {gradeStats.average}
            </p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-sm text-gray-400 mb-1">Yetersiz (&lt;50)</p>
            <p className="text-3xl font-bold text-red-400">
              {gradeStats.below}
            </p>
          </div>
        </Card>
      </div>

      {studentGrades.length === 0 ? (
        <Card>
          <p className="text-center text-gray-400 py-8">
            Henüz not bulunmuyor
          </p>
        </Card>
      ) : (
        <div className="space-y-3">
          {studentGrades
            .sort((a, b) => {
              const dateA = a?.gradedAt ? new Date(a.gradedAt).getTime() : 0;
              const dateB = b?.gradedAt ? new Date(b.gradedAt).getTime() : 0;
              return dateB - dateA;
            })
            .map((grade) => {
              if (!grade?.id) return null;
              const gradeValue = grade.grade || 0;
              const gradedAt = grade.gradedAt && !isNaN(new Date(grade.gradedAt).getTime())
                ? new Date(grade.gradedAt)
                : null;
              
              return (
                <Card key={grade.id} hover>
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="text-2xl">
                          {getGradeEmoji(gradeValue)}
                        </span>
                        <h3 className="text-xl font-bold">
                          {grade.assignmentTitle || 'Ödev/Sınav'}
                        </h3>
                        <span
                          className={`text-2xl font-bold ${getGradeColor(gradeValue)}`}
                        >
                          {gradeValue}/100
                        </span>
                      </div>
                      {grade.feedback && (
                        <div className="mt-3 p-4 bg-gradient-to-br from-slate-800/60 to-slate-900/60 rounded-xl border border-cyan-500/20">
                          <p className="text-sm font-medium text-cyan-300 mb-2">
                            Öğretmen Geri Bildirimi:
                          </p>
                          <p className="text-sm whitespace-pre-wrap text-gray-200">
                            {grade.feedback}
                          </p>
                        </div>
                      )}
                      {gradedAt && (
                        <p className="text-xs text-gray-500 mt-3">
                          Değerlendirme Tarihi: {format(gradedAt, 'dd MMMM yyyy HH:mm')}
                        </p>
                      )}
                    </div>
                  </div>
                </Card>
              );
            })}
        </div>
      )}
    </div>
  );
};

