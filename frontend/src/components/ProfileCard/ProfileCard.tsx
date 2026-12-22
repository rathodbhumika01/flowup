import { ArrowUpRight } from 'lucide-react';
import { UserProfile } from '../../types';
import { AvatarGraphic } from '../AvatarPicker/AvatarGraphic';
import { getAvatarById } from '../AvatarPicker/avatarData';

interface ProfileCardProps {
  user: UserProfile;
  completedCount?: number;
  activeCount?: number;
  onClick: () => void;
  variant?: 'full' | 'compact';
}

export function ProfileCard({
  user,
  completedCount = 0,
  activeCount = 0,
  onClick,
  variant = 'full',
}: ProfileCardProps) {
  const avatar = getAvatarById(user.avatarId);

  if (variant === 'compact') {
    return (
      <button
        type="button"
        onClick={onClick}
        className="glass-card-interactive group flex items-center gap-3.5 rounded-2xl px-3.5 py-2.5 text-left"
        title="Choose your avatar"
      >
        <div className="relative shrink-0 overflow-hidden rounded-xl border border-white/25 bg-[#050505] p-0.5">
          <AvatarGraphic avatarId={user.avatarId} size={42} className="rounded-[10px]" />
        </div>
        <div className="min-w-0 pr-1">
          <div className="truncate font-display text-sm font-semibold text-white">
            {user.fullName}
          </div>
          <div className="truncate text-xs text-[#A5A5A5]">
            {user.roleTitle || 'Workspace Member'} · Change avatar
          </div>
        </div>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className="glass-panel-studio group relative flex w-full flex-col justify-between overflow-hidden rounded-3xl bg-[#070707] p-6 text-left transition-all duration-200 hover:border-white/35"
    >
      {/* Subtle liquid chrome sheen overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-14 -top-14 h-44 w-44 rounded-full bg-gradient-to-br from-white/16 via-white/5 to-transparent blur-2xl transition-opacity duration-300 group-hover:opacity-90"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/45 to-transparent"
      />

      <div className="relative flex items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="relative shrink-0 rounded-2xl border border-white/30 bg-[#050505] p-1 shadow-[0_12px_28px_rgba(0,0,0,0.85)]">
            <AvatarGraphic
              avatarId={user.avatarId}
              size={72}
              className="rounded-xl transition-transform duration-200 group-hover:scale-[1.03]"
            />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium tracking-wide text-[#A5A5A5]">
              {user.roleTitle || 'Workspace Member'}
            </p>
            <h3 className="mt-1 truncate font-display text-xl font-semibold text-white">
              {user.fullName}
            </h3>
            <p className="mt-0.5 truncate text-xs text-[#8E8E8E]">{user.email}</p>
          </div>
        </div>

        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/18 bg-white/8 text-[#D9D9D9] transition-colors group-hover:border-white/40 group-hover:bg-white/15 group-hover:text-white">
          <ArrowUpRight className="h-4 w-4" />
        </span>
      </div>

      <div className="relative mt-6 flex items-center justify-between border-t border-white/12 pt-4 text-xs text-[#A5A5A5]">
        <div className="flex items-center gap-3 font-mono-num">
          <span>
            <strong className="text-white">{activeCount}</strong> active
          </span>
          <span aria-hidden="true">·</span>
          <span>
            <strong className="text-white">{completedCount}</strong> done
          </span>
        </div>
        <span className="font-medium text-[#D9D9D9] transition-colors group-hover:text-white">
          Avatar: {avatar.name} · Change
        </span>
      </div>
    </button>
  );
}
