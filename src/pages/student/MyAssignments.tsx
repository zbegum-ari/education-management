import { useState, useMemo, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useAuthStore } from '../../store/authStore';
import { useDataStore } from '../../store/dataStore';
import { useNotificationStore } from '../../store/notificationStore';
import { useToastContext } from '../../context/ToastContext';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { FileUpload } from '../../components/FileUpload';
import { FilterDropdown } from '../../components/FilterDropdown';
import { Loading } from '../../components/Loading';
import { format } from 'date-fns';

interface SubmissionForm {
  content: string;
}

interface FileWithId {
  id: string;
  file: File;
}

export const StudentAssignments = () => {
  const { user } = useAuthStore();
  const { 
    assignments, 
    submissions, 
    grades,
    addSubmission, 
    classes, 
    isLoading,
    fetchAssignments,
    fetchSubmissions,
    fetchGrades,
    fetchClasses,
  } = useDataStore();
  const { addNotification } = useNotificationStore();
  const { showToast } = useToastContext();
  const [selectedAssignment, setSelectedAssignment] = useState<string | null>(null);
  const [filterType, setFilterType] = useState('');
  const [selectedFiles, setSelectedFiles] = useState<FileWithId[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { register, handleSubmit, reset, formState: { errors } } = useForm<SubmissionForm>();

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
      } catch (error) {
        console.error('Error loading data:', error);
        showToast('Veriler yüklenirken bir hata oluştu!', 'error');
      }
    };
    loadData();
  }, [fetchAssignments, fetchSubmissions, fetchGrades, fetchClasses, showToast]);

  // Öğrenciye atanmış ödevler ve sınavlar - sadece kendi sınıfındaki ödevler
  const allAssignments = useMemo(() => {
    if (!user || !Array.isArray(assignments) || !Array.isArray(classes)) return [];
    
    // Öğrencinin sınıfını bul (user.classId veya classes array'inden)
    const studentClassId = user.classId || classes.find((c) => {
      if ('students' in c && Array.isArray(c.students)) {
        return c.students.some((s: any) => s.id === user.id);
      }
      return 'studentIds' in c && c.studentIds.includes(user.id);
    })?.id;
    
    if (!studentClassId) {
      // Öğrenci henüz bir sınıfa atanmamış
      return [];
    }
    
    // Sadece öğrencinin sınıfındaki ödevleri göster
    return assignments.filter((a) => a?.classId === studentClassId);
  }, [assignments, classes, user]);
  
  // Öğrencinin sınıfını kontrol et
  const studentClass = useMemo(() => {
    if (user?.classId) {
      return classes.find((c) => c.id === user.classId);
    }
    return classes.find((c) => 
      'students' in c && Array.isArray(c.students)
        ? c.students.some((s: any) => s.id === user?.id)
        : 'studentIds' in c && c.studentIds.includes(user?.id || '')
    );
  }, [classes, user?.id, user?.classId]);

  const filteredAssignments = useMemo(() => {
    let filtered = allAssignments;
    if (filterType) {
      filtered = filtered.filter((a) => a.type === filterType);
    }
    return filtered;
  }, [allAssignments, filterType]);

  const onSubmit = async (data: SubmissionForm) => {
    if (!selectedAssignment || !user) return;

    if (!Array.isArray(assignments) || !Array.isArray(submissions)) {
      showToast('Veri yüklenirken bir sorun oluştu!', 'error');
      return;
    }

    const assignment = assignments.find((a) => a?.id === selectedAssignment);
    if (!assignment) {
      showToast('Ödev bulunamadı!', 'error');
      return;
    }

    // Zaten teslim edilmiş mi kontrol et
    const existingSubmission = submissions.find(
      (s) => s?.assignmentId === selectedAssignment && s?.studentId === user.id
    );
    if (existingSubmission) {
      showToast('Bu ödev zaten teslim edilmiş!', 'warning');
      return;
    }

    setIsSubmitting(true);

    try {
      // Dosyaları Base64'e çevir
    const convertFileToBase64 = (file: File): Promise<string> => {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const base64 = reader.result as string;
          // "data:image/png;base64," gibi prefix'i kaldır
          const base64Data = base64.split(',')[1] || base64;
          resolve(base64Data);
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
    };

    // Tüm dosyaları Base64'e çevir
    const convertFilesToBase64 = async () => {
      const filesWithBase64 = await Promise.all(
        selectedFiles.map(async (fileWithId) => {
          try {
            const base64 = await convertFileToBase64(fileWithId.file);
            return {
              id: fileWithId.id,
              name: fileWithId.file.name,
              size: fileWithId.file.size,
              type: fileWithId.file.type,
              base64,
            };
          } catch (error) {
            // Error logged via toast notification
            showToast(`${fileWithId.file.name} yüklenemedi!`, 'error');
            return null;
          }
        })
      );
      return filesWithBase64.filter((f) => f !== null) as Array<{
        id: string;
        name: string;
        size: number;
        type: string;
        base64: string;
      }>;
    };

    const submissionFiles = selectedFiles.length > 0 ? await convertFilesToBase64() : [];

    await addSubmission({
      assignmentId: selectedAssignment,
      content: data.content,
      files: submissionFiles.length > 0 ? submissionFiles.map(f => ({
        name: f.name,
        size: f.size,
        type: f.type,
        base64: f.base64,
      })) : undefined,
    });

      reset();
      setSelectedAssignment(null);
      setSelectedFiles([]);
      const assignmentType = assignment.type === 'homework' ? 'Ödev' : 'Sınav';
      showToast(`${assignmentType} başarıyla teslim edildi!`, 'success');
      
      // Öğretmene bildirim gönder
      await addNotification({
        userId: assignment.teacherId,
        title: `📝 Yeni Teslim: ${assignment.title}`,
        message: `${user?.name} adlı öğrenci "${assignment.title}" ${assignmentType === 'Ödev' ? 'ödevini' : 'sınavını'} teslim etti.`,
        type: 'info',
        link: '/grades',
      });

      // Refresh submissions to show new submission
      await fetchSubmissions();
    } catch (error) {
      showToast('Teslim sırasında bir hata oluştu!', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const isSubmitted = (assignmentId: string) => {
    if (!user || !Array.isArray(submissions)) return false;
    return submissions.some(
      (s) => s?.assignmentId === assignmentId && s?.studentId === user.id
    );
  };

  const getSubmission = (assignmentId: string) => {
    if (!user || !Array.isArray(submissions)) return null;
    return submissions.find(
      (s) => s?.assignmentId === assignmentId && s?.studentId === user.id
    );
  };

  const getGrade = (assignmentId: string) => {
    if (!user || !Array.isArray(grades)) return null;
    return grades.find(
      (g) => g?.assignmentId === assignmentId && g?.studentId === user.id
    );
  };

  const isOverdue = (dueDate: string) => {
    if (!dueDate || isNaN(new Date(dueDate).getTime())) return false;
    return new Date(dueDate) < new Date();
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
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">Ödevlerim ve Sınavlarım</h1>
          <p className="text-gray-400">Ödevlerinizi ve sınavlarınızı görüntüleyin ve teslim edin</p>
        </div>
        <FilterDropdown
          options={[
            { value: '', label: 'Tümü' },
            { value: 'homework', label: 'Ödevler' },
            { value: 'exam', label: 'Sınavlar' },
          ]}
          value={filterType}
          onChange={setFilterType}
          placeholder="Filtrele"
        />
      </div>

      {selectedAssignment && (
        <Card>
          <h2 className="text-xl font-bold mb-4">
            {assignments.find((a) => a.id === selectedAssignment)?.type === 'homework' ? 'Ödev' : 'Sınav'} Teslim Et
          </h2>
          <div className="mb-4 p-4 bg-gradient-to-br from-slate-800/60 to-slate-900/60 rounded-xl border border-cyan-500/20 shadow-lg">
            <h3 className="font-bold mb-2">
              {assignments.find((a) => a.id === selectedAssignment)?.title}
            </h3>
            <p className="text-sm text-gray-400">
              {
                assignments.find((a) => a.id === selectedAssignment)
                  ?.description
              }
            </p>
          </div>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                {assignments.find((a) => a.id === selectedAssignment)?.type === 'homework' ? 'Teslim İçeriği' : 'Sınav Cevabı'}
              </label>
              <textarea
                {...register('content', { 
                  required: assignments.find((a) => a.id === selectedAssignment)?.type === 'homework' 
                    ? 'Teslim içeriği gereklidir' 
                    : 'Sınav cevabı gereklidir'
                })}
                rows={assignments.find((a) => a.id === selectedAssignment)?.type === 'homework' ? 6 : 8}
                className="w-full px-4 py-3 bg-slate-800/60 backdrop-blur-sm border border-cyan-500/30 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400 transition-all"
                placeholder={assignments.find((a) => a.id === selectedAssignment)?.type === 'homework' ? 'Ödevinizi buraya yazın...' : 'Sınav cevaplarınızı buraya yazın...'}
              />
              {errors.content && (
                <p className="mt-1 text-sm text-red-400">
                  {errors.content.message}
                </p>
              )}
            </div>

            {assignments.find((a) => a.id === selectedAssignment)?.type === 'homework' && (
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Dosya Ekle (Opsiyonel)
                </label>
                <FileUpload
                  multiple
                  accept=".pdf,.doc,.docx,.txt,.jpg,.png"
                  maxSize={10}
                  onFileSelect={(files) => {
                    const filesWithId = files.map((file) => ({
                      id: `${Date.now()}-${Math.random()}`,
                      file,
                    }));
                    setSelectedFiles((prev) => [...prev, ...filesWithId]);
                    showToast(`${files.length} dosya seçildi`, 'info');
                  }}
                />
                {selectedFiles.length > 0 && (
                  <div className="mt-3 p-3 bg-gradient-to-br from-slate-800/60 to-slate-900/60 rounded-xl border border-cyan-500/20">
                    <p className="text-xs text-cyan-300/80 mb-2 font-medium">Seçilen Dosyalar:</p>
                    <div className="space-y-2">
                      {selectedFiles.map((fileWithId, index) => (
                        <div key={fileWithId.id} className="flex items-center justify-between text-xs text-gray-300">
                          <span className="flex items-center gap-2">
                            <span>📎</span>
                            <span>{fileWithId.file.name}</span>
                            <span className="text-gray-500">({(fileWithId.file.size / 1024).toFixed(1)} KB)</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
                            }}
                            className="px-2 py-1 text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 rounded transition-colors"
                          >
                            Kaldır
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="flex gap-2">
              <Button type="submit" className="flex-1" disabled={isSubmitting}>
                {isSubmitting ? 'Teslim Ediliyor...' : 'Teslim Et'}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setSelectedAssignment(null);
                  setSelectedFiles([]);
                  reset();
                }}
              >
                İptal
              </Button>
            </div>
          </form>
        </Card>
      )}

      {!studentClass && (
        <Card>
          <div className="p-4 bg-gradient-to-r from-amber-500/10 via-yellow-500/10 to-orange-500/10 border border-amber-500/30 rounded-xl text-amber-300">
            <p className="font-medium mb-2">ℹ️ Henüz bir sınıfa atanmamışsınız</p>
            <p className="text-sm">Ödev ve sınavları görmek için öğretmeninizin sizi bir sınıfa eklemesi gerekmektedir.</p>
          </div>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filteredAssignments.length === 0 && studentClass ? (
          <Card>
            <p className="text-center text-gray-400 py-8">
              {allAssignments.length === 0
                ? 'Henüz ödev veya sınav bulunmuyor'
                : 'Filtre kriterlerinize uygun ödev/sınav bulunamadı'}
            </p>
          </Card>
        ) : filteredAssignments.length > 0 ? (
          filteredAssignments.map((assignment) => {
            const submitted = isSubmitted(assignment.id);
            const submission = getSubmission(assignment.id);
            const grade = getGrade(assignment.id);
            const overdue = assignment.dueDate ? isOverdue(assignment.dueDate) : false;

            return (
              <Card key={assignment.id} hover>
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-2xl">{assignment.type === 'homework' ? '📝' : '📋'}</span>
                      <h3 className="text-xl font-bold">{assignment.title}</h3>
                      <span className="px-2.5 py-1 bg-gradient-to-r from-cyan-600/30 to-blue-600/30 text-cyan-300 rounded-full text-xs font-medium border border-cyan-500/30 ml-auto">
                        {assignment.type === 'homework' ? 'Ödev' : 'Sınav'}
                      </span>
                    </div>
                    <p className="text-gray-400 text-sm mb-3">
                      {assignment.description}
                    </p>
                    <div className="flex items-center gap-4 text-sm mb-3">
                      <span className="text-gray-400">
                        Teslim: {
                          assignment.dueDate && !isNaN(new Date(assignment.dueDate).getTime())
                            ? format(new Date(assignment.dueDate), 'dd MMMM yyyy HH:mm')
                            : 'Tarih bilgisi yok'
                        }
                      </span>
                      {overdue && !submitted && (
                        <span className="px-2.5 py-1 bg-gradient-to-r from-rose-600/30 to-pink-600/30 text-rose-300 rounded-full text-xs font-medium border border-rose-500/30">
                          ⏰ Süresi Geçti
                        </span>
                      )}
                      {submitted && (
                        <span className="px-2.5 py-1 bg-gradient-to-r from-emerald-600/30 to-teal-600/30 text-emerald-300 rounded-full text-xs font-medium border border-emerald-500/30">
                          ✅ Teslim Edildi
                        </span>
                      )}
                      {grade && (
                        <span className="px-2.5 py-1 bg-gradient-to-r from-amber-600/30 to-yellow-600/30 text-amber-300 rounded-full text-xs font-bold border border-amber-500/30">
                          Not: {grade.grade}/100
                        </span>
                      )}
                    </div>
                    {submitted && submission && (
                      <div className="mt-3 p-4 bg-gradient-to-br from-slate-800/60 to-slate-900/60 rounded-xl border border-cyan-500/20">
                        <p className="text-xs text-cyan-300/80 mb-2 font-medium">Teslim Edilen:</p>
                        <p className="text-sm whitespace-pre-wrap text-gray-200 mb-3">
                          {submission.content}
                        </p>
                        {submission.files && submission.files.length > 0 && (
                          <div className="mb-3 pt-3 border-t border-cyan-500/20">
                            <p className="text-xs text-cyan-300/80 mb-2 font-medium">Ekli Dosyalar:</p>
                            <div className="space-y-1">
                              {submission.files.map((file) => (
                                <div key={file.id} className="flex items-center gap-2 text-xs text-gray-300">
                                  <span>📎</span>
                                  <span>{file.name}</span>
                                  <span className="text-gray-500">({(file.size / 1024).toFixed(1)} KB)</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                        {grade?.feedback && (
                          <div className="mt-3 pt-3 border-t border-cyan-500/20">
                            <p className="text-xs text-cyan-300/80 mb-2 font-medium">Geri Bildirim:</p>
                            <p className="text-sm text-gray-200">{grade.feedback}</p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
                {!submitted && (
                  <Button
                    variant={overdue ? 'danger' : 'primary'}
                    onClick={() => setSelectedAssignment(assignment.id)}
                    className="w-full"
                  >
                    {overdue ? 'Geç Teslim Et' : 'Teslim Et'}
                  </Button>
                )}
              </Card>
            );
          })
        ) : null}
      </div>
    </div>
  );
};

