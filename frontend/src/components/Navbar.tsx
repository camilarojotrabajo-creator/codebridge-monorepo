import React, { useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Code2,
  Flame,
  Home,
  Layers,
  LogIn,
  LogOut,
  Menu,
  PlusCircle,
  X,
} from 'lucide-react';
import { STUDENT_PROFILE, UserRole, ViewId } from '../data/mockData';

interface NavbarProps {
  activeView: ViewId;
  userRole: UserRole;
  userName?: string;
  onNavigate: (view: ViewId) => void;
  onSwitchRole?: (role: UserRole) => void;
}

const STUDENT_NAV: { id: ViewId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Inicio', icon: Home },
  { id: 'foundations', label: 'Fundamentos', icon: BookOpen },
  { id: 'catalog', label: 'Cápsulas', icon: Layers },
  { id: 'training', label: 'Entrenamiento', icon: Code2 },
];

const TEACHER_NAV: { id: ViewId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'teacher-dashboard', label: 'Panel Docente', icon: BarChart3 },
  { id: 'teacher-catalog', label: 'Gestor de Cápsulas', icon: Layers },
  { id: 'teacher-form', label: 'Nueva Cápsula', icon: PlusCircle },
];

export const Navbar: React.FC<NavbarProps> = ({
  activeView,
  userRole,
  userName,
  onNavigate,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [confirmLogoutOpen, setConfirmLogoutOpen] = useState(false);
  const isAuthView = activeView === 'login' || activeView === 'register';
  const navItems = userRole === 'teacher' ? TEACHER_NAV : STUDENT_NAV;

  const handleSelect = (view: ViewId) => {
    onNavigate(view);
    setMobileOpen(false);
  };

  const handleConfirmLogout = () => {
    setConfirmLogoutOpen(false);
    setMobileOpen(false);
    onNavigate('login');
  };

  const displayName =
    userName || (userRole === 'teacher' ? 'Docente' : 'Estudiante');
  const initials = displayName
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <>
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-[#E2E8F0]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          {/* Logo */}
          <button
            type="button"
            onClick={() => handleSelect(userRole === 'teacher' ? 'teacher-dashboard' : 'dashboard')}
            className="flex items-center gap-2.5 text-left group focus:outline-none"
          >
            <div className="w-9 h-9 rounded-xl bg-[#3B5BDB] flex items-center justify-center shadow-xs group-hover:bg-[#364FC7] transition-colors">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M4 16C4 11.5817 7.58172 8 12 8C16.4183 8 20 11.5817 20 16"
                  stroke="white"
                  strokeWidth="2.3"
                  strokeLinecap="round"
                />
                <path d="M2 16H22" stroke="white" strokeWidth="2.2" strokeLinecap="round" />
                <path
                  d="M9.5 13L7.5 14.5L9.5 16"
                  stroke="#BAC8FF"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M14.5 13L16.5 14.5L14.5 16"
                  stroke="#BAC8FF"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <div>
              <span className="font-bold text-[17px] tracking-tight text-[#0F172A] block leading-none">
                Code<span className="text-[#3B5BDB]">Bridge</span>
              </span>
              <span className="text-[11px] text-[#64748B] font-medium hidden sm:block mt-0.5">
                Lógica sin ansiedad
              </span>
            </div>
          </button>

          {/* Desktop Navigation */}
          {!isAuthView && (
            <nav className="hidden md:flex items-center gap-1" aria-label="Navegación principal">
              {navItems.map(({ id, label, icon: Icon }) => {
                const isActive = activeView === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleSelect(id)}
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium transition-colors ${
                      isActive
                        ? userRole === 'teacher'
                          ? 'bg-[#F3F0FF] text-[#7048E8]'
                          : 'bg-[#EDF2FF] text-[#3B5BDB]'
                        : 'text-[#475569] hover:text-[#0F172A] hover:bg-[#F1F5F9]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </nav>
          )}

          {/* Profile + Logout */}
          <div className="flex items-center gap-2">
            {isAuthView ? (
              <button
                type="button"
                onClick={() => handleSelect('dashboard')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-[#EDF2FF] text-xs font-semibold text-[#334155] transition-colors"
              >
                <LogIn className="w-3.5 h-3.5 text-[#3B5BDB]" />
                <span>Ir al Dashboard</span>
              </button>
            ) : (
              <>
                {userRole === 'student' && (
                  <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FEF3C7]/70 border border-[#FDE68A] text-[#92400E] text-xs font-semibold">
                    <Flame className="w-3.5 h-3.5 text-[#F59E0B]" />
                    <span>{STUDENT_PROFILE.streakDays} días</span>
                  </div>
                )}

                <div className="flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full bg-[#F8FAFC] border border-[#E2E8F0]">
                  <div
                    className={`w-7 h-7 rounded-full text-white text-xs font-bold flex items-center justify-center ${
                      userRole === 'teacher' ? 'bg-[#3B5BDB]' : 'bg-[#7048E8]'
                    }`}
                  >
                    {initials}
                  </div>
                  <div className="hidden sm:block text-left leading-tight">
                    <p className="text-xs font-semibold text-[#0F172A]">{displayName}</p>
                    <p className="text-[10px] text-[#64748B]">
                      {userRole === 'teacher' ? 'Docente' : 'Estudiante'}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setConfirmLogoutOpen(true)}
                  className="hidden md:inline-flex p-2 rounded-xl border border-[#E2E8F0] text-[#64748B] hover:text-[#EF4444] hover:bg-[#FEF2F2] transition-colors"
                  title="Cerrar sesión"
                  aria-label="Cerrar sesión"
                >
                  <LogOut className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setMobileOpen((prev) => !prev)}
                  className="md:hidden p-2 rounded-xl border border-[#E2E8F0] text-[#334155] hover:bg-[#F1F5F9]"
                  aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
                >
                  {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </button>
              </>
            )}
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && !isAuthView && (
          <nav
            className="md:hidden border-t border-[#E2E8F0] bg-white px-4 py-3 space-y-1"
            aria-label="Navegación móvil"
          >
            {navItems.map(({ id, label, icon: Icon }) => {
              const isActive = activeView === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleSelect(id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#EDF2FF] text-[#3B5BDB]'
                      : 'text-[#475569] hover:bg-[#F8FAFC]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{label}</span>
                </button>
              );
            })}

            <div className="pt-2 mt-2 border-t border-[#F1F5F9] flex flex-col gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  setConfirmLogoutOpen(true);
                }}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-[#EF4444] hover:bg-[#FEF2F2]"
              >
                <LogOut className="w-4 h-4" />
                <span>Cerrar sesión</span>
              </button>
            </div>
          </nav>
        )}
      </header>

      {/* Modal de confirmación para cerrar sesión */}
      {confirmLogoutOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setConfirmLogoutOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="logout-modal-title"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl border border-[#E2E8F0] max-w-sm w-full p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-100 text-red-600 flex items-center justify-center shrink-0">
                <LogOut className="w-5 h-5" />
              </div>
              <div>
                <h3 id="logout-modal-title" className="text-base font-bold text-[#0F172A]">
                  ¿Cerrar sesión?
                </h3>
                <p className="text-xs sm:text-sm text-[#475569] mt-1">
                  Saldrás de tu cuenta de <strong className="text-[#0F172A]">{displayName}</strong> y volverás a la pantalla de inicio de sesión.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmLogoutOpen(false)}
                className="px-4 py-2 rounded-xl border border-[#CBD5E1] text-xs sm:text-sm font-semibold text-[#475569] hover:bg-[#F8FAFC]"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmLogout}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs sm:text-sm font-semibold transition-colors"
              >
                Sí, salir
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};