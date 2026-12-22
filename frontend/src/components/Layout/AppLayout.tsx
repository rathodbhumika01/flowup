import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { AvatarPickerModal } from '../AvatarPicker/AvatarPickerModal';
import { Sidebar } from '../Sidebar/Sidebar';

export interface LayoutOutletContext {
  openAvatarPicker: () => void;
}

export function AppLayout() {
  const { user, updateAvatar } = useAuth();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [avatarPickerOpen, setAvatarPickerOpen] = useState(false);

  return (
    <div className="relative flex min-h-screen flex-col bg-[#050505] text-white lg:flex-row">
      {/* Ambient studio lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_15%_10%,rgba(255,255,255,0.055),transparent_40%),radial-gradient(circle_at_88%_18%,rgba(255,255,255,0.04),transparent_42%)]"
      />

      <Sidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileMenuOpen}
        onOpenMobile={() => setMobileMenuOpen(true)}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onOpenAvatarPicker={() => setAvatarPickerOpen(true)}
      />

      <main className="relative z-10 min-w-0 flex-1 overflow-x-hidden px-4 py-6 sm:px-8 sm:py-8">
        <div className="mx-auto w-full max-w-[1280px]">
          <Outlet context={{ openAvatarPicker: () => setAvatarPickerOpen(true) } satisfies LayoutOutletContext} />
        </div>
      </main>

      {user && (
        <AvatarPickerModal
          isOpen={avatarPickerOpen}
          currentAvatarId={user.avatarId}
          onSave={updateAvatar}
          onClose={() => setAvatarPickerOpen(false)}
        />
      )}
    </div>
  );
}
