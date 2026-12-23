import { useState } from 'react';
import { Navbar } from './components/Navbar';
import { CAPSULES, Capsule, TopicName, UserRole, ViewId } from './data/mockData';
import { CatalogView } from './views/CatalogView';
import { DashboardView } from './views/DashboardView';
import { FoundationsView } from './views/FoundationsView';
import { LoginView } from './views/LoginView';
import { NotFoundView } from './views/NotFoundView';
import { RegisterView } from './views/RegisterView';
import { TeacherCatalogView } from './views/TeacherCatalogView';
import { TeacherDashboardView } from './views/TeacherDashboardView';
import { TeacherFormView } from './views/TeacherFormView';
import { TrainingView } from './views/TrainingView';

const RUTAS_VALIDAS = new Set([
  '/',
  '/login',
  '/register',
  '/dashboard',
  '/fundamentos',
  '/catalogo',
  '/entrenamiento',
  '/docente',
]);

const SESSION_KEY = 'codebridge_session';

interface StoredSession {
  role: UserRole;
  userName: string;
  userEmail?: string;
}

function readStoredSession(): StoredSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    const token = localStorage.getItem('codebridge_token');
    if (!raw || !token) return null;
    return JSON.parse(raw) as StoredSession;
  } catch {
    return null;
  }
}

function buildInitialCapsules(role: UserRole, email: string): Capsule[] {
  const normalized = email.trim().toLowerCase();
  const isLegacyStudent = normalized.includes('alumno_prueba') || normalized.includes('sofia');
  const isLegacyTeacher = normalized.includes('docente_claudio') || normalized.includes('carlos');

  // Cuentas de prueba conservan sus datos originales
  if (role === 'student' && isLegacyStudent) {
    return CAPSULES;
  }
  if (role === 'teacher' && isLegacyTeacher) {
    return CAPSULES;
  }

  // Docente nuevo: inicia sin cápsulas precargadas
  if (role === 'teacher') {
    return [];
  }

  // Estudiante nuevo: inicia con las cápsulas en 'Pendiente', leyendo solo su propio progreso guardado
  const progressKey = `codebridge_progreso_${normalized || 'nuevo'}`;
  let masteredIds: string[] = [];
  try {
    const raw = localStorage.getItem(progressKey);
    masteredIds = raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    masteredIds = [];
  }

  return CAPSULES.map((cap) => ({
    ...cap,
    status: masteredIds.includes(cap.id) ? 'Dominada' : 'Pendiente',
  }));
}

