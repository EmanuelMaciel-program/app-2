import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { UserProfile } from '../types';
import { DEFAULT_USER_PROFILE } from '../data/seedTasks';
import { UserAvatar } from './Sidebar';

interface ProfileModalProps {
  open: boolean;
  profile: UserProfile;
  onClose: () => void;
  onSave: (profile: UserProfile) => void;
}

export function ProfileModal({ open, profile, onClose, onSave }: ProfileModalProps) {
  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [role, setRole] = useState(profile.role);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(profile.avatarUrl);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setName(profile.name);
    setEmail(profile.email);
    setRole(profile.role);
    setAvatarUrl(profile.avatarUrl);
    setError('');
  }, [open, profile]);

  useEffect(() => {
    if (!open) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Informe seu nome para atualizar o perfil.');
      return;
    }
    onSave({
      name: name.trim(),
      email: email.trim() || 'usuario@agendapro.local',
      role: role.trim(),
      avatarUrl,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
    >
      <div
        className="fixed inset-0 bg-[#17151D]/55 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-md bg-white dark:bg-[#201D28] rounded-2xl border border-[#E7E4EE] dark:border-[#332E40] shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E7E4EE] dark:border-[#2F2A3B]">
          <h2 id="profile-modal-title" className="font-display font-semibold text-lg text-[#17151D] dark:text-white">
            Editar perfil
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-[#85818E] hover:bg-[#F3F0F8] dark:hover:bg-[#2B2637]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="flex items-center gap-4">
            <UserAvatar profile={{ name, email, role, avatarUrl }} size={60} />
            <div className="space-y-1.5">
              <p className="text-sm font-medium text-[#17151D] dark:text-white">Avatar da conta</p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAvatarUrl(DEFAULT_USER_PROFILE.avatarUrl)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                    avatarUrl
                      ? 'border-[#8252D8] text-[#6A3EC0] dark:text-[#B99AF5] bg-[#8252D8]/8'
                      : 'border-[#E7E4EE] dark:border-[#332E40] text-[#686472] dark:text-[#ABA7B5]'
                  }`}
                >
                  Foto padrão
                </button>
                <button
                  type="button"
                  onClick={() => setAvatarUrl(null)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                    !avatarUrl
                      ? 'border-[#8252D8] text-[#6A3EC0] dark:text-[#B99AF5] bg-[#8252D8]/8'
                      : 'border-[#E7E4EE] dark:border-[#332E40] text-[#686472] dark:text-[#ABA7B5]'
                  }`}
                >
                  Usar iniciais
                </button>
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="profile-name" className="block text-xs font-medium text-[#686472] dark:text-[#ABA7B5] mb-1.5">
              Nome da conta *
            </label>
            <input
              id="profile-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError('');
              }}
              className="w-full h-11 px-3.5 rounded-xl bg-[#F8F7FA] dark:bg-[#18151F] border border-[#E7E4EE] dark:border-[#332E40] text-sm text-[#17151D] dark:text-white focus:border-[#8252D8] dark:focus:border-[#B99AF5] focus:outline-none"
            />
            {error && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{error}</p>}
          </div>

          <div>
            <label htmlFor="profile-email" className="block text-xs font-medium text-[#686472] dark:text-[#ABA7B5] mb-1.5">
              E-mail
            </label>
            <input
              id="profile-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl bg-[#F8F7FA] dark:bg-[#18151F] border border-[#E7E4EE] dark:border-[#332E40] text-sm text-[#17151D] dark:text-white focus:border-[#8252D8] dark:focus:border-[#B99AF5] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="profile-role" className="block text-xs font-medium text-[#686472] dark:text-[#ABA7B5] mb-1.5">
              Objetivo / descrição (opcional)
            </label>
            <input
              id="profile-role"
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="Ex.: Organização pessoal e projetos"
              className="w-full h-11 px-3.5 rounded-xl bg-[#F8F7FA] dark:bg-[#18151F] border border-[#E7E4EE] dark:border-[#332E40] text-sm text-[#17151D] dark:text-white focus:border-[#8252D8] dark:focus:border-[#B99AF5] focus:outline-none"
            />
          </div>

          <p className="text-xs text-[#85818E] dark:text-[#9E99AA]">
            Seus dados ficam salvos localmente apenas neste dispositivo.
          </p>

          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] px-4 rounded-xl text-sm font-medium text-[#4C4856] dark:text-[#C4C0CE] hover:bg-[#F3F0F8] dark:hover:bg-[#2B2637]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="min-h-[40px] px-5 rounded-xl bg-[#8252D8] hover:bg-[#7142C6] text-white text-sm font-medium"
            >
              Salvar perfil
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
