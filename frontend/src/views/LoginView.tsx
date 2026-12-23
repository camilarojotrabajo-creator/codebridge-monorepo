import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  BookOpenCheck,
  GraduationCap,
  Loader2,
  Lock,
  Mail,
} from 'lucide-react';
import { MichiCode } from '../components/MichiCode';
import { UserRole, ViewId } from '../data/mockData';
import { authService } from '../services/authService';
import { ApiError } from '../services/fundamentoService';

interface LoginViewProps {
  onLoginSuccess: (role: UserRole, fullName?: string, email?: string) => void;
  onNavigate: (view: ViewId) => void;
}

export const LoginView: React.FC<LoginViewProps> = ({
  onLoginSuccess,
  onNavigate,
}) => {
  const [selectedRole, setSelectedRole] = useState<UserRole>('student');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [touched, setTouched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const emailError =
    touched && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
      ? 'Ingresa un correo institucional válido (ej. sofia@codebridge.edu).'
      : '';

  const passwordError =
    touched && password.trim().length < 6
      ? 'La contraseña debe tener al menos 6 caracteres.'
      : '';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    setApiError(null);

    const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
    const validPass = password.trim().length >= 6;
    if (!validEmail || !validPass) return;

    setLoading(true);
    try {
      const usuario = await authService.login({
        correo: email.trim(),
        password: password.trim(),
      });
      const mappedRole: UserRole = usuario.rol === 'DOCENTE' ? 'teacher' : 'student';

      if (mappedRole !== selectedRole) {
        setApiError(
          `Esta cuenta está registrada como ${
            usuario.rol === 'DOCENTE' ? 'Docente' : 'Estudiante'
          }. Cambia el selector superior para ingresar.`
        );
        return;
      }

      onLoginSuccess(mappedRole, usuario.nombreCompleto, usuario.correo);
    } catch (err) {
      const errData = err as ApiError;
      setApiError(errData.detail || 'Correo o contraseña incorrectos.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center py-8 px-4">
      <div className="w-full max-w-[440px] bg-white rounded-2xl border border-[#E2E8F0] p-6 sm:p-8 shadow-xs space-y-6">
        {/* Logo */}
        <div className="flex flex-col items-center text-center space-y-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-[#3B5BDB] flex items-center justify-center shadow-xs">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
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
            <span className="font-bold text-xl tracking-tight text-[#0F172A]">
              Code<span className="text-[#3B5BDB]">Bridge</span>
            </span>
          </div>

          {/* MichiCode Welcome */}
          <div className="w-full rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3.5 flex items-center gap-3.5 text-left">
            <div className="shrink-0">
              <MichiCode mood="greeting" size={64} />
            </div>
            <div>
              <p className="text-xs font-bold text-[#3B5BDB]">¡Hola de nuevo!</p>
              <p className="text-xs sm:text-sm text-[#475569] leading-snug mt-0.5">
                Selecciona tu perfil e inicia sesión para continuar.
              </p>
            </div>
          </div>
        </div>

        {/* Selector explícito de rol */}
        <div className="space-y-1.5">
          <span className="block text-xs font-semibold text-[#334155]">
            Ingresar como
          </span>
          <div className="grid grid-cols-2 gap-2.5" role="radiogroup" aria-label="Seleccionar rol de ingreso">
            <button
              type="button"
              role="radio"
              aria-checked={selectedRole === 'student'}
              onClick={() => {
                setSelectedRole('student');
                setApiError(null);
              }}
              className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs sm:text-sm font-semibold transition-all ${
                selectedRole === 'student'
                  ? 'border-[#3B5BDB] bg-[#EDF2FF] text-[#3B5BDB] ring-1 ring-[#3B5BDB]'
                  : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:border-[#CBD5E1]'
              }`}
            >
              <GraduationCap className="w-4 h-4" />
              <span>Estudiante</span>
            </button>

            <button
              type="button"
              role="radio"
              aria-checked={selectedRole === 'teacher'}
              onClick={() => {
                setSelectedRole('teacher');
                setApiError(null);
              }}
              className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs sm:text-sm font-semibold transition-all ${
                selectedRole === 'teacher'
                  ? 'border-[#7048E8] bg-[#F3F0FF] text-[#7048E8] ring-1 ring-[#7048E8]'
                  : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:border-[#CBD5E1]'
              }`}
            >
              <BookOpenCheck className="w-4 h-4" />
              <span>Docente</span>
            </button>
          </div>
        </div>

        {apiError && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-3 flex items-start gap-2 text-xs sm:text-sm text-red-800">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <span>{apiError}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} noValidate autoComplete="off" className="space-y-4">
          {/* Email */}
          <div className="space-y-1.5">
            <label htmlFor="login-email" className="block text-xs font-semibold text-[#334155]">
              Correo electrónico
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="login-email"
                type="email"
                autoComplete="off"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={
                  selectedRole === 'teacher'
                    ? 'docente@codebridge.edu'
                    : 'estudiante@codebridge.edu'
                }
                className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 transition-colors ${
                  emailError
                    ? 'border-[#EF4444] bg-[#FEF2F2]/50 focus:ring-[#EF4444]/25'
                    : 'border-[#E2E8F0] bg-[#F8FAFC] focus:ring-[#3B5BDB]/25 focus:border-[#3B5BDB]'
                }`}
              />
            </div>
            {emailError && (
              <p className="flex items-center gap-1.5 text-xs text-[#EF4444] font-medium">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{emailError}</span>
              </p>
            )}
          </div>

          {/* Password */}
          <div className="space-y-1.5">
            <label htmlFor="login-password" className="block text-xs font-semibold text-[#334155]">
              Contraseña
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="login-password"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 transition-colors ${
                  passwordError
                    ? 'border-[#EF4444] bg-[#FEF2F2]/50 focus:ring-[#EF4444]/25'
                    : 'border-[#E2E8F0] bg-[#F8FAFC] focus:ring-[#3B5BDB]/25 focus:border-[#3B5BDB]'
                }`}
              />
            </div>
            {passwordError && (
              <p className="flex items-center gap-1.5 text-xs text-[#EF4444] font-medium">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{passwordError}</span>
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#3B5BDB] hover:bg-[#364FC7] text-white text-sm font-semibold transition-colors shadow-xs disabled:opacity-50"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>
              Ingresar como {selectedRole === 'teacher' ? 'Docente' : 'Estudiante'}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Quick Demo Access */}
        <div className="pt-2 border-t border-[#F1F5F9] space-y-2.5">
          <p className="text-[11px] text-center text-[#64748B] font-medium">
            O usar perfil de demostración sin contraseña
          </p>
          <button
            type="button"
            onClick={() => onLoginSuccess(selectedRole)}
            className="w-full px-3 py-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-[#EDF2FF] hover:border-[#3B5BDB]/40 text-xs font-semibold text-[#334155] transition-colors"
          >
            Acceso rápido demo ({selectedRole === 'teacher' ? 'Carlos · Docente' : 'Sofía · Estudiante'})
          </button>
        </div>

        {/* Link to Register */}
        <p className="text-center text-xs sm:text-sm text-[#64748B]">
          ¿Aún no tienes cuenta?{' '}
          <button
            type="button"
            onClick={() => onNavigate('register')}
            className="font-semibold text-[#3B5BDB] hover:text-[#364FC7] hover:underline"
          >
            Crear cuenta
          </button>
        </p>
      </div>
    </div>
  );
};