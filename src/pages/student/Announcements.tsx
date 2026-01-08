import { useEffect, useMemo } from 'react';
import { useAuthStore } from '../../store/authStore';
import { useDataStore } from '../../store/dataStore';
import { Card } from '../../components/Card';
import { EmptyState } from '../../components/EmptyState';
import { Loading } from '../../components/Loading';
import { format } from 'date-fns';

export const StudentAnnouncements = () => {
  const { user } = useAuthStore();
  const { 
    announcements, 
    classes, 
    isLoading,
    fetchAnnouncements,
    fetchClasses,
  } = useDataStore();

  // Fetch data on mount
  useEffect(() => {
    fetchAnnouncements();
    fetchClasses();
  }, [fetchAnnouncements, fetchClasses]);

  // Öğrencinin sınıfını bul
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

  // Duyuruları filtrele:
  // 1. Öğrenci hiçbir sınıfta değilse: Tüm sınıf katılım kodu duyurularını göster
  // 2. Öğrenci bir sınıftaysa: Sadece kendi sınıfının duyurularını göster
  const allAnnouncements = useMemo(() => {
    // API zaten filtreleme yapıyor, direkt kullanabiliriz
    return announcements
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [announcements]);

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
        return 'Yüksek Öncelik';
      case 'medium':
        return 'Orta Öncelik';
      case 'low':
        return 'Düşük Öncelik';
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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Duyurular</h1>
        <p className="text-gray-400">Tüm duyuruları görüntüleyin</p>
      </div>

      {allAnnouncements.length === 0 && !studentClass ? (
        <Card>
          <div className="p-4 bg-gradient-to-r from-amber-500/10 via-yellow-500/10 to-orange-500/10 border border-amber-500/30 rounded-xl text-amber-300">
            <p className="font-medium mb-2">ℹ️ Henüz bir sınıfa atanmamışsınız</p>
            <p className="text-sm mb-2">Sınıf katılım kodunu içeren duyurular burada görünecektir. Sınıfa katılmak için "Sınıfa Katıl" sayfasını kullanabilirsiniz.</p>
            <p className="text-xs opacity-80">Öğretmeniniz bir sınıf katılım kodu duyurusu paylaştığında burada görebileceksiniz.</p>
          </div>
        </Card>
      ) : allAnnouncements.length === 0 ? (
        <Card>
          <EmptyState
            icon="📭"
            title="Henüz duyuru yok"
            description="Henüz yayınlanmış bir duyuru bulunmuyor"
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {allAnnouncements.map((announcement) => (
            <Card key={announcement.id} hover>
              <div className="flex justify-between items-start mb-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="text-xl font-bold">{announcement.title}</h3>
                    <span
                      className={`px-2.5 py-1 text-xs font-medium rounded-full border shadow-md ${getPriorityColor(
                        announcement.priority
                      )}`}
                    >
                      {getPriorityLabel(announcement.priority)}
                    </span>
                  </div>
                  <p className="text-gray-400 text-sm mb-3 whitespace-pre-wrap">
                    {announcement.content}
                  </p>
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span>{announcement.authorName}</span>
                    <span>
                      {format(new Date(announcement.createdAt), 'dd MMMM yyyy HH:mm')}
                    </span>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

