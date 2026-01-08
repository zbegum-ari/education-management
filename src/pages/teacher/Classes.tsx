import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useAuthStore } from '../../store/authStore';
import { useDataStore } from '../../store/dataStore';
import { authApi } from '../../services/authApi';
import { useToastContext } from '../../context/ToastContext';
import type { Class } from '../../types';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { Modal } from '../../components/Modal';
import { EmptyState } from '../../components/EmptyState';
import { Loading } from '../../components/Loading';
import { format } from 'date-fns';

interface ClassForm {
  name: string;
  description: string;
}

export const TeacherClasses = () => {
  const { user } = useAuthStore();
  const { 
    classes, 
    addClass, 
    deleteClass, 
    addAnnouncement, 
    isLoading,
    fetchClasses,
  } = useDataStore();
  const { showToast } = useToastContext();
  const navigate = useNavigate();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [selectedClassForShare, setSelectedClassForShare] = useState<Class | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [students, setStudents] = useState<any[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { register, handleSubmit, reset, formState: { errors } } = useForm<ClassForm>();

  // Fetch data on mount
  useEffect(() => {
    fetchClasses();
    // Fetch students from API
    authApi.getStudents().then(setStudents).catch(console.error);
  }, [fetchClasses]);

  const teacherClasses = classes.filter((c) => c.teacherId === user?.id);
  
  // Get all students (from API)
  const getAllUsers = () => students;
  
  const getClassStudents = (classId: string) => {
    const classItem = classes.find((c) => c.id === classId);
    if (!classItem) return [];
    // API'den gelen class objesi students array'i içerir (studentIds değil)
    // Bu yüzden classItem.students kullanmalıyız
    if ('students' in classItem && Array.isArray(classItem.students)) {
      return classItem.students;
    }
    // Fallback: studentIds kullan (eski sistem için)
    const allUsers = getAllUsers();
    const studentIds = 'studentIds' in classItem ? classItem.studentIds : [];
    return allUsers.filter((u) => studentIds.includes(u.id));
  };
  
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(text);
    showToast('Kod panoya kopyalandı!', 'success');
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const onSubmit = async (data: ClassForm) => {
    if (!user) return;

    setIsSubmitting(true);
    try {
      await addClass({
        name: data.name,
        description: data.description,
      });
      reset();
      setIsModalOpen(false);
      showToast('Ders başarıyla oluşturuldu! Öğrenciler sınıf kodunu kullanarak katılabilir.', 'success');
    } catch (error: any) {
      showToast(error.message || 'Ders oluşturulamadı!', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Bu dersi silmek istediğinizden emin misiniz?')) {
      return;
    }

    try {
      await deleteClass(id);
      showToast('Ders silindi', 'success');
    } catch (error: any) {
      showToast(error.message || 'Ders silinemedi!', 'error');
    }
  };

  const handleShareAsAnnouncement = async (classItem: Class) => {
    if (!user) return;
    
    const announcementContent = `Merhaba öğrenciler! 🎓

"${classItem.name}" dersine katılmak için aşağıdaki sınıf kodunu kullanabilirsiniz:

📌 Sınıf Kodu: **${classItem.joinCode}**

Nasıl katılırım?
1. "Sınıfa Katıl" sayfasına gidin
2. Yukarıdaki sınıf kodunu girin
3. "Sınıfa Katıl" butonuna tıklayın

${classItem.description ? `\nDers Hakkında:\n${classItem.description}` : ''}

Katılımınızı bekliyorum! 👨‍🏫`;

    try {
      await addAnnouncement({
        title: `🎓 ${classItem.name} - Sınıf Katılım Kodu`,
        content: announcementContent,
        classId: classItem.id,
        priority: 'high',
      });
      setShareModalOpen(false);
      setSelectedClassForShare(null);
      showToast('Sınıf kodu duyuru olarak paylaşıldı!', 'success');
    } catch (error: any) {
      showToast(error.message || 'Duyuru yayınlanamadı!', 'error');
    }
  };

  const handleOpenShareModal = (classItem: Class) => {
    setSelectedClassForShare(classItem);
    setShareModalOpen(true);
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
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold mb-2">Dersler</h1>
          <p className="text-gray-400">Ders oluşturun ve sınıf kodunu öğrencilerinizle paylaşın</p>
        </div>
        <Button onClick={() => setIsModalOpen(true)}>
          ➕ Yeni Ders
        </Button>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          reset();
        }}
        title="Yeni Ders Oluştur"
        footer={
          <>
            <Button
              variant="outline"
              onClick={() => {
                setIsModalOpen(false);
                reset();
              }}
            >
              İptal
            </Button>
            <Button type="submit" form="class-form" disabled={isSubmitting}>
              {isSubmitting ? 'Oluşturuluyor...' : 'Oluştur'}
            </Button>
          </>
        }
      >
        <form id="class-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Ders Adı
            </label>
            <input
              type="text"
              {...register('name', { required: 'Ders adı gereklidir' })}
              className="w-full px-4 py-3 bg-slate-800/60 backdrop-blur-sm border border-cyan-500/30 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400 transition-all"
              placeholder="Örn: Matematik 101"
            />
            {errors.name && (
              <p className="mt-1 text-sm text-red-400">{errors.name.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Açıklama
            </label>
            <textarea
              {...register('description')}
              rows={3}
              className="w-full px-4 py-3 bg-slate-800/60 backdrop-blur-sm border border-cyan-500/30 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400 transition-all"
              placeholder="Ders açıklaması (opsiyonel)"
            />
          </div>
        </form>
      </Modal>

      {teacherClasses.length === 0 ? (
        <Card>
          <EmptyState
            icon="📚"
            title="Henüz ders yok"
            description="Ders oluşturun ve sınıf kodunu öğrencilerinizle paylaşın"
            action={
              <Button onClick={() => setIsModalOpen(true)}>
                ➕ İlk Dersi Oluştur
              </Button>
            }
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {teacherClasses.map((classItem) => {
            const classStudents = getClassStudents(classItem.id);

            return (
              <Card key={classItem.id} hover>
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <h3 className="text-xl font-bold mb-2">{classItem.name}</h3>
                    {classItem.description && (
                      <p className="text-gray-400 text-sm mb-3">{classItem.description}</p>
                    )}
                    <div className="flex items-center gap-4 text-sm text-gray-400 mb-3">
                      <span>📊 {classStudents.length} Öğrenci</span>
                      <span>
                        📅 {format(new Date(classItem.createdAt), 'dd MMMM yyyy')}
                      </span>
                    </div>

                    <div className="mt-3 p-4 bg-gradient-to-r from-cyan-500/10 via-blue-500/10 to-indigo-500/10 border border-cyan-500/30 rounded-xl">
                      <p className="text-xs text-cyan-300/80 mb-2 font-medium">Sınıf Katılım Kodu:</p>
                      <div className="flex items-center gap-2">
                        <code className="flex-1 px-4 py-2 bg-slate-900/60 border border-cyan-500/30 rounded-lg text-cyan-300 font-mono text-lg font-bold tracking-wider text-center">
                          {classItem.joinCode}
                        </code>
                        <button
                          onClick={() => copyToClipboard(classItem.joinCode)}
                          className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-white rounded-lg transition-all font-medium text-sm"
                        >
                          {copiedCode === classItem.joinCode ? '✓ Kopyalandı' : '📋 Kopyala'}
                        </button>
                      </div>
                      
                      <div className="flex gap-2 mt-3">
                        <Button
                          size="sm"
                          onClick={() => handleOpenShareModal(classItem)}
                          className="flex-1"
                        >
                          📢 Duyuru Olarak Paylaş
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => navigate('/announcements')}
                        >
                          📝 Duyurulara Git
                        </Button>
                      </div>
                      
                      <p className="text-xs text-gray-400 mt-2">
                        Bu kodu öğrencilerinizle paylaşın. "Duyuru Olarak Paylaş" butonuna tıklayarak kod otomatik olarak duyuru olarak yayınlanır.
                      </p>
                    </div>

                    {classStudents.length > 0 && (
                      <div className="mt-3 p-4 bg-gradient-to-br from-slate-800/60 to-slate-900/60 rounded-xl border border-cyan-500/20">
                        <div className="flex items-center justify-between mb-3">
                          <p className="text-sm text-cyan-300/80 font-medium">
                            Sınıftaki Öğrenciler ({classStudents.length})
                          </p>
                        </div>
                        <div className="space-y-2 max-h-64 overflow-y-auto">
                          {classStudents.map((student) => (
                            <div
                              key={student.id}
                              className="p-3 bg-slate-900/40 rounded-lg border border-cyan-500/10 hover:border-cyan-500/30 transition-all"
                            >
                              <div className="flex items-center justify-between">
                                <div className="flex-1">
                                  <p className="text-sm font-medium text-gray-200">
                                    {student.name}
                                  </p>
                                  <p className="text-xs text-gray-400 mt-1">
                                    {student.email}
                                  </p>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    {classStudents.length === 0 && (
                      <div className="mt-3 p-4 bg-gradient-to-br from-slate-800/40 to-slate-900/40 rounded-xl border border-cyan-500/10">
                        <p className="text-xs text-gray-500 text-center">
                          Henüz öğrenci katılmadı. Sınıf kodunu paylaşın!
                        </p>
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex gap-2 mt-4">
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => handleDelete(classItem.id)}
                  >
                    🗑️ Sil
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        isOpen={shareModalOpen}
        onClose={() => {
          setShareModalOpen(false);
          setSelectedClassForShare(null);
        }}
        title="Sınıf Kodunu Duyuru Olarak Paylaş"
        footer={
          <>
            <Button
              variant="outline"
              onClick={() => {
                setShareModalOpen(false);
                setSelectedClassForShare(null);
              }}
            >
              İptal
            </Button>
            <Button
              onClick={() => selectedClassForShare && handleShareAsAnnouncement(selectedClassForShare)}
            >
              📢 Duyuru Olarak Yayınla
            </Button>
          </>
        }
      >
        {selectedClassForShare && (
          <div className="space-y-4">
            <div className="p-4 bg-gradient-to-br from-slate-800/60 to-slate-900/60 rounded-xl border border-cyan-500/20">
              <p className="text-sm text-cyan-300/80 mb-2 font-medium">📌 Sınıf: {selectedClassForShare.name}</p>
              <p className="text-lg font-mono font-bold text-center text-cyan-300 py-2 bg-slate-900/60 rounded-lg border border-cyan-500/30">
                {selectedClassForShare.joinCode}
              </p>
            </div>
            <div className="p-4 bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-cyan-500/10 border border-emerald-500/30 rounded-xl">
              <p className="text-sm font-medium text-emerald-300 mb-2">✅ Ne yapılacak?</p>
              <p className="text-xs text-gray-300">
                Bu sınıf kodu otomatik olarak "{selectedClassForShare.name}" sınıfı için yüksek öncelikli bir duyuru olarak yayınlanacak. 
                Öğrenciler duyurular sayfasında bu kodu görebilecek ve kullanarak sınıfa katılabilecekler.
              </p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

