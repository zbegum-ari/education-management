import { useMemo, useEffect } from 'react';
import { useAuthStore } from '../store/authStore';
import { useDataStore } from '../store/dataStore';
import { Card } from '../components/Card';
import { SimpleChart } from '../components/SimpleChart';
import { Loading } from '../components/Loading';
import { format } from 'date-fns';

export const Dashboard = () => {
  const { user, isAuthenticated } = useAuthStore();
  const { assignments, submissions, grades, announcements, classes, isLoading, fetchAll } = useDataStore();

  // Fetch data on mount
  useEffect(() => {
    if (isAuthenticated) {
      const loadData = async () => {
        try {
          await fetchAll();
        } catch (error) {
          console.error('Error loading dashboard data:', error);
        }
      };
      loadData();
    }
  }, [isAuthenticated, fetchAll]);
  const isTeacher = user?.role === 'teacher';

  // Öğretmen için: sadece kendi ödevleri
  // Öğrenci için: sadece kendi sınıfındaki ödevler
  const userAssignments = useMemo(() => {
    if (!user || !Array.isArray(assignments)) return [];
    
    if (isTeacher) {
      return assignments.filter((a) => a.teacherId === user.id);
    } else {
      // Öğrencinin sınıfını bul (user.classId veya classes array'inden)
      const studentClassId = user.classId || classes.find((c) => {
        if ('students' in c && Array.isArray(c.students)) {
          return c.students.some((s: any) => s.id === user.id);
        }
        return 'studentIds' in c && c.studentIds.includes(user.id);
      })?.id;
      
      if (!studentClassId) return [];
      return assignments.filter((a) => a.classId === studentClassId);
    }
  }, [assignments, classes, user, isTeacher]);

  const pendingAssignments = useMemo(() => {
    if (isTeacher || !user || !Array.isArray(submissions)) return [];
    return userAssignments.filter((a) => {
      const submission = submissions.find(
        (s) => s?.assignmentId === a.id && s?.studentId === user.id
      );
      return !submission;
    });
  }, [userAssignments, submissions, user, isTeacher]);

  const userGrades = useMemo(() => {
    if (!user || !Array.isArray(grades) || !Array.isArray(assignments)) return [];
    
    if (isTeacher) {
      return grades.filter((g) => {
        const assignment = assignments.find((a) => a?.id === g?.assignmentId);
        return assignment?.teacherId === user.id;
      });
    } else {
      return grades.filter((g) => g?.studentId === user.id);
    }
  }, [grades, assignments, user, isTeacher]);

  // Öğretmen için: sadece kendi sınıflarındaki duyurular
  // Öğrenci için: sadece kendi sınıfındaki duyurular
  const userAnnouncements = useMemo(() => {
    if (!user || !Array.isArray(announcements) || !Array.isArray(classes)) return [];
    
    if (isTeacher) {
      const teacherClassIds = classes
        .filter((c) => c?.teacherId === user.id)
        .map((c) => c.id);
      return announcements.filter((a) => a?.classId && teacherClassIds.includes(a.classId));
    } else {
      // Öğrencinin sınıfını bul
      const studentClassId = user.classId || classes.find((c) => {
        if ('students' in c && Array.isArray(c.students)) {
          return c.students.some((s: any) => s.id === user.id);
        }
        return 'studentIds' in c && c.studentIds.includes(user.id);
      })?.id;
      
      if (!studentClassId) return [];
      return announcements.filter((a) => a?.classId === studentClassId);
    }
  }, [announcements, classes, user, isTeacher]);

  // Öğretmen için: kendi ödevlerine yapılan teslimler
  const teacherSubmissions = useMemo(() => {
    if (!isTeacher || !user || !Array.isArray(submissions) || !Array.isArray(assignments)) return [];
    return submissions.filter((s) => {
      const assignment = assignments.find((a) => a?.id === s?.assignmentId);
      return assignment?.teacherId === user.id;
    });
  }, [submissions, assignments, user, isTeacher]);

  const stats = isTeacher
    ? {
        totalAssignments: userAssignments.length,
        totalSubmissions: teacherSubmissions.length,
        gradedSubmissions: userGrades.length,
        pendingGrades: teacherSubmissions.length - userGrades.length,
      }
    : {
        totalAssignments: userAssignments.length,
        completedAssignments: userAssignments.length - pendingAssignments.length,
        pendingAssignments: pendingAssignments.length,
        averageGrade:
          userGrades.length > 0
            ? (
                userGrades.reduce((sum, g) => sum + g.grade, 0) /
                userGrades.length
              ).toFixed(1)
            : '0',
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
        <h1 className="text-3xl font-bold mb-2">Hoş Geldiniz, {user?.name}!</h1>
        <p className="text-gray-400">
          {isTeacher
            ? 'Eğitim yönetim panelinize hoş geldiniz'
            : 'Öğrenci paneline hoş geldiniz'}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {isTeacher ? (
          <>
            <Card hover className="bg-gradient-to-br from-cyan-500/10 via-blue-500/10 to-indigo-500/10 border-cyan-400/30">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-cyan-300/80 mb-1 font-medium">Toplam Ödev/Sınav</p>
                  <p className="text-3xl font-bold bg-gradient-to-r from-cyan-300 to-blue-300 bg-clip-text text-transparent">{stats.totalAssignments}</p>
                </div>
                <div className="text-5xl opacity-80">📝</div>
              </div>
            </Card>
            <Card hover className="bg-gradient-to-br from-emerald-500/10 via-teal-500/10 to-cyan-500/10 border-emerald-400/30">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-emerald-300/80 mb-1 font-medium">Toplam Teslim</p>
                  <p className="text-3xl font-bold bg-gradient-to-r from-emerald-300 to-teal-300 bg-clip-text text-transparent">{stats.totalSubmissions}</p>
                </div>
                <div className="text-5xl opacity-80">✅</div>
              </div>
            </Card>
            <Card hover className="bg-gradient-to-br from-amber-500/10 via-yellow-500/10 to-orange-500/10 border-amber-400/30">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-amber-300/80 mb-1 font-medium">Değerlendirilen</p>
                  <p className="text-3xl font-bold bg-gradient-to-r from-amber-300 to-yellow-300 bg-clip-text text-transparent">{stats.gradedSubmissions}</p>
                </div>
                <div className="text-5xl opacity-80">⭐</div>
              </div>
            </Card>
            <Card hover className="bg-gradient-to-br from-rose-500/10 via-pink-500/10 to-fuchsia-500/10 border-rose-400/30">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-rose-300/80 mb-1 font-medium">Bekleyen</p>
                  <p className="text-3xl font-bold bg-gradient-to-r from-rose-300 to-pink-300 bg-clip-text text-transparent">{stats.pendingGrades}</p>
                </div>
                <div className="text-5xl opacity-80">⏳</div>
              </div>
            </Card>
          </>
        ) : (
          <>
            <Card hover className="bg-gradient-to-br from-cyan-500/10 via-blue-500/10 to-indigo-500/10 border-cyan-400/30">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-cyan-300/80 mb-1 font-medium">Toplam Ödev/Sınav</p>
                  <p className="text-3xl font-bold bg-gradient-to-r from-cyan-300 to-blue-300 bg-clip-text text-transparent">{stats.totalAssignments}</p>
                </div>
                <div className="text-5xl opacity-80">📝</div>
              </div>
            </Card>
            <Card hover className="bg-gradient-to-br from-emerald-500/10 via-teal-500/10 to-cyan-500/10 border-emerald-400/30">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-emerald-300/80 mb-1 font-medium">Tamamlanan</p>
                  <p className="text-3xl font-bold bg-gradient-to-r from-emerald-300 to-teal-300 bg-clip-text text-transparent">{stats.completedAssignments}</p>
                </div>
                <div className="text-5xl opacity-80">✅</div>
              </div>
            </Card>
            <Card hover className="bg-gradient-to-br from-rose-500/10 via-pink-500/10 to-fuchsia-500/10 border-rose-400/30">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-rose-300/80 mb-1 font-medium">Bekleyen</p>
                  <p className="text-3xl font-bold bg-gradient-to-r from-rose-300 to-pink-300 bg-clip-text text-transparent">{stats.pendingAssignments}</p>
                </div>
                <div className="text-5xl opacity-80">⏳</div>
              </div>
            </Card>
            <Card hover className="bg-gradient-to-br from-amber-500/10 via-yellow-500/10 to-orange-500/10 border-amber-400/30">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-amber-300/80 mb-1 font-medium">Ortalama Not</p>
                  <p className="text-3xl font-bold bg-gradient-to-r from-amber-300 to-yellow-300 bg-clip-text text-transparent">{stats.averageGrade}</p>
                </div>
                <div className="text-5xl opacity-80">⭐</div>
              </div>
            </Card>
          </>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {userAnnouncements.length > 0 && (
          <Card>
            <h2 className="text-xl font-bold mb-4">Son Duyurular</h2>
            <div className="space-y-3">
              {userAnnouncements.slice(0, 3).map((announcement) => (
                <div
                  key={announcement.id}
                  className="p-4 bg-gradient-to-br from-slate-800/60 to-slate-900/60 rounded-xl border border-cyan-500/20 hover:border-cyan-400/40 hover:from-slate-800/80 hover:to-slate-900/80 transition-all duration-300 shadow-lg shadow-cyan-900/10"
                >
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-medium bg-gradient-to-r from-cyan-300 to-blue-300 bg-clip-text text-transparent">{announcement.title}</h3>
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                      announcement.priority === 'high' ? 'bg-gradient-to-r from-rose-600/30 to-pink-600/30 text-rose-300 border border-rose-500/30' :
                      announcement.priority === 'medium' ? 'bg-gradient-to-r from-amber-600/30 to-yellow-600/30 text-amber-300 border border-amber-500/30' :
                      'bg-gradient-to-r from-cyan-600/30 to-blue-600/30 text-cyan-300 border border-cyan-500/30'
                    }`}>
                      {announcement.priority === 'high' ? 'Yüksek' :
                       announcement.priority === 'medium' ? 'Orta' : 'Düşük'}
                    </span>
                  </div>
                  <p className="text-sm text-gray-400 line-clamp-2">{announcement.content}</p>
                  <p className="text-xs text-gray-500 mt-2">
                    {announcement.createdAt && !isNaN(new Date(announcement.createdAt).getTime())
                      ? format(new Date(announcement.createdAt), 'dd MMMM yyyy')
                      : 'Tarih bilgisi yok'}
                  </p>
                </div>
              ))}
            </div>
          </Card>
        )}

        {userAssignments.length > 0 && (
          <Card>
            <h2 className="text-xl font-bold mb-4">
              {isTeacher ? 'Son Ödevler ve Sınavlar' : 'Yaklaşan Ödevler/Sınavlar'}
            </h2>
            <div className="space-y-3">
              {(isTeacher ? userAssignments : pendingAssignments)
                .slice(0, 5)
                .map((assignment) => (
                  <div
                    key={assignment.id}
                    className="flex items-center justify-between p-4 bg-gradient-to-br from-slate-800/60 to-slate-900/60 rounded-xl border border-cyan-500/20 hover:border-cyan-400/40 hover:from-slate-800/80 hover:to-slate-900/80 transition-all duration-300 shadow-lg shadow-cyan-900/10"
                  >
                    <div>
                      <h3 className="font-medium">{assignment.title}</h3>
                      <p className="text-sm text-gray-400">
                        {assignment.type === 'homework' ? 'Ödev' : 'Sınav'} •{' '}
                        {assignment.dueDate && !isNaN(new Date(assignment.dueDate).getTime())
                          ? format(new Date(assignment.dueDate), 'dd MMMM yyyy')
                          : 'Tarih bilgisi yok'}
                      </p>
                    </div>
                    <span className="px-3 py-1.5 bg-gradient-to-r from-cyan-500/20 to-blue-500/20 text-cyan-300 rounded-full text-sm font-medium border border-cyan-500/30 shadow-md">
                      {assignment.type === 'homework' ? '📝' : '📋'}
                    </span>
                  </div>
                ))}
            </div>
          </Card>
        )}
      </div>

      {isTeacher && userGrades.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <SimpleChart
            title="Not Dağılımı"
            data={[
              {
                label: '90-100',
                value: userGrades.filter((g) => g.grade >= 90).length,
                color: 'bg-gradient-to-r from-green-500 to-green-600',
              },
              {
                label: '70-89',
                value: userGrades.filter((g) => g.grade >= 70 && g.grade < 90).length,
                color: 'bg-gradient-to-r from-blue-500 to-blue-600',
              },
              {
                label: '50-69',
                value: userGrades.filter((g) => g.grade >= 50 && g.grade < 70).length,
                color: 'bg-gradient-to-r from-yellow-500 to-yellow-600',
              },
              {
                label: '0-49',
                value: userGrades.filter((g) => g.grade < 50).length,
                color: 'bg-gradient-to-r from-red-500 to-red-600',
              },
            ]}
          />
          <SimpleChart
            title="Aylık Ödev/Sınav Oluşturma"
            type="line"
            data={userAssignments
              .filter((a) => a.createdAt && !isNaN(new Date(a.createdAt).getTime()))
              .reduce((acc, assignment) => {
                const month = format(new Date(assignment.createdAt), 'MMM');
                const existing = acc.find((a) => a.label === month);
                if (existing) {
                  existing.value += 1;
                } else {
                  acc.push({ label: month, value: 1 });
                }
                return acc;
              }, [] as { label: string; value: number }[])
              .slice(-6)}
          />
        </div>
      )}
      
      {!isTeacher && userGrades.length > 0 && (
        <Card>
          <h2 className="text-xl font-bold mb-4">Not Geçmişi</h2>
          <div className="space-y-3">
            {userGrades.slice(0, 5).map((grade) => {
              const assignment = userAssignments.find((a) => a.id === grade.assignmentId);
              return (
                <div
                  key={grade.id}
                  className="p-4 bg-gradient-to-br from-slate-800/60 to-slate-900/60 rounded-xl border border-cyan-500/20 hover:border-cyan-400/40 transition-all duration-300"
                >
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-medium">{assignment?.title || grade.assignmentTitle}</h3>
                    <span className={`px-3 py-1 rounded-full text-sm font-bold ${
                      grade.grade >= 90 ? 'bg-gradient-to-r from-emerald-600/30 to-teal-600/30 text-emerald-300 border border-emerald-500/30' :
                      grade.grade >= 70 ? 'bg-gradient-to-r from-cyan-600/30 to-blue-600/30 text-cyan-300 border border-cyan-500/30' :
                      grade.grade >= 50 ? 'bg-gradient-to-r from-amber-600/30 to-yellow-600/30 text-amber-300 border border-amber-500/30' :
                      'bg-gradient-to-r from-rose-600/30 to-pink-600/30 text-rose-300 border border-rose-500/30'
                    }`}>
                      {grade.grade}/100
                    </span>
                  </div>
                  {grade.feedback && (
                    <p className="text-sm text-gray-400 line-clamp-2">{grade.feedback}</p>
                  )}
                  <p className="text-xs text-gray-500 mt-2">
                    {grade.gradedAt && !isNaN(new Date(grade.gradedAt).getTime())
                      ? format(new Date(grade.gradedAt), 'dd MMMM yyyy')
                      : 'Tarih bilgisi yok'}
                  </p>
                </div>
              );
            })}
          </div>
        </Card>
      )}
    </div>
  );
};

