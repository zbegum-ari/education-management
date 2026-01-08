import { useState, useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { useAuthStore } from '../../store/authStore';
import { useDataStore } from '../../store/dataStore';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { Modal } from '../../components/Modal';
import { EmptyState } from '../../components/EmptyState';
import { Loading } from '../../components/Loading';
import { format } from 'date-fns';
import { useToastContext } from '../../context/ToastContext';

interface AnnouncementForm {
  title: string;
  content: string;
  priority: 'low' | 'medium' | 'high';
  classId: string;
}

export const TeacherAnnouncements = () => {
  const { user } = useAuthStore();
  const { 
    announcements, 
    addAnnouncement, 
    deleteAnnouncement, 
    classes, 
    isLoading,
    fetchAnnouncements,
    fetchClasses,
  } = useDataStore();
  const { showToast } = useToastContext();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { register, handleSubmit, reset, formState: { errors } } = useForm<AnnouncementForm>({
    defaultValues: { priority: 'medium' },
  });

  // Fetch data on mount
  useEffect(() => {
    const loadData = async () => {
      try {
        await Promise.all([
          fetchAnnouncements(),
          fetchClasses(),
        ]);
      } catch (error) {
        console.error('Error loading data:', error);
        showToast('Veriler yüklenirken bir hata oluştu!', 'error');
      }
    };
    loadData();
  }, [fetchAnnouncements, fetchClasses, showToast]);

  const teacherClasses = useMemo(() => {
    if (!user || !Array.isArray(classes)) return [];
    return classes.filter((c) => c.teacherId === user.id);
  }, [classes, user]);
  
  // Öğretmen duyurularını sınıf bazlı filtrele
  // Backend zaten öğretmenin sınıflarına ait duyuruları döndürüyor
  // Burada sadece güvenlik kontrolü yapıyoruz
  const teacherAnnouncements = useMemo(() => {
    if (!user || !Array.isArray(announcements)) return [];
    
    // Backend'den gelen announcements zaten filtrelenmiş olmalı
    // Ama yine de client-side filtreleme yapalım
    return announcements.filter((a) => {
      if (!a || !a.id) return false; // Geçersiz announcement'ları filtrele
      
      // Eğer duyuru bir sınıfa aitse ve o sınıf öğretmenin sınıflarından biri ise göster
      if (a.classId) {
        return teacherClasses.some((c) => c.id === a.classId);
      }
      // Eğer duyuru sınıf bazlı değilse (eski sistem için backward compatibility)
      // authorId kontrolü yap
      return a.authorId === user.id;
    });
  }, [announcements, teacherClasses, user]);

  const onSubmit = async (data: AnnouncementForm) => {
    if (!user) return;
    
    if (!data.classId) {
      showToast('Lütfen bir sınıf seçin!', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      await addAnnouncement({
        title: data.title,
        content: data.content,
        classId: data.classId,
        priority: data.priority,
      });
      reset();
      setIsModalOpen(false);
      showToast('Duyuru başarıyla yayınlandı!', 'success');
    } catch (error: any) {
      showToast(error.message || 'Duyuru yayınlanamadı!', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Bu duyuruyu silmek istediğinizden emin misiniz?')) {
      return;
    }

    try {
      await deleteAnnouncement(id);
      showToast('Duyuru silindi', 'success');
    } catch (error: any) {
      showToast(error.message || 'Duyuru silinemedi!', 'error');
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-gradient-to-r from-rose-600/30 to-pink-600/30 text-rose-300 border-rose-500/30';
      case 'medium':
        return 'bg-gradient-to-r from-amber-600/30 to-yellow-600/30 text-amber-300 border-amber-500/30';
      case 'low':
        return 'bg-gradient-to-r from-cyan-600/30 to-blue-600/30 text-cyan-300 border-cyan-500/30';
      default:
        return 'bg-slate-800/40 text-gray-300 border-slate-700/50';
    }
  };

  const getPriorityLabel = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'Yüksek';
      case 'medium':
        return 'Orta';
      case 'low':
        return 'Düşük';
      default:
        return priority;
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loading />
      </div>
    );
  }

  // Safety check
  if (!Array.isArray(announcements)) {
    return (
      <div className="space-y-6">
        <Card>
          <EmptyState
            icon="⚠️"
            title="Veri Yükleme Hatası"
            description="Duyurular yüklenirken bir hata oluştu. Lütfen sayfayı yenileyin."
          />
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold mb-2">Duyurular</h1>
          <p className="text-gray-400">Öğrencilere duyuru yayınlayın</p>
        </div>
        <Button onClick={() => setIsModalOpen(true)}>
          ➕ Yeni Duyuru
        </Button>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          reset();
        }}
        title="Yeni Duyuru Oluştur"
        size="lg"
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
            <Button type="submit" form="announcement-form" disabled={isSubmitting}>
              {isSubmitting ? 'Yayınlanıyor...' : 'Yayınla'}
            </Button>
          </>
        }
      >
        {teacherClasses.length === 0 ? (
          <div className="p-4 bg-gradient-to-r from-amber-500/10 via-yellow-500/10 to-orange-500/10 border border-amber-500/30 rounded-xl text-amber-300">
            <p className="font-medium mb-2">⚠️ Önce sınıf oluşturun!</p>
            <p className="text-sm">Duyuru yayınlamak için önce "Dersler" sayfasından bir sınıf oluşturmanız gerekmektedir.</p>
          </div>
        ) : (
          <form id="announcement-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Sınıf <span className="text-red-400">*</span>
            </label>
            <select
              {...register('classId', { required: 'Sınıf seçiniz' })}
              className="w-full px-4 py-3 bg-slate-800/60 backdrop-blur-sm border border-cyan-500/30 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400 transition-all"
            >
              <option value="">Sınıf seçin...</option>
              {teacherClasses.map((classItem) => {
                const studentCount = 'students' in classItem && Array.isArray(classItem.students)
                  ? classItem.students.length
                  : 'studentIds' in classItem
                  ? classItem.studentIds.length
                  : 0;
                return (
                  <option key={classItem.id} value={classItem.id}>
                    {classItem.name} ({studentCount} öğrenci)
                  </option>
                );
              })}
            </select>
            {errors.classId && (
              <p className="mt-1 text-sm text-red-400">{errors.classId.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Başlık
            </label>
            <input
              type="text"
              {...register('title', { required: 'Başlık gereklidir' })}
              className="w-full px-4 py-3 bg-slate-800/60 backdrop-blur-sm border border-cyan-500/30 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400 transition-all"
              placeholder="Duyuru başlığı"
            />
            {errors.title && (
              <p className="mt-1 text-sm text-red-400">{errors.title.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              İçerik
            </label>
            <textarea
              {...register('content', { required: 'İçerik gereklidir' })}
              rows={6}
              className="w-full px-4 py-3 bg-slate-800/60 backdrop-blur-sm border border-cyan-500/30 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400 transition-all"
              placeholder="Duyuru içeriği"
            />
            {errors.content && (
              <p className="mt-1 text-sm text-red-400">{errors.content.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Öncelik
            </label>
            <select
              {...register('priority')}
              className="w-full px-4 py-3 bg-slate-800/60 backdrop-blur-sm border border-cyan-500/30 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400 transition-all"
            >
              <option value="low">Düşük</option>
              <option value="medium">Orta</option>
              <option value="high">Yüksek</option>
            </select>
          </div>
        </form>
        )}
      </Modal>

      {teacherAnnouncements.length === 0 ? (
        <Card>
          <EmptyState
            icon="📢"
            title="Henüz duyuru yok"
            description="Öğrencilerinize duyuru yayınlamak için yeni duyuru oluşturun"
            action={
              <Button onClick={() => setIsModalOpen(true)}>
                ➕ İlk Duyuruyu Oluştur
              </Button>
            }
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {teacherAnnouncements.map((announcement) => (
            <Card key={announcement.id} hover>
              <div className="flex justify-between items-start mb-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="text-xl font-bold">{announcement.title}</h3>
                    <span
                      className={`px-2 py-1 text-xs font-medium rounded border ${getPriorityColor(
                        announcement.priority
                      )}`}
                    >
                      {getPriorityLabel(announcement.priority)}
                    </span>
                  </div>
                  <p className="text-gray-400 text-sm mb-3 whitespace-pre-wrap">
                    {announcement.content}
                  </p>
                  {announcement.classId && (
                    <p className="text-xs text-gray-500 mb-2">
                      📚 Sınıf: {
                        (Array.isArray(classes) && classes.find((c) => c?.id === announcement.classId)?.name) || 
                        ((announcement as any).class?.name) || 
                        'Bilinmiyor'
                      }
                    </p>
                  )}
                  <p className="text-xs text-gray-500">
                    {announcement.createdAt && !isNaN(new Date(announcement.createdAt).getTime()) 
                      ? format(new Date(announcement.createdAt), 'dd MMMM yyyy HH:mm')
                      : 'Tarih bilgisi yok'}
                  </p>
                </div>
              </div>
              <div className="flex gap-2 mt-4">
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => handleDelete(announcement.id)}
                >
                  🗑️ Sil
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

