import { useState, useMemo, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useAuthStore } from '../../store/authStore';
import { useDataStore } from '../../store/dataStore';
import { useToastContext } from '../../context/ToastContext';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { SearchInput } from '../../components/SearchInput';
import { FilterDropdown } from '../../components/FilterDropdown';
import { Loading } from '../../components/Loading';
import { format } from 'date-fns';

interface AssignmentForm {
  title: string;
  description: string;
  type: 'homework' | 'exam';
  dueDate: string;
  classId: string;
}

export const TeacherAssignments = () => {
  const { user } = useAuthStore();
  const { 
    assignments, 
    addAssignment, 
    classes, 
    submissions, 
    isLoading,
    fetchAssignments,
    fetchClasses,
    fetchSubmissions,
  } = useDataStore();
  const { showToast } = useToastContext();
  const [showForm, setShowForm] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { register, handleSubmit, reset, formState: { errors } } = useForm<AssignmentForm>();

  // Fetch data on mount
  useEffect(() => {
    const loadData = async () => {
      try {
        await Promise.all([
          fetchAssignments(),
          fetchClasses(),
          fetchSubmissions(),
        ]);
      } catch (error) {
        console.error('Error loading data:', error);
        showToast('Veriler yüklenirken bir hata oluştu!', 'error');
      }
    };
    loadData();
  }, [fetchAssignments, fetchClasses, fetchSubmissions, showToast]);

  const teacherClasses = useMemo(() => {
    if (!user || !Array.isArray(classes)) return [];
    return classes.filter((c) => c.teacherId === user.id);
  }, [classes, user]);

  const teacherAssignments = useMemo(() => {
    if (!user || !Array.isArray(assignments)) return [];
    return assignments.filter((a) => a.teacherId === user.id);
  }, [assignments, user]);

  const filteredAssignments = useMemo(() => {
    let filtered = teacherAssignments;

    if (searchQuery) {
      filtered = filtered.filter(
        (a) =>
          a.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          a.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (filterType) {
      filtered = filtered.filter((a) => a.type === filterType);
    }

    return filtered;
  }, [teacherAssignments, searchQuery, filterType]);

  const onSubmit = async (data: AssignmentForm) => {
    if (!data.classId) {
      showToast('Lütfen bir sınıf seçin!', 'error');
      return;
    }

    if (!user) {
      showToast('Kullanıcı bilgisi bulunamadı!', 'error');
      return;
    }
    
    setIsSubmitting(true);
    try {
      // Convert dueDate to ISO string
      const dueDate = new Date(data.dueDate);
      if (isNaN(dueDate.getTime())) {
        showToast('Geçerli bir tarih seçin!', 'error');
        return;
      }

      await addAssignment({
        title: data.title,
        description: data.description,
        type: data.type,
        classId: data.classId,
        dueDate: dueDate.toISOString(),
      });
      reset();
      setShowForm(false);
      showToast(`${data.type === 'homework' ? 'Ödev' : 'Sınav'} başarıyla oluşturuldu!`, 'success');
      // Refresh assignments to show new one
      await fetchAssignments();
    } catch (error: any) {
      console.error('Add assignment error:', error);
      showToast(error.message || 'Ödev oluşturulamadı!', 'error');
    } finally {
      setIsSubmitting(false);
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
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">Ödevler ve Sınavlar</h1>
          <p className="text-gray-400">Öğrencilerinize ödev ve sınav atayın</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)}>
          {showForm ? '❌ İptal' : '➕ Yeni Ödev/Sınav'}
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="flex-1">
          <SearchInput
            placeholder="Ödev/Sınav ara..."
            onSearch={setSearchQuery}
          />
        </div>
        <FilterDropdown
          options={[
            { value: 'homework', label: 'Ödevler' },
            { value: 'exam', label: 'Sınavlar' },
          ]}
          value={filterType}
          onChange={setFilterType}
          placeholder="Tümü"
        />
      </div>

      {showForm && (
        <Card>
          <h2 className="text-xl font-bold mb-4">Yeni Ödev/Sınav Oluştur</h2>
          {teacherClasses.length === 0 ? (
            <div className="p-4 bg-gradient-to-r from-amber-500/10 via-yellow-500/10 to-orange-500/10 border border-amber-500/30 rounded-xl text-amber-300">
              <p className="font-medium mb-2">⚠️ Önce sınıf oluşturun!</p>
              <p className="text-sm">Ödev veya sınav atamak için önce "Dersler" sayfasından bir sınıf oluşturmanız ve öğrenci eklemeniz gerekmektedir.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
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
                Tip
              </label>
              <select
                {...register('type', { required: 'Tip seçiniz' })}
                className="w-full px-4 py-3 bg-slate-800/60 backdrop-blur-sm border border-cyan-500/30 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400 transition-all"
              >
                <option value="homework">Ödev</option>
                <option value="exam">Sınav</option>
              </select>
              {errors.type && (
                <p className="mt-1 text-sm text-red-400">{errors.type.message}</p>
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
                placeholder="Ödev/Sınav başlığı"
              />
              {errors.title && (
                <p className="mt-1 text-sm text-red-400">
                  {errors.title.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Açıklama
              </label>
              <textarea
                {...register('description', { required: 'Açıklama gereklidir' })}
                rows={4}
                className="w-full px-4 py-3 bg-slate-800/60 backdrop-blur-sm border border-cyan-500/30 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400 transition-all"
                placeholder="Ödev/Sınav açıklaması"
              />
              {errors.description && (
                <p className="mt-1 text-sm text-red-400">
                  {errors.description.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Teslim Tarihi
              </label>
              <input
                type="datetime-local"
                {...register('dueDate', { required: 'Teslim tarihi gereklidir' })}
                className="w-full px-4 py-3 bg-slate-800/60 backdrop-blur-sm border border-cyan-500/30 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400 transition-all"
              />
              {errors.dueDate && (
                <p className="mt-1 text-sm text-red-400">
                  {errors.dueDate.message}
                </p>
              )}
            </div>

            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? 'Oluşturuluyor...' : 'Oluştur'}
            </Button>
          </form>
          )}
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filteredAssignments.length === 0 ? (
          <Card>
            <p className="text-center text-gray-400 py-8">
              {teacherAssignments.length === 0
                ? 'Henüz ödev veya sınav oluşturulmamış'
                : 'Arama kriterlerinize uygun ödev/sınav bulunamadı'}
            </p>
          </Card>
        ) : (
          filteredAssignments.map((assignment) => (
            <Card key={assignment.id} hover>
              <div className="flex justify-between items-start mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-2xl">
                      {assignment.type === 'homework' ? '📝' : '📋'}
                    </span>
                    <h3 className="text-xl font-bold">{assignment.title}</h3>
                  </div>
                  <p className="text-gray-400 text-sm mb-3">
                    {assignment.description}
                  </p>
                  <div className="flex items-center gap-4 text-sm text-gray-400 mb-2">
                    <span>
                      Teslim: {
                        assignment.dueDate && !isNaN(new Date(assignment.dueDate).getTime())
                          ? format(new Date(assignment.dueDate), 'dd MMMM yyyy HH:mm')
                          : 'Tarih bilgisi yok'
                      }
                    </span>
                    <span className="px-2.5 py-1 bg-gradient-to-r from-cyan-600/30 to-blue-600/30 text-cyan-300 rounded-full text-xs font-medium border border-cyan-500/30">
                      {assignment.type === 'homework' ? 'Ödev' : 'Sınav'}
                    </span>
                  </div>
                  {assignment.classId && (
                    <div className="mb-2">
                      <span className="text-xs text-gray-500">
                        📚 Sınıf: {
                          (Array.isArray(classes) && classes.find((c) => c?.id === assignment.classId)?.name) ||
                          ((assignment as any).class?.name) ||
                          'Bilinmiyor'
                        }
                      </span>
                    </div>
                  )}
                  <div className="mt-3 text-sm">
                    <span className="text-gray-400">
                      Teslimler: {Array.isArray(submissions) 
                        ? submissions.filter((s) => s?.assignmentId === assignment.id).length
                        : 0}
                    </span>
                  </div>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};

