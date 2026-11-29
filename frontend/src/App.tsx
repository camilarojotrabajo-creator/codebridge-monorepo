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

export default function App() {
  const [isNotFound, setIsNotFound] = useState<boolean>(
    () => !RUTAS_VALIDAS.has(window.location.pathname)
  );
  const [activeView, setActiveView] = useState<ViewId>('dashboard');
  const [userRole, setUserRole] = useState<UserRole>('student');
  const [userName, setUserName] = useState<string>('');
  const [capsules, setCapsules] = useState<Capsule[]>(CAPSULES);
  const [activeCapsuleId, setActiveCapsuleId] = useState<string>('cap-mvc-null');
  const [editingCapsuleId, setEditingCapsuleId] = useState<string | null>(null);
  const [catalogTopicFilter, setCatalogTopicFilter] = useState<TopicName | 'Todos'>('Todos');

  const activeCapsule =
    capsules.find((c) => c.id === activeCapsuleId) ?? capsules[0];
  const editingCapsule = editingCapsuleId
    ? capsules.find((c) => c.id === editingCapsuleId) ?? null
    : null;

  const handleRecoverFrom404 = () => {
    window.history.replaceState({}, '', '/');
    setIsNotFound(false);
    setActiveView(userRole === 'teacher' ? 'teacher-dashboard' : 'dashboard');
  };

  const handleNavigate = (view: ViewId) => {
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
    setUserName('');
    setActiveView(role === 'teacher' ? 'teacher-dashboard' : 'dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLoginSuccess = (role: UserRole, fullName = '') => {
    setUserRole(role);
    setUserName(fullName);
    setActiveView(role === 'teacher' ? 'teacher-dashboard' : 'dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRegisterSuccess = (role: UserRole, fullName: string) => {
    setUserRole(role);
    setUserName(fullName);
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