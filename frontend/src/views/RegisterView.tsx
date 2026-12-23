import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  BookOpenCheck,
  GraduationCap,
  Loader2,
  Lock,
  Mail,
  User,
} from 'lucide-react';
import { MichiCode } from '../components/MichiCode';
import { UserRole, ViewId } from '../data/mockData';
import { authService } from '../services/authService';
import { ApiError } from '../services/fundamentoService';

interface RegisterViewProps {
  onRegisterSuccess: (role: UserRole, fullName: string, email?: string) => void;
  onNavigate: (view: ViewId) => void;
}

export const RegisterView: React.FC<RegisterViewProps> = ({
  onRegisterSuccess,
  onNavigate,
}) => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('student');
  const [touched, setTouched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const nameError =
    touched && fullName.trim().length < 3
      ? 'Ingresa tu nombre completo (mínimo 3 caracteres).'
      : '';
  const emailError =
    touched && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
      ? 'Ingresa un correo institucional válido.'
      : '';
  const passwordError =
    touched && password.trim().length < 6
      ? 'La contraseña debe tener al menos 6 caracteres.'
      : '';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    setApiError(null);

    if (
      fullName.trim().length < 3 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
      password.trim().length < 6
    ) {
      return;
    }

    setLoading(true);
    try {
      const usuario = await authService.register({
        nombreCompleto: fullName.trim(),
        correo: email.trim(),
        password: password.trim(),
        rol: role === 'teacher' ? 'DOCENTE' : 'ESTUDIANTE',
      });
      const mappedRole: UserRole = usuario.rol === 'DOCENTE' ? 'teacher' : 'student';
      onRegisterSuccess(mappedRole, usuario.nombreCompleto, usuario.correo);
    } catch (err) {
      const errData = err as ApiError;
      setApiError(errData.detail || 'No se pudo completar el registro en el servidor.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center py-8 px-4">
      <div className="w-full max-w-[500px] bg-white rounded-2xl border border-[#E2E8F0] p-6 sm:p-8 shadow-xs space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#7048E8]">
              Bienvenido a CodeBridge
            </span>
            <h1 className="text-xl sm:text-2xl font-bold text-[#0F172A] mt-0.5">
              Crea tu cuenta
            </h1>
            <p className="text-xs sm:text-sm text-[#64748B] mt-1">
              Empieza a practicar depuración en cápsulas de 3 minutos.
            </p>
          </div>
          <div className="shrink-0">
            <MichiCode mood="greeting" size={68} />
          </div>
        </div>

        {apiError && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-3 flex items-start gap-2 text-xs sm:text-sm text-red-800">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <span>{apiError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate autoComplete="off" className="space-y-4">
          {/* Full Name */}
          <div className="space-y-1.5">
            <label htmlFor="reg-name" className="block text-xs font-semibold text-[#334155]">
              Nombre completo
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
               id="reg-name"
               type="text"
               autoComplete="off"
               value={fullName}
               onChange={(e) => setFullName(e.target.value)}
               placeholder="Escribe tu nombre y apellido"
               className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 ${
                  nameError
                    ? 'border-[#EF4444] bg-[#FEF2F2]/50 focus:ring-[#EF4444]/25'
                    : 'border-[#E2E8F0] bg-[#F8FAFC] focus:ring-[#3B5BDB]/25 focus:border-[#3B5BDB]'
                 }`}
               />
            </div>
            {nameError && (
              <p className="flex items-center gap-1.5 text-xs text-[#EF4444] font-medium">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{nameError}</span>
              </p>
            )}
          </div>

          {/* Institutional Email */}
          <div className="space-y-1.5">
            <label htmlFor="reg-email" className="block text-xs font-semibold text-[#334155]">
              Correo institucional
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="reg-email"
                type="email"
                autoComplete="off"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nombre@instituto.edu"
                className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 ${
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
            <label htmlFor="reg-pass" className="block text-xs font-semibold text-[#334155]">
              Contraseña
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="reg-pass"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mínimo 6 caracteres"
                className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 ${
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

          {/* Visual Card Role Selector */}
          <div className="space-y-2">
            <span className="block text-xs font-semibold text-[#334155]">
              Selecciona tu rol en la plataforma
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="radiogroup" aria-label="Rol de usuario">
              <button
                type="button"
                role="radio"
                aria-checked={role === 'student'}
                onClick={() => setRole('student')}
                className={`text-left p-4 rounded-xl border transition-all flex items-start gap-3 ${
                  role === 'student'
                    ? 'border-[#3B5BDB] bg-[#EDF2FF]/60 ring-1 ring-[#3B5BDB]'
                    : 'border-[#E2E8F0] bg-white hover:border-[#CBD5E1]'
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                    role === 'student'
                      ? 'bg-[#3B5BDB] text-white'
                      : 'bg-[#F1F5F9] text-[#475569]'
                  }`}
                >
                  <GraduationCap className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#0F172A]">Estudiante</p>
                  <p className="text-xs text-[#64748B] mt-0.5 leading-snug">
                    Resuelve cápsulas y aprende con MichiCode.
                  </p>
                </div>
              </button>

              <button
                type="button"
                role="radio"
                aria-checked={role === 'teacher'}
                onClick={() => setRole('teacher')}
                className={`text-left p-4 rounded-xl border transition-all flex items-start gap-3 ${
                  role === 'teacher'
                    ? 'border-[#7048E8] bg-[#F3F0FF]/70 ring-1 ring-[#7048E8]'
                    : 'border-[#E2E8F0] bg-white hover:border-[#CBD5E1]'
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                    role === 'teacher'
                      ? 'bg-[#7048E8] text-white'
                      : 'bg-[#F1F5F9] text-[#475569]'
                  }`}
                >
                  <BookOpenCheck className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#0F172A]">Docente</p>
                  <p className="text-xs text-[#64748B] mt-0.5 leading-snug">
                    Crea retos y monitorea métricas del curso.
                  </p>
                </div>
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#3B5BDB] hover:bg-[#364FC7] text-white text-sm font-semibold transition-colors shadow-xs disabled:opacity-50"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>Crear cuenta</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <p className="text-center text-xs sm:text-sm text-[#64748B]">
          ¿Ya tienes una cuenta?{' '}
          <button
            type="button"
            onClick={() => onNavigate('login')}
            className="font-semibold text-[#3B5BDB] hover:text-[#364FC7] hover:underline"
          >
            Iniciar sesión
          </button>
        </p>
      </div>
    </div>
  );
};