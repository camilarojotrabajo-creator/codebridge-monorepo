import React from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Sparkles,
  Target,
} from 'lucide-react';
import { MichiCode } from '../components/MichiCode';
import {
  Capsule,
  STUDENT_PROFILE,
  TOPIC_PROGRESS,
  TopicName,
  ViewId,
} from '../data/mockData';

interface DashboardViewProps {
  capsules: Capsule[];
  userName?: string;
  onNavigate: (view: ViewId) => void;
  onOpenCapsule: (capsuleId: string) => void;
  onFilterTopic: (topic: TopicName) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  capsules,
  userName,
  onNavigate,
  onOpenCapsule,
  onFilterTopic,
}) => {
  const primerNombre = userName?.trim()
    ? userName.trim().split(' ')[0]
    : 'Sofía';
  const pendingCount = capsules.filter((c) => c.status !== 'Dominada').length;
  const recommended = capsules.slice(0, 4);

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Hero Greeting + MichiCode Card */}
      <section className="bg-white rounded-2xl border border-[#E2E8F0] p-5 sm:p-7 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 flex-1">
            <div className="shrink-0">
              <MichiCode mood="greeting" size={96} />
            </div>

            <div className="space-y-2.5 flex-1">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EDF2FF] text-[#3B5BDB] text-xs font-semibold">
                <Target className="w-3.5 h-3.5" />
                <span>Meta del día: {STUDENT_PROFILE.pendingToday} cápsulas pendientes de repaso</span>
              </div>

              <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-[#0F172A]">
                ¡Hola, {primerNombre}! Paso a paso se domina la lógica
              </h1>

              {/* MichiCode Speech Bubble */}
              <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl px-4 py-3 text-sm text-[#334155] leading-relaxed">
                <span className="font-semibold text-[#3B5BDB]">MichiCode dice:</span>{' '}
                «Hoy tenemos retos cortos de 3 minutos. No necesitas memorizar todo: observa qué hace cada línea con calma y detecta el detalle.»
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onOpenCapsule('cap-mvc-null')}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#3B5BDB] hover:bg-[#364FC7] text-white text-sm font-semibold transition-colors shadow-xs"
            >
              <span>Continuar entrenamiento</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('foundations')}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#F3F0FF] hover:bg-[#E5DBFF] text-[#7048E8] text-sm font-semibold border border-[#7048E8]/20 transition-colors"
            >
              <BookOpen className="w-4 h-4" />
              <span>Fundamentos Conceptuales</span>
            </button>
          </div>
        </div>
      </section>

      {/* Topic Progress Cards */}
      <section aria-labelledby="progress-heading">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 id="progress-heading" className="text-lg font-bold text-[#0F172A]">
              Tu progreso por tema
            </h2>
            <p className="text-sm text-[#64748B]">
              {pendingCount} cápsulas pendientes en tu ruta · {STUDENT_PROFILE.masteredTotal} dominadas en total
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {TOPIC_PROGRESS.map((topic) => {
            const pct = Math.round((topic.completed / topic.total) * 100);
            return (
              <button
                key={topic.id}
                type="button"
                onClick={() => onFilterTopic(topic.name)}
                className="text-left bg-white rounded-2xl border border-[#E2E8F0] p-5 hover:border-[#3B5BDB]/50 hover:shadow-sm transition-all group"
              >
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span
                    className="px-2.5 py-1 rounded-lg text-xs font-semibold"
                    style={{ backgroundColor: topic.bgTint, color: topic.accentColor }}
                  >
                    {topic.completed}/{topic.total} cápsulas
                  </span>
                  <span className="text-sm font-bold text-[#0F172A] tabular-nums">{pct}%</span>
                </div>

                <h3 className="text-base font-bold text-[#0F172A] group-hover:text-[#3B5BDB] transition-colors">
                  {topic.name}
                </h3>
                <p className="text-xs sm:text-sm text-[#64748B] mt-1 leading-relaxed">
                  {topic.description}
                </p>

                <div className="mt-4 h-2 w-full rounded-full bg-[#F1F5F9] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${pct}%`, backgroundColor: topic.accentColor }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Recommended Capsules List */}
      <section aria-labelledby="recommended-heading">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#7048E8]" />
            <h2 id="recommended-heading" className="text-lg font-bold text-[#0F172A]">
              Cápsulas recomendadas para hoy
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('catalog')}
            className="text-sm font-semibold text-[#3B5BDB] hover:text-[#364FC7] inline-flex items-center gap-1"
          >
            <span>Ver catálogo completo</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {recommended.map((capsule) => {
            const isDone = capsule.status === 'Dominada';
            return (
              <div
                key={capsule.id}
                className="bg-white rounded-2xl border border-[#E2E8F0] p-5 flex flex-col justify-between gap-4 hover:border-[#CBD5E1] transition-colors"
              >
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-md bg-[#F1F5F9] text-[#334155] text-xs font-medium">
                        {capsule.topic}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-md bg-[#EDF2FF] text-[#3B5BDB] text-xs font-medium">
                        {capsule.language}
                      </span>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        isDone
                          ? 'bg-[#ECFDF5] text-[#10B981]'
                          : 'bg-[#FEF3C7] text-[#B45309]'
                      }`}
                    >
                      {isDone && <CheckCircle2 className="w-3.5 h-3.5" />}
                      {capsule.status}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-[#0F172A] leading-snug">
                    {capsule.title}
                  </h3>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[#F1F5F9]">
                  <div className="flex items-center gap-3 text-xs text-[#64748B]">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {capsule.duration}
                    </span>
                    <span>·</span>
                    <span>Nivel {capsule.level}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenCapsule(capsule.id)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#3B5BDB] hover:text-[#364FC7]"
                  >
                    <span>{isDone ? 'Repasar' : 'Resolver reto'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
