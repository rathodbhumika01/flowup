import { NavLink, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Kanban,
  LayoutDashboard,
  LogOut,
  Menu,
  UserCog,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useAuth } from '../../context/AuthContext';
import { AvatarGraphic } from '../AvatarPicker/AvatarGraphic';

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onOpenMobile: () => void;
  onCloseMobile: () => void;
  onOpenAvatarPicker: () => void;
}

const MAIN_LINKS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/tasks', label: 'My Tasks', icon: Kanban },
  { to: '/completed', label: 'Completed', icon: CheckCircle2 },
];

export function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onOpenMobile,
  onCloseMobile,
  onOpenAvatarPicker,
}: SidebarProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    onCloseMobile();
    navigate('/login', { replace: true });
  };

  const renderNavLinks = (isCollapsed: boolean, onNavigate?: () => void) => (
    <div className="flex flex-1 flex-col justify-between overflow-y-auto px-3 py-4">
      <nav aria-label="Primary navigation" className="space-y-1.5">
        {!isCollapsed && (
          <div className="px-3 pb-2 text-[11px] font-medium tracking-wider text-[#777777] uppercase">
            Workspace
          </div>
        )}
        {MAIN_LINKS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onNavigate}
            title={isCollapsed ? label : undefined}
            className={({ isActive }) =>
              `group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                isActive ? 'text-white' : 'text-[#A5A5A5] hover:bg-white/[0.06] hover:text-white'
              } ${isCollapsed ? 'justify-center px-2' : ''}`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.span
                    layoutId="sidebar-active-pill"
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute inset-0 rounded-xl border border-white/25 bg-white/[0.11] shadow-[inset_0_1px_0_rgba(255,255,255,0.28)]"
                  />
                )}
                <Icon className="relative z-10 h-[18px] w-[18px] shrink-0" />
                {!isCollapsed && <span className="relative z-10">{label}</span>}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="mt-6 space-y-2 border-t border-white/12 pt-4">
        {!isCollapsed && (
          <div className="px-3 pb-1 text-[11px] font-medium tracking-wider text-[#777777] uppercase">
            Account
          </div>
        )}

        <NavLink
          to="/profile"
          onClick={onNavigate}
          title={isCollapsed ? 'Profile & Settings' : undefined}
          className={({ isActive }) =>
            `group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
              isActive ? 'text-white' : 'text-[#A5A5A5] hover:bg-white/[0.06] hover:text-white'
            } ${isCollapsed ? 'justify-center px-2' : ''}`
          }
        >
          {({ isActive }) => (
            <>
              {isActive && (
                <motion.span
                  layoutId="sidebar-active-pill"
                  transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute inset-0 rounded-xl border border-white/25 bg-white/[0.11] shadow-[inset_0_1px_0_rgba(255,255,255,0.28)]"
                />
              )}
              <UserCog className="relative z-10 h-[18px] w-[18px] shrink-0" />
              {!isCollapsed && <span className="relative z-10">Profile & Settings</span>}
            </>
          )}
        </NavLink>

        <button
          type="button"
          onClick={handleLogout}
          title={isCollapsed ? 'Logout' : undefined}
          className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[#A5A5A5] transition-colors hover:bg-white/[0.08] hover:text-white whitespace-nowrap ${
            isCollapsed ? 'justify-center px-2' : ''
          }`}
        >
          <LogOut className="h-[18px] w-[18px] shrink-0" />
          {!isCollapsed && <span>Logout</span>}
        </button>

        {user && (
          <button
            type="button"
            onClick={() => {
              onOpenAvatarPicker();
              if (onNavigate) onNavigate();
            }}
            className={`mt-2 flex w-full items-center gap-3 rounded-2xl border border-white/15 bg-white/[0.05] p-2 text-left transition-colors hover:border-white/30 hover:bg-white/[0.09] ${
              isCollapsed ? 'justify-center' : ''
            }`}
            title="Change avatar"
          >
            <AvatarGraphic avatarId={user.avatarId} size={36} className="shrink-0 rounded-xl" />
            {!isCollapsed && (
              <div className="min-w-0">
                <div className="truncate text-xs font-semibold text-white">{user.fullName}</div>
                <div className="truncate text-[11px] text-[#8E8E8E]">Change avatar</div>
              </div>
            )}
          </button>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Compact Header Bar (<= 15% mobile viewport height) */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-white/15 bg-[#080808]/85 px-4 backdrop-blur-xl lg:hidden">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/25 bg-white/10 font-display text-sm font-bold text-white">
            F
          </span>
          <span className="font-display text-base font-semibold tracking-tight text-white">
            FlowUp.
          </span>
        </div>

        <div className="flex items-center gap-2">
          {user && (
            <button
              type="button"
              onClick={onOpenAvatarPicker}
              aria-label="Choose avatar"
              className="rounded-xl border border-white/20 p-0.5"
            >
              <AvatarGraphic avatarId={user.avatarId} size={32} className="rounded-[9px]" />
            </button>
          )}
          <button
            type="button"
            onClick={onOpenMobile}
            aria-label="Open navigation menu"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/18 bg-white/[0.06] text-white"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </header>

      {/* Desktop Collapsible Glass Sidebar */}
      <aside
        className={`hidden shrink-0 flex-col border-r border-white/15 bg-[#0b0b0b]/85 backdrop-blur-2xl transition-[width] duration-200 lg:flex ${
          collapsed ? 'w-[80px]' : 'w-[256px]'
        }`}
      >
        <div
          className={`flex h-16 items-center border-b border-white/12 px-4 ${
            collapsed ? 'justify-center' : 'justify-between'
          }`}
        >
          <div className="flex items-center gap-2.5 overflow-hidden">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/30 bg-white/10 font-display text-base font-bold text-white shadow-inner">
              F
            </span>
            {!collapsed && (
              <span className="font-display text-lg font-semibold tracking-tight text-white whitespace-nowrap">
                FlowUp.
              </span>
            )}
          </div>

          {!collapsed && (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Collapse sidebar"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/12 bg-white/[0.04] text-[#A5A5A5] transition-colors hover:border-white/28 hover:text-white"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          )}
        </div>

        {collapsed && (
          <div className="flex justify-center pt-3">
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Expand sidebar"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/12 bg-white/[0.04] text-[#A5A5A5] transition-colors hover:border-white/28 hover:text-white"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}

        {renderNavLinks(collapsed)}
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={onCloseMobile}
              className="absolute inset-0 bg-black/75 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="glass-panel-studio relative z-10 flex h-full w-72 flex-col bg-[#0d0d0d]/95"
            >
              <div className="flex h-14 items-center justify-between border-b border-white/12 px-4">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/25 bg-white/10 font-display text-sm font-bold text-white">
                    F
                  </span>
                  <span className="font-display text-base font-semibold text-white">FlowUp.</span>
                </div>
                <button
                  type="button"
                  onClick={onCloseMobile}
                  aria-label="Close navigation menu"
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-[#A5A5A5] hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              {renderNavLinks(false, onCloseMobile)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
