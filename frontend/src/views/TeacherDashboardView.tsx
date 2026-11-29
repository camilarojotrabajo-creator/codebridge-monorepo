import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Layers,
  Plus,
  TrendingUp,
} from 'lucide-react';
import { MichiCode } from '../components/MichiCode';
import { Capsule, ViewId } from '../data/mockData';

interface TeacherDashboardViewProps {
  capsules: Capsule[];
  onNavigate: (view: ViewId) => void;
  onCreateNew: () => void;
  onEditCapsule: (capsuleId: string) => void;
}

export const TeacherDashboardView: React.FC<TeacherDashboardViewProps> = ({
  capsules,
  onNavigate,
  onCreateNew,
  onEditCapsule,
}) => {
  const activeCapsules = capsules.filter((c) => c.publishStatus === 'Publicada');
  const draftCount = capsules.length - activeCapsules.length;

  const topErrorCapsule = [...capsules].sort(
    (a, b) => (b.errorRate ?? 0) - (a.errorRate ?? 0)
  )[0];

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Welcome & Shortcuts Header */}
      <section className="bg-white rounded-2xl border border-[#E2E8F0] p-5 sm:p-7 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 flex-1">
            <div className="shrink-0">
              <MichiCode mood="greeting" size={92} />
            </div>

            <div className="space-y-2 flex-1">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F3F0FF] text-[#7048E8] text-xs font-semibold">
                Panel Docente · Cohorte Java &amp; Spring
              </span>
              <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-[#0F172A]">
                Resumen pedagógico del curso
              </h1>
              <p className="text-sm text-[#475569] leading-relaxed max-w-2xl">
                Monitorea dónde tropiezan tus estudiantes y publica cápsulas breves con explicaciones
                cercanas guiadas por MichiCode.
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0">
            <button
              type="button"
              onClick={onCreateNew}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#3B5BDB] hover:bg-[#364FC7] text-white text-sm font-semibold transition-colors shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>Crear nueva cápsula</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('teacher-catalog')}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#F8FAFC] hover:bg-[#F1F5F9] text-[#334155] text-sm font-semibold border border-[#E2E8F0] transition-colors"
            >
              <Layers className="w-4 h-4 text-[#3B5BDB]" />
              <span>Gestionar cápsulas</span>
            </button>
          </div>
        </div>
      </section>

      {/* Quick Course Metrics */}
      <section aria-label="Métricas rápidas del curso" className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Metric 1: Active Capsules */}
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#64748B] uppercase tracking-wider">
              Cápsulas activas
            </span>
            <div className="w-9 h-9 rounded-xl bg-[#EDF2FF] text-[#3B5BDB] flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
          <div>
            <p className="text-3xl font-bold text-[#0F172A] tabular-nums">
              {activeCapsules.length}
            </p>
            <p className="text-xs text-[#64748B] mt-1">
              {draftCount} en borrador · {capsules.length} totales
            </p>
          </div>
        </div>

        {/* Metric 2: Average Student Success Rate */}
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#64748B] uppercase tracking-wider">
              Tasa de acierto promedio
            </span>
            <div className="w-9 h-9 rounded-xl bg-[#ECFDF5] text-[#10B981] flex items-center justify-center">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div>
            <p className="text-3xl font-bold text-[#10B981] tabular-nums">78%</p>
            <p className="text-xs text-[#64748B] mt-1">
              +6% respecto a la semana pasada
            </p>
          </div>
        </div>

        {/* Metric 3: Capsule with Most Errors */}
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#64748B] uppercase tracking-wider">
              Cápsula con más errores
            </span>
            <div className="w-9 h-9 rounded-xl bg-[#FEF2F2] text-[#EF4444] flex items-center justify-center">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
          <div>
            <p className="text-sm font-bold text-[#0F172A] leading-snug line-clamp-2">
              {topErrorCapsule?.title ?? 'Sin datos'}
            </p>
            <p className="text-xs text-[#EF4444] font-semibold mt-1.5">
              {topErrorCapsule?.errorRate ?? 42}% de intentos fallidos en 1.er diagnóstico
            </p>
          </div>
        </div>
      </section>

      {/* Recent Capsules Quick Access */}
      <section className="bg-white rounded-2xl border border-[#E2E8F0] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-[#0F172A]">Últimas cápsulas del curso</h2>
            <p className="text-xs sm:text-sm text-[#64748B]">
              Edita rápidamente o revisa su estado de publicación.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('teacher-catalog')}
            className="inline-flex items-center gap-1 text-sm font-semibold text-[#3B5BDB] hover:text-[#364FC7]"
          >
            <span>Ver todas</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="divide-y divide-[#F1F5F9]">
          {capsules.slice(0, 4).map((cap) => {
            const isPublished = cap.publishStatus === 'Publicada';
            return (
              <div
                key={cap.id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                        isPublished
                          ? 'bg-[#ECFDF5] text-[#10B981]'
                          : 'bg-[#F1F5F9] text-[#64748B]'
                      }`}
                    >
                      {cap.publishStatus}
                    </span>
                    <span className="text-xs text-[#64748B]">{cap.topic}</span>
                    <span className="text-xs text-[#94A3B8]">·</span>
                    <span className="text-xs text-[#64748B]">{cap.level}</span>
                  </div>
                  <p className="text-sm font-semibold text-[#0F172A] truncate">{cap.title}</p>
                </div>

                <button
                  type="button"
                  onClick={() => onEditCapsule(cap.id)}
                  className="self-start sm:self-center px-3.5 py-1.5 rounded-lg border border-[#E2E8F0] hover:bg-[#F8FAFC] text-xs font-semibold text-[#334155] shrink-0"
                >
                  Editar
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
