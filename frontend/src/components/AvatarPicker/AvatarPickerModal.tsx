import { useEffect, useState } from 'react';
import { Check, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { AvatarGender } from '../../types';
import { AVATAR_OPTIONS } from './avatarData';
import { AvatarGraphic } from './AvatarGraphic';

interface AvatarPickerModalProps {
  isOpen: boolean;
  currentAvatarId: string;
  onSave: (avatarId: string) => void;
  onClose: () => void;
}

export function AvatarPickerModal({
  isOpen,
  currentAvatarId,
  onSave,
  onClose,
}: AvatarPickerModalProps) {
  const initialGender: AvatarGender =
    AVATAR_OPTIONS.find((a) => a.id === currentAvatarId)?.gender ?? 'female';

  const [activeGender, setActiveGender] = useState<AvatarGender>(initialGender);
  const [selectedId, setSelectedId] = useState<string>(currentAvatarId);

  useEffect(() => {
    if (isOpen) {
      const matched = AVATAR_OPTIONS.find((a) => a.id === currentAvatarId);
      setSelectedId(currentAvatarId);
      setActiveGender(matched?.gender ?? 'female');
    }
  }, [isOpen, currentAvatarId]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const filteredAvatars = AVATAR_OPTIONS.filter((a) => a.gender === activeGender);
  const selectedAvatar = AVATAR_OPTIONS.find((a) => a.id === selectedId) ?? AVATAR_OPTIONS[0];

  const handleSave = () => {
    onSave(selectedId);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="avatar-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/75 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="glass-panel-studio relative z-10 flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/15 px-6 py-5">
              <div>
                <h2 id="avatar-modal-title" className="font-display text-xl font-semibold text-white">
                  Choose Your Avatar
                </h2>
                <p className="mt-0.5 text-sm text-[#A5A5A5]">
                  Select from 30 monochrome studio portraits across Female and Male collections.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close avatar selector"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-[#A5A5A5] transition-colors hover:border-white/30 hover:bg-white/12 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Category Tabs + Active Preview */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 bg-white/[0.02] px-6 py-4">
              <div className="flex items-center gap-1.5 rounded-xl border border-white/15 bg-black/50 p-1">
                <button
                  type="button"
                  onClick={() => setActiveGender('female')}
                  className={`rounded-lg px-4 py-2 text-sm font-medium whitespace-nowrap transition-all ${
                    activeGender === 'female'
                      ? 'bg-white text-[#050505] shadow-sm'
                      : 'text-[#A5A5A5] hover:text-white'
                  }`}
                >
                  Female (15)
                </button>
                <button
                  type="button"
                  onClick={() => setActiveGender('male')}
                  className={`rounded-lg px-4 py-2 text-sm font-medium whitespace-nowrap transition-all ${
                    activeGender === 'male'
                      ? 'bg-white text-[#050505] shadow-sm'
                      : 'text-[#A5A5A5] hover:text-white'
                  }`}
                >
                  Male (15)
                </button>
              </div>

              <div className="flex items-center gap-3">
                <AvatarGraphic avatarId={selectedAvatar.id} size={40} className="rounded-xl" />
                <div className="text-right sm:text-left">
                  <div className="text-sm font-medium text-white">{selectedAvatar.name}</div>
                  <div className="text-xs text-[#A5A5A5]">{selectedAvatar.styleTag}</div>
                </div>
              </div>
            </div>

            {/* Avatar Grid */}
            <div className="flex-1 overflow-y-auto p-6">
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-5 sm:gap-4">
                {filteredAvatars.map((avatar) => {
                  const isSelected = avatar.id === selectedId;
                  return (
                    <button
                      key={avatar.id}
                      type="button"
                      onClick={() => setSelectedId(avatar.id)}
                      className={`group relative flex flex-col items-center rounded-2xl border p-3 text-center transition-all ${
                        isSelected
                          ? 'border-white/80 bg-white/15 shadow-[0_0_24px_rgba(255,255,255,0.16)]'
                          : 'border-white/12 bg-white/[0.04] hover:border-white/30 hover:bg-white/[0.09]'
                      }`}
                    >
                      <div className="relative">
                        <AvatarGraphic
                          avatarId={avatar.id}
                          size={72}
                          className="transition-transform duration-200 group-hover:scale-[1.03]"
                        />
                        {isSelected && (
                          <span className="absolute -right-1.5 -top-1.5 flex h-6 w-6 items-center justify-center rounded-full border border-[#050505] bg-white text-[#050505] shadow">
                            <Check className="h-3.5 w-3.5 stroke-[2.6]" />
                          </span>
                        )}
                      </div>
                      <span className="mt-2.5 text-sm font-medium text-white">{avatar.name}</span>
                      <span className="mt-0.5 line-clamp-1 text-[11px] text-[#8E8E8E]">
                        {avatar.styleTag.split(' · ')[0]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end gap-3 border-t border-white/15 bg-black/40 px-6 py-4">
              <button
                type="button"
                onClick={onClose}
                className="chrome-btn-secondary rounded-xl px-5 py-2.5 text-sm font-medium whitespace-nowrap"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="chrome-btn-primary rounded-xl px-5 py-2.5 text-sm font-semibold whitespace-nowrap"
              >
                Save Selection
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