export default function App() {
  const savedSession = readStoredSession();

  const [isNotFound, setIsNotFound] = useState<boolean>(
    () => !RUTAS_VALIDAS.has(window.location.pathname)
  );
  const [userRole, setUserRole] = useState<UserRole>(
    savedSession?.role ?? 'student'
  );
  const [userName, setUserName] = useState<string>(
    savedSession?.userName ?? ''
  );
  const [userEmail, setUserEmail] = useState<string>(
    savedSession?.userEmail ?? ''
  );
  const [activeView, setActiveView] = useState<ViewId>(() => {
    if (!savedSession) return 'login';
    return savedSession.role === 'teacher' ? 'teacher-dashboard' : 'dashboard';
  });
  const [capsules, setCapsules] = useState<Capsule[]>(() =>
    savedSession
      ? buildInitialCapsules(savedSession.role, savedSession.userEmail ?? '')
      : CAPSULES
  );
  const [activeCapsuleId, setActiveCapsuleId] = useState<string>('cap-mvc-null');
  const [editingCapsuleId, setEditingCapsuleId] = useState<string | null>(null);
  const [catalogTopicFilter, setCatalogTopicFilter] = useState<TopicName | 'Todos'>('Todos');

  const saveSession = (role: UserRole, fullName: string, email: string) => {
    localStorage.setItem(
      SESSION_KEY,
      JSON.stringify({ role, userName: fullName, userEmail: email })
    );
  };

  const clearSession = () => {
    localStorage.removeItem(SESSION_KEY);
    localStorage.removeItem('codebridge_token');
  };

  const activeCapsule =
    capsules.find((c) => c.id === activeCapsuleId) ?? capsules[0];
  const editingCapsule = editingCapsuleId
    ? capsules.find((c) => c.id === editingCapsuleId) ?? null
    : null;

  const handleRecoverFrom404 = () => {
    window.history.replaceState({}, '', '/');
    setIsNotFound(false);
    if (!readStoredSession()) {
      setActiveView('login');
      return;
    }
    setActiveView(userRole === 'teacher' ? 'teacher-dashboard' : 'dashboard');
  };

  const handleNavigate = (view: ViewId) => {
    if (view === 'login') {
      clearSession();
      setUserName('');
      setUserEmail('');
    }
    if (view === 'catalog') {
      setCatalogTopicFilter('Todos');
    }
    if (view === 'teacher-form') {
      setEditingCapsuleId(null);
    }
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSwitchRole = (role: UserRole) => {
    setUserRole(role);
    setActiveView(role === 'teacher' ? 'teacher-dashboard' : 'dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLoginSuccess = (role: UserRole, fullName = '', email = '') => {
    setUserRole(role);
    setUserName(fullName);
    setUserEmail(email);
    setCapsules(buildInitialCapsules(role, email));
    saveSession(role, fullName, email);
    setActiveView(role === 'teacher' ? 'teacher-dashboard' : 'dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRegisterSuccess = (role: UserRole, fullName: string, email = '') => {
    setUserRole(role);
    setUserName(fullName);
    setUserEmail(email);
    setCapsules(buildInitialCapsules(role, email));
    saveSession(role, fullName, email);
    setActiveView(role === 'teacher' ? 'teacher-dashboard' : 'dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenCapsule = (capsuleId: string) => {
    setActiveCapsuleId(capsuleId);
    setActiveView('training');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCreateNewCapsule = () => {
    setEditingCapsuleId(null);
    setActiveView('teacher-form');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEditCapsule = (capsuleId: string) => {
    setEditingCapsuleId(capsuleId);
    setActiveView('teacher-form');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveCapsule = (saved: Capsule) => {
    setCapsules((prev) => {
      const exists = prev.some((c) => c.id === saved.id);
      if (exists) {
        return prev.map((c) => (c.id === saved.id ? saved : c));
      }
      return [saved, ...prev];
    });
    setEditingCapsuleId(null);
    setActiveView('teacher-catalog');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteCapsule = (capsuleId: string) => {
    setCapsules((prev) => prev.filter((c) => c.id !== capsuleId));
  };

  const handleFilterTopic = (topic: TopicName) => {
    setCatalogTopicFilter(topic);
    setActiveView('catalog');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleMarkMastered = (capsuleId: string) => {
    setCapsules((prev) =>
      prev.map((c) => (c.id === capsuleId ? { ...c, status: 'Dominada' } : c))
    );
    const normalized = userEmail.trim().toLowerCase();
    if (normalized) {
      const progressKey = `codebridge_progreso_${normalized}`;
      try {
        const raw = localStorage.getItem(progressKey);
        const list: string[] = raw ? JSON.parse(raw) : [];
        if (!list.includes(capsuleId)) {
          localStorage.setItem(progressKey, JSON.stringify([...list, capsuleId]));
        }
      } catch {
        // sin acción
      }
    }
  };

  if (isNotFound) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
        <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <NotFoundView onGoHome={handleRecoverFrom404} />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      <Navbar
        activeView={activeView}
        userRole={userRole}
        userName={userName}
        onNavigate={handleNavigate}
        onSwitchRole={handleSwitchRole}
      />

      <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {activeView === 'login' && (
          <LoginView
            onLoginSuccess={handleLoginSuccess}
            onNavigate={handleNavigate}
          />
        )}

        {activeView === 'register' && (
          <RegisterView
            onRegisterSuccess={handleRegisterSuccess}
            onNavigate={handleNavigate}
          />
        )}

        {activeView === 'dashboard' && (
          <DashboardView
            capsules={capsules}
            userName={userName}
            userEmail={userEmail}
            onNavigate={handleNavigate}
            onOpenCapsule={handleOpenCapsule}
            onFilterTopic={handleFilterTopic}
          />
        )}

        {activeView === 'foundations' && (
          <FoundationsView
            onNavigate={handleNavigate}
            onOpenMvcPractice={() => handleOpenCapsule('cap-mvc-null')}
          />
        )}

        {activeView === 'catalog' && (
          <CatalogView
            capsules={capsules}
            initialTopic={catalogTopicFilter}
            onOpenCapsule={handleOpenCapsule}
          />
        )}

        {activeView === 'training' && (
          <TrainingView
            capsule={activeCapsule}
            onNavigate={handleNavigate}
            onMarkMastered={handleMarkMastered}
          />
        )}

        {activeView === 'teacher-dashboard' && (
          <TeacherDashboardView
            capsules={capsules}
            userEmail={userEmail}
            onNavigate={handleNavigate}
            onCreateNew={handleCreateNewCapsule}
            onEditCapsule={handleEditCapsule}
          />
        )}

        {activeView === 'teacher-catalog' && (
          <TeacherCatalogView
            capsules={capsules}
            onCreateNew={handleCreateNewCapsule}
            onViewCapsule={handleOpenCapsule}
            onEditCapsule={handleEditCapsule}
            onDeleteCapsule={handleDeleteCapsule}
          />
        )}

        {activeView === 'teacher-form' && (
          <TeacherFormView
            initialCapsule={editingCapsule}
            onSave={handleSaveCapsule}
            onCancel={() => handleNavigate('teacher-catalog')}
          />
        )}
      </main>

      <footer className="border-t border-[#E2E8F0] bg-white/70 mt-10">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#64748B]">
          <span>CodeBridge · Microaprendizaje de lógica y depuración</span>
          <span>Acompañado por MichiCode · Java & Spring Boot</span>
        </div>
      </footer>
    </div>
  );
}