import { useState, useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { useAuthStore } from '../../store/authStore';
import { useDataStore } from '../../store/dataStore';
import { useToastContext } from '../../context/ToastContext';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { Loading } from '../../components/Loading';
import { format } from 'date-fns';

interface JoinClassForm {
  joinCode: string;
}

export const JoinClass = () => {
  const { user } = useAuthStore();
  const { 
    classes, 
    joinClass, 
    leaveClass,
    isLoading,
    fetchClasses,
  } = useDataStore();
  const { showToast } = useToastContext();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { register, handleSubmit, reset, formState: { errors } } = useForm<JoinClassForm>();

  // Fetch data on mount
  useEffect(() => {
    fetchClasses();
  }, [fetchClasses]);

  // Öğrencinin zaten katıldığı sınıf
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

  const onSubmit = async (data: JoinClassForm) => {
    if (!user) return;

    if (studentClass) {
      showToast('Zaten bir sınıftasınız! Önce mevcut sınıftan ayrılmanız gerekiyor.', 'warning');
      return;
    }

    setIsSubmitting(true);
    
    try {
      const result = await joinClass(data.joinCode.toUpperCase());
      
      if (result.success) {
        showToast('Sınıfa başarıyla katıldınız!', 'success');
        reset();
        // Refresh classes to show updated data
        await fetchClasses();
        // Refresh user data to get updated classId
        const { useAuthStore } = await import('../../store/authStore');
        await useAuthStore.getState().getCurrentUser();
      } else {
        showToast(result.error || 'Sınıfa katılamadınız!', 'error');
      }
    } catch (error: any) {
      showToast(error.message || 'Bir hata oluştu!', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLeaveClass = async () => {
    if (!user || !studentClass) return;
    
    if (!confirm('Bu sınıftan ayrılmak istediğinizden emin misiniz? Tüm ödev ve sınav erişiminizi kaybedersiniz.')) {
      return;
    }

    try {
      await leaveClass(studentClass.id);
      showToast('Sınıftan ayrıldınız', 'success');
      // Refresh classes and user data
      await fetchClasses();
      const { useAuthStore } = await import('../../store/authStore');
      await useAuthStore.getState().getCurrentUser();
    } catch (error: any) {
      showToast(error.message || 'Sınıftan ayrılamadınız!', 'error');
    }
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
        <h1 className="text-3xl font-bold mb-2">Sınıfa Katıl</h1>
        <p className="text-gray-400">Öğretmeninizden aldığınız sınıf kodunu girerek sınıfa katılın</p>
      </div>

      {studentClass ? (
        <Card>
          <div className="text-center py-8">
            <div className="mb-4">
              <div className="inline-block p-4 bg-gradient-to-r from-emerald-500/20 to-teal-500/20 border-2 border-emerald-500/30 rounded-full mb-4">
                <span className="text-4xl">✅</span>
              </div>
            </div>
            <h2 className="text-2xl font-bold mb-2">Sınıfa Katıldınız!</h2>
            <div className="mt-6 p-6 bg-gradient-to-br from-slate-800/60 to-slate-900/60 rounded-xl border border-cyan-500/20">
              <h3 className="text-xl font-bold mb-2">{studentClass.name}</h3>
              {studentClass.description && (
                <p className="text-gray-400 text-sm mb-4">{studentClass.description}</p>
              )}
              <div className="flex items-center justify-center gap-4 text-sm text-gray-400 mb-4">
                <span>👨‍🏫 {studentClass.teacherName}</span>
                <span>📅 {format(new Date(studentClass.createdAt), 'dd MMMM yyyy')}</span>
              </div>
              <Button
                variant="danger"
                onClick={handleLeaveClass}
                className="mt-4"
              >
                Sınıftan Ayrıl
              </Button>
            </div>
          </div>
        </Card>
      ) : (
        <Card>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Sınıf Katılım Kodu
              </label>
              <input
                type="text"
                {...register('joinCode', {
                  required: 'Sınıf kodu gereklidir',
                  pattern: {
                    value: /^[A-Z0-9]{6}$/,
                    message: 'Kod 6 haneli olmalıdır (örn: ABC123)',
                  },
                  transform: (value) => value.toUpperCase().replace(/\s/g, ''),
                })}
                className="w-full px-4 py-4 bg-slate-800/60 backdrop-blur-sm border border-cyan-500/30 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400 transition-all text-center text-2xl font-mono tracking-widest uppercase"
                placeholder="ABC123"
                maxLength={6}
                autoComplete="off"
              />
              {errors.joinCode && (
                <p className="mt-1 text-sm text-red-400">{errors.joinCode.message}</p>
              )}
              <p className="mt-2 text-xs text-gray-400 text-center">
                Öğretmeninizden aldığınız 6 haneli kodu girin
              </p>
            </div>

            <Button type="submit" className="w-full" size="lg" disabled={isSubmitting || isLoading}>
              {isSubmitting ? 'Katılılıyor...' : isLoading ? 'Yükleniyor...' : 'Sınıfa Katıl'}
            </Button>
          </form>
        </Card>
      )}
    </div>
  );
};

