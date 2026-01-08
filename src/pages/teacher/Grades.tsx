import { useState, useMemo, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useAuthStore } from '../../store/authStore';
import { useDataStore } from '../../store/dataStore';
import { useNotificationStore } from '../../store/notificationStore';
import { useToastContext } from '../../context/ToastContext';
import { authApi } from '../../services/authApi';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { Loading } from '../../components/Loading';
import { format } from 'date-fns';

interface GradeForm {
  assignmentId: string;
  studentId: string;
  grade: number;
  feedback: string;
}

export const TeacherGrades = () => {
  const { user } = useAuthStore();
  const { 
    assignments, 
    submissions, 
    grades, 
    addGrade, 
    classes, 
    isLoading,
    fetchAssignments,
    fetchSubmissions,
    fetchGrades,
    fetchClasses,
  } = useDataStore();
  const { addNotification } = useNotificationStore();
  const { showToast } = useToastContext();
  const [selectedSubmission, setSelectedSubmission] = useState<string | null>(null);
  const [filterClassId, setFilterClassId] = useState<string>('');
  const [filterAssignmentId, setFilterAssignmentId] = useState<string>('');
  const [students, setStudents] = useState<any[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { register, handleSubmit, reset, formState: { errors }, watch, setValue } = useForm<GradeForm>();

  // Fetch data on mount
  useEffect(() => {
    const loadData = async () => {
      try {
        await Promise.all([
          fetchAssignments(),
          fetchSubmissions(),
          fetchGrades(),
          fetchClasses(),
        ]);
        // Fetch students from API
        const studentsData = await authApi.getStudents();
        setStudents(Array.isArray(studentsData) ? studentsData : []);
      } catch (error) {
        console.error('Error loading data:', error);
        showToast('Veriler yüklenirken bir hata oluştu!', 'error');
      }
    };
    loadData();
  }, [fetchAssignments, fetchSubmissions, fetchGrades, fetchClasses, showToast]);

  // Get all students (from API)
  const getAllStudents = () => students;

  const teacherClasses = useMemo(() => {
    if (!user || !Array.isArray(classes)) return [];
    return classes.filter((c) => c?.teacherId === user.id);
  }, [classes, user]);

  const teacherAssignments = useMemo(() => {
    if (!user || !Array.isArray(assignments)) return [];
    let filtered = assignments.filter((a) => a?.teacherId === user.id);
    
    // Sınıf bazlı filtreleme
    if (filterClassId) {
      filtered = filtered.filter((a) => a?.classId === filterClassId);
    }
    
    return filtered;
  }, [assignments, user, filterClassId]);

  const ungradedSubmissions = useMemo(() => {
    if (!Array.isArray(submissions) || !Array.isArray(grades)) return [];
    return submissions.filter((s) => {
      if (!s || !s.id) return false;
      const hasGrade = grades.some(
        (g) => g?.assignmentId === s.assignmentId && g?.studentId === s.studentId
      );
      const belongsToTeacher = teacherAssignments.some(
        (a) => a?.id === s.assignmentId
      );
      
      // Ödev bazlı filtreleme
      if (filterAssignmentId && s.assignmentId !== filterAssignmentId) {
        return false;
      }
      
      return !hasGrade && belongsToTeacher;
    });
  }, [submissions, grades, teacherAssignments, filterAssignmentId]);

  const gradedSubmissions = useMemo(() => {
    if (!Array.isArray(submissions) || !Array.isArray(grades)) return [];
    return submissions.filter((s) => {
      if (!s || !s.id) return false;
      const hasGrade = grades.some(
        (g) => g?.assignmentId === s.assignmentId && g?.studentId === s.studentId
      );
      const belongsToTeacher = teacherAssignments.some(
        (a) => a?.id === s.assignmentId
      );
      
      // Ödev bazlı filtreleme
      if (filterAssignmentId && s.assignmentId !== filterAssignmentId) {
        return false;
      }
      
      return hasGrade && belongsToTeacher;
    });
  }, [submissions, grades, teacherAssignments, filterAssignmentId]);

  const onSubmit = async (data: GradeForm) => {
    setIsSubmitting(true);
    try {
      // addGrade API'de createOrUpdateGrade yapar (mevcut varsa günceller, yoksa oluşturur)
      await addGrade({
        assignmentId: data.assignmentId,
        studentId: data.studentId,
        grade: data.grade,
        feedback: data.feedback,
      });
      
      const existingGrade = Array.isArray(grades) ? grades.find(
        (g) => g?.assignmentId === data.assignmentId && g?.studentId === data.studentId
      ) : null;
      
      showToast(existingGrade ? 'Not başarıyla güncellendi!' : 'Not başarıyla verildi!', 'success');
      
      // Öğrenciye bildirim gönder
      const assignment = Array.isArray(assignments) 
        ? assignments.find((a) => a?.id === data.assignmentId)
        : null;
      if (assignment) {
        await addNotification({
          userId: data.studentId,
          title: `📝 ${assignment.title} - Not Verildi`,
          message: `${assignment.title} ödevi için notunuz: ${data.grade}/100${data.feedback ? '\n\n' + data.feedback : ''}`,
          type: 'success',
          link: '/my-grades',
        });
      }
      
      // Refresh grades to show updated data
      await fetchGrades();
      
      reset();
      setSelectedSubmission(null);
    } catch (error: any) {
      showToast(error.message || 'Not verilemedi!', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGradeClick = (submissionId: string) => {
    if (!Array.isArray(submissions)) return;
    const submission = submissions.find((s) => s?.id === submissionId);
    if (!submission) return;

    // Mevcut not var mı kontrol et
    const existingGrade = Array.isArray(grades) ? grades.find(
      (g) => g?.assignmentId === submission.assignmentId && g?.studentId === submission.studentId
    ) : null;

    reset({
      assignmentId: submission.assignmentId,
      studentId: submission.studentId,
      grade: existingGrade?.grade || 0,
      feedback: existingGrade?.feedback || submission.feedback || '',
    });
    setSelectedSubmission(submissionId);
  };

  const handleEditGrade = (submissionId: string) => {
    handleGradeClick(submissionId);
    // Scroll to form
    setTimeout(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 100);
  };

  const selectedSubmissionData = useMemo(() => {
    if (!selectedSubmission || !Array.isArray(submissions)) return null;
    return submissions.find((s) => s?.id === selectedSubmission);
  }, [selectedSubmission, submissions]);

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
        <h1 className="text-3xl font-bold mb-2">Not Verme</h1>
        <p className="text-gray-400">Öğrenci teslimlerini değerlendirin ve not verin</p>
      </div>

      {selectedSubmissionData && (
        <Card>
          <h2 className="text-xl font-bold mb-4">
            {Array.isArray(grades) && grades.some((g) => g?.assignmentId === selectedSubmissionData.assignmentId && g?.studentId === selectedSubmissionData.studentId)
              ? 'Notu Düzenle'
              : 'Not Ver'}
          </h2>
          
          {/* Teslim Bilgileri */}
          <div className="mb-6 p-4 bg-gradient-to-br from-slate-800/60 to-slate-900/60 rounded-xl border border-cyan-500/20">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-lg font-bold text-cyan-300">
                  {Array.isArray(assignments) 
                    ? assignments.find((a) => a?.id === selectedSubmissionData.assignmentId)?.title
                    : 'Bilinmiyor'}
                </h3>
                <p className="text-sm text-gray-400 mt-1">
                  Öğrenci: {
                    Array.isArray(students)
                      ? students.find((s) => s?.id === selectedSubmissionData.studentId)?.name || 'Bilinmiyor'
                      : 'Bilinmiyor'
                  }
                </p>
              </div>
              <span className="text-xs text-gray-500">
                {selectedSubmissionData.submittedAt && !isNaN(new Date(selectedSubmissionData.submittedAt).getTime())
                  ? format(new Date(selectedSubmissionData.submittedAt), 'dd MMM yyyy HH:mm')
                  : 'Tarih bilgisi yok'}
              </span>
            </div>
            
            <div className="mb-3">
              <p className="text-xs text-cyan-300/80 mb-2 font-medium">Teslim İçeriği:</p>
              <div className="bg-slate-900/60 rounded-lg p-3 max-h-48 overflow-y-auto">
                <p className="text-sm whitespace-pre-wrap text-gray-200">
                  {selectedSubmissionData.content || 'İçerik yok'}
                </p>
              </div>
            </div>

            {selectedSubmissionData.files && selectedSubmissionData.files.length > 0 && (
              <div className="mb-3 pt-3 border-t border-cyan-500/20">
                <p className="text-xs text-cyan-300/80 mb-2 font-medium">Ekli Dosyalar:</p>
                <div className="space-y-1">
                  {selectedSubmissionData.files.map((file) => (
                    <div key={file.id} className="flex items-center justify-between text-xs text-gray-300 bg-slate-900/60 rounded p-2">
                      <span className="flex items-center gap-2">
                        <span>📎</span>
                        <span>{file.name}</span>
                        <span className="text-gray-500">({(file.size / 1024).toFixed(1)} KB)</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          if (file.base64) {
                            // Base64'ten dosya indir
                            try {
                              const byteCharacters = atob(file.base64);
                              const byteNumbers = new Array(byteCharacters.length);
                              for (let i = 0; i < byteCharacters.length; i++) {
                                byteNumbers[i] = byteCharacters.charCodeAt(i);
                              }
                              const byteArray = new Uint8Array(byteNumbers);
                              const blob = new Blob([byteArray], { type: file.type });
                              const url = URL.createObjectURL(blob);
                              const a = document.createElement('a');
                              a.href = url;
                              a.download = file.name;
                              document.body.appendChild(a);
                              a.click();
                              document.body.removeChild(a);
                              URL.revokeObjectURL(url);
                              showToast(`${file.name} indiriliyor...`, 'success');
                            } catch (error) {
                              showToast('Dosya indirilemedi!', 'error');
                            }
                          } else {
                            showToast('Dosya içeriği bulunamadı!', 'error');
                          }
                        }}
                        className="px-2 py-1 text-cyan-400 hover:text-cyan-300 hover:bg-cyan-500/10 rounded transition-colors"
                      >
                        İndir
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <input type="hidden" {...register('assignmentId')} />
            <input type="hidden" {...register('studentId')} />

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Not (0-100) <span className="text-red-400">*</span>
              </label>
              <input
                type="number"
                min="0"
                max="100"
                step="0.5"
                {...register('grade', {
                  required: 'Not gereklidir',
                  min: { value: 0, message: 'Not 0\'dan küçük olamaz' },
                  max: { value: 100, message: 'Not 100\'den büyük olamaz' },
                  valueAsNumber: true,
                })}
                className="w-full px-4 py-3 bg-slate-800/60 backdrop-blur-sm border border-cyan-500/30 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400 transition-all text-lg font-semibold"
                placeholder="0-100 arası bir not girin"
              />
              {errors.grade && (
                <p className="mt-1 text-sm text-red-400">{errors.grade.message}</p>
              )}
              {watch('grade') !== undefined && watch('grade') >= 0 && (
                <div className="mt-2 flex items-center gap-2">
                  <div className="flex-1 bg-slate-900/60 rounded-full h-2 overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${
                        watch('grade') >= 90 ? 'bg-gradient-to-r from-emerald-500 to-teal-500' :
                        watch('grade') >= 70 ? 'bg-gradient-to-r from-cyan-500 to-blue-500' :
                        watch('grade') >= 50 ? 'bg-gradient-to-r from-amber-500 to-yellow-500' :
                        'bg-gradient-to-r from-rose-500 to-pink-500'
                      }`}
                      style={{ width: `${watch('grade') || 0}%` }}
                    />
                  </div>
                  <span className="text-xs text-gray-400 min-w-[40px] text-right">
                    {watch('grade') || 0}/100
                  </span>
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Geri Bildirim
              </label>
              <textarea
                {...register('feedback')}
                rows={5}
                className="w-full px-4 py-3 bg-slate-800/60 backdrop-blur-sm border border-cyan-500/30 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400 transition-all"
                placeholder="Öğrenciye geri bildirim yazın... (Örn: Çok iyi çalışma, daha fazla detay ekleyebilirsin...)"
              />
            </div>

            <div className="flex gap-2">
              <Button type="submit" className="flex-1" size="lg" disabled={isSubmitting}>
                {isSubmitting 
                  ? 'Kaydediliyor...' 
                  : Array.isArray(grades) && grades.some((g) => g?.assignmentId === selectedSubmissionData.assignmentId && g?.studentId === selectedSubmissionData.studentId)
                    ? '✓ Notu Güncelle'
                    : '✓ Not Ver'}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setSelectedSubmission(null);
                  reset();
                }}
              >
                İptal
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Filtreler */}
      <Card>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Sınıf Filtrele
            </label>
            <select
              value={filterClassId}
              onChange={(e) => {
                setFilterClassId(e.target.value);
                setFilterAssignmentId(''); // Sınıf değişince ödev filtresini temizle
              }}
              className="w-full px-4 py-3 bg-slate-800/60 backdrop-blur-sm border border-cyan-500/30 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400 transition-all"
            >
              <option value="">Tüm Sınıflar</option>
              {teacherClasses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Ödev/Sınav Filtrele
            </label>
            <select
              value={filterAssignmentId}
              onChange={(e) => setFilterAssignmentId(e.target.value)}
              className="w-full px-4 py-3 bg-slate-800/60 backdrop-blur-sm border border-cyan-500/30 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400 transition-all"
            >
              <option value="">Tüm Ödevler/Sınavlar</option>
              {teacherAssignments.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.title} ({a.type === 'homework' ? 'Ödev' : 'Sınav'})
                </option>
              ))}
            </select>
          </div>
        </div>
      </Card>

      <div>
        <h2 className="text-2xl font-bold mb-4">Bekleyen Değerlendirmeler</h2>
        {ungradedSubmissions.length === 0 ? (
          <Card>
            <p className="text-center text-gray-400 py-8">
              Değerlendirilecek teslim bulunmuyor
            </p>
          </Card>
        ) : (
          <div className="space-y-3">
            {ungradedSubmissions.map((submission) => {
              const assignment = Array.isArray(assignments)
                ? assignments.find((a) => a?.id === submission.assignmentId)
                : null;
              const student = Array.isArray(students) 
                ? students.find((s) => s?.id === submission.studentId)
                : null;
              const studentClass = Array.isArray(classes) ? classes.find((c) => {
                if ('students' in c && Array.isArray(c.students)) {
                  return c.students.some((s: any) => s.id === submission.studentId);
                }
                return 'studentIds' in c && c.studentIds.includes(submission.studentId);
              }) : null;
              
              return (
                <Card key={submission.id} hover>
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h3 className="text-lg font-bold mb-2">
                        {assignment?.title}
                      </h3>
                      <div className="flex items-center gap-3 mb-2 text-sm">
                        <p className="text-gray-400">
                          👤 Öğrenci: <span className="text-gray-200 font-medium">{student?.name || 'Bilinmiyor'}</span>
                        </p>
                        {studentClass && (
                          <p className="text-gray-500">
                            📚 {studentClass.name}
                          </p>
                        )}
                      </div>
                      <div className="bg-gradient-to-br from-slate-800/60 to-slate-900/60 rounded-xl p-4 mb-3 border border-cyan-500/20">
                        <p className="text-sm whitespace-pre-wrap text-gray-200">
                          {submission.content}
                        </p>
                      </div>
                      {submission.files && submission.files.length > 0 && (
                        <div className="mb-3 p-3 bg-gradient-to-br from-slate-800/60 to-slate-900/60 rounded-xl border border-cyan-500/20">
                          <p className="text-xs text-cyan-300/80 mb-2 font-medium">Ekli Dosyalar:</p>
                          <div className="space-y-1">
                            {submission.files.map((file) => (
                              <div key={file.id} className="flex items-center justify-between text-xs text-gray-300">
                                <span className="flex items-center gap-2">
                                  <span>📎</span>
                                  <span>{file.name}</span>
                                  <span className="text-gray-500">({(file.size / 1024).toFixed(1)} KB)</span>
                                </span>
                                <button
                                  onClick={() => {
                                    if (file.base64) {
                                      // Base64'ten dosya indir
                                      try {
                                        const byteCharacters = atob(file.base64);
                                        const byteNumbers = new Array(byteCharacters.length);
                                        for (let i = 0; i < byteCharacters.length; i++) {
                                          byteNumbers[i] = byteCharacters.charCodeAt(i);
                                        }
                                        const byteArray = new Uint8Array(byteNumbers);
                                        const blob = new Blob([byteArray], { type: file.type });
                                        const url = URL.createObjectURL(blob);
                                        const a = document.createElement('a');
                                        a.href = url;
                                        a.download = file.name;
                                        document.body.appendChild(a);
                                        a.click();
                                        document.body.removeChild(a);
                                        URL.revokeObjectURL(url);
                                        showToast(`${file.name} indiriliyor...`, 'success');
                                      } catch (error) {
                                        showToast('Dosya indirilemedi!', 'error');
                                      }
                                    } else {
                                      showToast('Dosya içeriği bulunamadı!', 'error');
                                    }
                                  }}
                                  className="px-2 py-1 text-cyan-400 hover:text-cyan-300 hover:bg-cyan-500/10 rounded transition-colors"
                                >
                                  İndir
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      <p className="text-xs text-gray-500">
                        Teslim: {
                          submission.submittedAt && !isNaN(new Date(submission.submittedAt).getTime())
                            ? format(new Date(submission.submittedAt), 'dd MMMM yyyy HH:mm')
                            : 'Tarih bilgisi yok'
                        }
                      </p>
                    </div>
                    <Button
                      variant="primary"
                      onClick={() => handleGradeClick(submission.id)}
                      className="ml-4"
                    >
                      Not Ver
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      <div>
        <h2 className="text-2xl font-bold mb-4">Değerlendirilmiş Teslimler</h2>
        {gradedSubmissions.length === 0 ? (
          <Card>
            <p className="text-center text-gray-400 py-8">
              Henüz değerlendirilmiş teslim yok
            </p>
          </Card>
        ) : (
          <div className="space-y-3">
            {gradedSubmissions.map((submission) => {
              const assignment = Array.isArray(assignments)
                ? assignments.find((a) => a?.id === submission.assignmentId)
                : null;
              const student = Array.isArray(students) ? students.find((s) => s?.id === submission.studentId) : null;
              const studentClass = Array.isArray(classes) ? classes.find((c) => {
                if ('students' in c && Array.isArray(c.students)) {
                  return c.students.some((s: any) => s.id === submission.studentId);
                }
                return 'studentIds' in c && c.studentIds.includes(submission.studentId);
              }) : null;
              const grade = Array.isArray(grades) ? grades.find(
                (g) =>
                  g?.assignmentId === submission.assignmentId &&
                  g?.studentId === submission.studentId
              ) : null;
              
              const gradeColor = grade?.grade 
                ? grade.grade >= 90 ? 'from-emerald-600/30 to-teal-600/30 text-emerald-300 border-emerald-500/30' :
                  grade.grade >= 70 ? 'from-cyan-600/30 to-blue-600/30 text-cyan-300 border-cyan-500/30' :
                  grade.grade >= 50 ? 'from-amber-600/30 to-yellow-600/30 text-amber-300 border-amber-500/30' :
                  'from-rose-600/30 to-pink-600/30 text-rose-300 border-rose-500/30'
                : '';
              
              return (
                <Card key={submission.id} hover>
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="text-lg font-bold">{assignment?.title}</h3>
                        <span className={`px-2.5 py-1 bg-gradient-to-r ${gradeColor} rounded-full text-sm font-bold border`}>
                          {grade?.grade}/100
                        </span>
                      </div>
                      <div className="flex items-center gap-3 mb-2 text-sm">
                        <p className="text-gray-400">
                          👤 Öğrenci: <span className="text-gray-200 font-medium">{student?.name || 'Bilinmiyor'}</span>
                        </p>
                        {studentClass && (
                          <p className="text-gray-500">
                            📚 {studentClass.name}
                          </p>
                        )}
                      </div>
                      {grade?.feedback && (
                        <div className="bg-gradient-to-br from-slate-800/60 to-slate-900/60 rounded-xl p-4 mb-2 border border-cyan-500/20">
                          <p className="text-sm font-medium text-cyan-300 mb-2">
                            Geri Bildirim:
                          </p>
                          <p className="text-sm whitespace-pre-wrap text-gray-200">
                            {grade.feedback}
                          </p>
                        </div>
                      )}
                      <div className="flex items-center justify-between mt-3 pt-3 border-t border-cyan-500/20">
                        <p className="text-xs text-gray-500">
                          📅 Değerlendirme: {
                            grade?.gradedAt && !isNaN(new Date(grade.gradedAt).getTime())
                              ? format(new Date(grade.gradedAt), 'dd MMMM yyyy HH:mm')
                              : 'Tarih bilgisi yok'
                          }
                        </p>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleEditGrade(submission.id)}
                        >
                          ✏️ Düzenle
                        </Button>
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

