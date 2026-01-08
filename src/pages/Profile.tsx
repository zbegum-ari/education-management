import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useAuthStore } from '../store/authStore';
import { useToastContext } from '../context/ToastContext';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Modal } from '../components/Modal';

interface ProfileForm {
  name: string;
  email: string;
}

interface ChangePasswordForm {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export const Profile = () => {
  const { user, updateUserProfile, changePassword, updateUserAvatar } = useAuthStore();
  const { showToast } = useToastContext();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isAvatarModalOpen, setIsAvatarModalOpen] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const { register, handleSubmit, formState: { errors }, reset, watch } = useForm<ProfileForm>({
    defaultValues: {
      name: user?.name || '',
      email: user?.email || '',
    },
  });
  
  const { 
    register: registerPassword, 
    handleSubmit: handleSubmitPassword, 
    formState: { errors: passwordErrors },
    reset: resetPassword,
    watch: watchPassword 
  } = useForm<ChangePasswordForm>();
  
  const newPassword = watchPassword('newPassword');

  const handleAvatarUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Dosya tipi kontrolü
    if (!file.type.startsWith('image/')) {
      showToast('Lütfen bir resim dosyası seçin!', 'error');
      return;
    }

    // Dosya boyutu kontrolü (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      showToast('Dosya boyutu 5MB\'dan küçük olmalıdır!', 'error');
      return;
    }

    // Resmi Base64'e çevir
    const reader = new FileReader();
    reader.onload = (e) => {
      const base64 = e.target?.result as string;
      setAvatarPreview(base64);
      setIsAvatarModalOpen(true);
    };
    reader.onerror = () => {
      showToast('Resim yüklenemedi!', 'error');
    };
    reader.readAsDataURL(file);
  };

  const handleAvatarSave = async () => {
    if (!avatarPreview) return;
    
    setIsLoading(true);
    try {
      // Base64 string'ini temizle (data:image/png;base64, prefix'ini kaldır)
      // Eğer zaten temizse olduğu gibi gönder
      const base64Data = avatarPreview.includes(',') 
        ? avatarPreview.split(',')[1] 
        : avatarPreview;
      
      await updateUserAvatar(base64Data);
      setIsAvatarModalOpen(false);
      setAvatarPreview(null);
      showToast('Profil resmi güncellendi!', 'success');
      // Refresh user data to show new avatar
      const { getCurrentUser } = useAuthStore.getState();
      await getCurrentUser();
    } catch (error: any) {
      console.error('Avatar save error:', error);
      showToast(error.message || 'Profil resmi güncellenemedi!', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAvatarRemove = async () => {
    setIsLoading(true);
    try {
      await updateUserAvatar('');
      setIsAvatarModalOpen(false);
      setAvatarPreview(null);
      showToast('Profil resmi kaldırıldı!', 'success');
    } catch (error: any) {
      showToast(error.message || 'Profil resmi kaldırılamadı!', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const onSubmit = async (data: ProfileForm) => {
    if (!user) return;

    setIsLoading(true);
    try {
      await updateUserProfile({
        name: data.name,
        email: data.email,
      });
      setIsModalOpen(false);
      reset();
      showToast('Profil bilgileri güncellendi!', 'success');
    } catch (error: any) {
      showToast(error.message || 'Profil bilgileri güncellenemedi!', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const onSubmitPassword = async (data: ChangePasswordForm) => {
    if (data.newPassword !== data.confirmPassword) {
      showToast('Yeni şifreler eşleşmiyor!', 'error');
      return;
    }

    setIsLoading(true);
    try {
      const result = await changePassword(data.currentPassword, data.newPassword);
      
      if (result.success) {
        setIsPasswordModalOpen(false);
        resetPassword();
        showToast('Şifre başarıyla değiştirildi!', 'success');
      } else {
        showToast(result.error || 'Şifre değiştirilemedi!', 'error');
      }
    } catch (error) {
      showToast('Bir hata oluştu!', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  // Avatar URL helper - Base64 ise data URL formatına çevir
  const getAvatarUrl = (avatar?: string) => {
    if (!avatar) return null;
    // Eğer zaten data URL formatındaysa (data:image/...) olduğu gibi kullan
    if (avatar.startsWith('data:')) {
      return avatar;
    }
    // Eğer sadece base64 string ise, data URL formatına çevir
    // Default olarak image/png kullan (tam MIME type'ı bilmiyoruz)
    return `data:image/png;base64,${avatar}`;
  };

  if (!user) return null;

  const avatarUrl = getAvatarUrl(user.avatar);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Profil</h1>
        <p className="text-gray-400">Hesap bilgilerinizi görüntüleyin ve düzenleyin</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card>
          <div className="text-center">
            <div className="relative inline-block mb-4">
              {avatarUrl ? (
                <div className="h-24 w-24 rounded-full overflow-hidden mx-auto shadow-xl shadow-cyan-500/30 ring-4 ring-cyan-500/20">
                  <img
                    src={avatarUrl}
                    alt={user.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      // Avatar yüklenemezse gizle
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                </div>
              ) : (
                <div className="h-24 w-24 rounded-full bg-gradient-to-r from-cyan-500 via-blue-500 to-indigo-500 flex items-center justify-center text-white font-bold text-3xl mx-auto shadow-xl shadow-cyan-500/30 ring-4 ring-cyan-500/20">
                  {user.name.charAt(0).toUpperCase()}
                </div>
              )}
              <button
                onClick={() => {
                  const input = document.createElement('input');
                  input.type = 'file';
                  input.accept = 'image/*';
                  input.onchange = handleAvatarUpload as any;
                  input.click();
                }}
                className="absolute bottom-0 right-0 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-white rounded-full p-2 shadow-lg transition-all hover:scale-110"
                title="Profil resmini değiştir"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </button>
            </div>
            <h3 className="text-xl font-bold mb-1">{user.name}</h3>
            <p className="text-gray-400 text-sm mb-4">{user.email}</p>
            <div className="inline-block px-3 py-1.5 bg-gradient-to-r from-cyan-600/30 to-blue-600/30 text-cyan-300 rounded-full text-sm font-medium border border-cyan-500/30 capitalize">
              {user.role === 'teacher' ? 'Öğretmen' : 'Öğrenci'}
            </div>
            {avatarUrl && (
              <button
                onClick={handleAvatarRemove}
                className="block mx-auto mt-3 text-xs text-red-400 hover:text-red-300 transition-colors"
              >
                Profil resmini kaldır
              </button>
            )}
          </div>
        </Card>

        <Card className="lg:col-span-2">
          <h2 className="text-lg font-bold mb-4">Hesap Bilgileri</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">
                Ad Soyad
              </label>
              <p className="text-white">{user.name}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">
                E-posta
              </label>
              <p className="text-white">{user.email}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">
                Rol
              </label>
              <p className="text-white capitalize">{user.role === 'teacher' ? 'Öğretmen' : 'Öğrenci'}</p>
            </div>
            <div className="pt-4 flex gap-3">
              <Button onClick={() => setIsModalOpen(true)}>
                ✏️ Bilgileri Düzenle
              </Button>
              <Button 
                variant="outline"
                onClick={() => setIsPasswordModalOpen(true)}
              >
                🔒 Şifre Değiştir
              </Button>
            </div>
          </div>
        </Card>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Profili Düzenle"
        footer={
          <>
            <Button
              variant="outline"
              onClick={() => setIsModalOpen(false)}
            >
              İptal
            </Button>
            <Button type="submit" form="profile-form" disabled={isLoading}>
              {isLoading ? 'Kaydediliyor...' : 'Kaydet'}
            </Button>
          </>
        }
      >
        <form id="profile-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Ad Soyad
            </label>
            <input
              type="text"
              {...register('name', { required: 'Ad soyad gereklidir' })}
              className="w-full px-4 py-3 bg-slate-800/60 backdrop-blur-sm border border-cyan-500/30 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400 transition-all"
            />
            {errors.name && (
              <p className="mt-1 text-sm text-red-400">{errors.name.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              E-posta
            </label>
            <input
              type="email"
              {...register('email', {
                required: 'E-posta gereklidir',
                pattern: {
                  value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                  message: 'Geçerli bir e-posta adresi giriniz',
                },
              })}
              className="w-full px-4 py-3 bg-slate-800/60 backdrop-blur-sm border border-cyan-500/30 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400 transition-all"
            />
            {errors.email && (
              <p className="mt-1 text-sm text-red-400">{errors.email.message}</p>
            )}
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={isPasswordModalOpen}
        onClose={() => {
          setIsPasswordModalOpen(false);
          resetPassword();
        }}
        title="Şifre Değiştir"
        footer={
          <>
            <Button
              variant="outline"
              onClick={() => {
                setIsPasswordModalOpen(false);
                resetPassword();
              }}
              disabled={isLoading}
            >
              İptal
            </Button>
            <Button 
              type="submit" 
              form="password-form"
              disabled={isLoading}
            >
              {isLoading ? 'Değiştiriliyor...' : 'Şifreyi Değiştir'}
            </Button>
          </>
        }
      >
        <form id="password-form" onSubmit={handleSubmitPassword(onSubmitPassword)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Mevcut Şifre <span className="text-red-400">*</span>
            </label>
            <input
              type="password"
              {...registerPassword('currentPassword', { required: 'Mevcut şifre gereklidir' })}
              className="w-full px-4 py-3 bg-slate-800/60 backdrop-blur-sm border border-cyan-500/30 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400 transition-all"
              placeholder="••••••••"
            />
            {passwordErrors.currentPassword && (
              <p className="mt-1 text-sm text-red-400">{passwordErrors.currentPassword.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Yeni Şifre <span className="text-red-400">*</span>
            </label>
            <input
              type="password"
              {...registerPassword('newPassword', {
                required: 'Yeni şifre gereklidir',
                minLength: {
                  value: 6,
                  message: 'Şifre en az 6 karakter olmalıdır',
                },
              })}
              className="w-full px-4 py-3 bg-slate-800/60 backdrop-blur-sm border border-cyan-500/30 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400 transition-all"
              placeholder="••••••••"
            />
            {passwordErrors.newPassword && (
              <p className="mt-1 text-sm text-red-400">{passwordErrors.newPassword.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Yeni Şifre Tekrar <span className="text-red-400">*</span>
            </label>
            <input
              type="password"
              {...registerPassword('confirmPassword', {
                required: 'Şifre tekrar gereklidir',
                validate: (value) =>
                  value === newPassword || 'Şifreler eşleşmiyor',
              })}
              className="w-full px-4 py-3 bg-slate-800/60 backdrop-blur-sm border border-cyan-500/30 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400 transition-all"
              placeholder="••••••••"
            />
            {passwordErrors.confirmPassword && (
              <p className="mt-1 text-sm text-red-400">{passwordErrors.confirmPassword.message}</p>
            )}
          </div>
        </form>
      </Modal>

      {/* Avatar Önizleme Modal */}
      <Modal
        isOpen={isAvatarModalOpen}
        onClose={() => {
          setIsAvatarModalOpen(false);
          setAvatarPreview(null);
        }}
        title="Profil Resmi Önizleme"
        footer={
          <>
            <Button
              variant="outline"
              onClick={() => {
                setIsAvatarModalOpen(false);
                setAvatarPreview(null);
              }}
            >
              İptal
            </Button>
            <Button onClick={handleAvatarSave} disabled={isLoading}>
              {isLoading ? 'Kaydediliyor...' : 'Kaydet'}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="flex justify-center">
            {avatarPreview && (
              <div className="relative">
                <div className="h-40 w-40 rounded-full overflow-hidden mx-auto shadow-xl ring-4 ring-cyan-500/30">
                  <img
                    src={avatarPreview}
                    alt="Profil resmi önizleme"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            )}
          </div>
          <p className="text-sm text-gray-400 text-center">
            Profil resminiz bu şekilde görünecek. Kaydetmek istiyor musunuz?
          </p>
        </div>
      </Modal>
    </div>
  );
};

