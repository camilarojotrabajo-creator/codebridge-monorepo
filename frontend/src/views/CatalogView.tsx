import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Filter,
  Search,
} from 'lucide-react';
import { Capsule, LevelName, TopicName } from '../data/mockData';

interface CatalogViewProps {
  capsules: Capsule[];
  initialTopic?: TopicName | 'Todos';
  onOpenCapsule: (capsuleId: string) => void;
}

const TOPICS: (TopicName | 'Todos')[] = [
  'Todos',
  'Clases y Objetos',
  'Funciones',
  'Arquitectura MVC',
];

const LEVELS: (LevelName | 'Todos')[] = ['Todos', 'Básico', 'Intermedio'];

const ITEMS_PER_PAGE = 4;

export const CatalogView: React.FC<CatalogViewProps> = ({
  capsules,
  initialTopic = 'Todos',
  onOpenCapsule,
}) => {
  const [query, setQuery] = useState('');
  const [selectedTopic, setSelectedTopic] = useState<TopicName | 'Todos'>(initialTopic);
  const [selectedLevel, setSelectedLevel] = useState<LevelName | 'Todos'>('Todos');
  const [page, setPage] = useState(1);

  // Sync if user navigated from Dashboard topic card
  React.useEffect(() => {
    setSelectedTopic(initialTopic);
    setPage(1);
  }, [initialTopic]);

  const filtered = useMemo(() => {
    return capsules.filter((cap) => {
      const matchesTopic = selectedTopic === 'Todos' || cap.topic === selectedTopic;
      const matchesLevel = selectedLevel === 'Todos' || cap.level === selectedLevel;
      const q = query.trim().toLowerCase();
      const matchesQuery =
        q === '' ||
        cap.title.toLowerCase().includes(q) ||
        cap.topic.toLowerCase().includes(q) ||
        cap.fileName.toLowerCase().includes(q);
      return matchesTopic && matchesLevel && matchesQuery;
    });
  }, [capsules, query, selectedTopic, selectedLevel]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const handleTopicChange = (topic: TopicName | 'Todos') => {
    setSelectedTopic(topic);
    setPage(1);
  };

  const handleLevelChange = (level: LevelName | 'Todos') => {
    setSelectedLevel(level);
    setPage(1);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-1.5">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
          Catálogo de Cápsulas de Depuración
        </h1>
        <p className="text-sm sm:text-base text-[#475569]">
          Retos breves de 3 a 4 minutos para entrenar tu ojo lógico leyendo código Java / Spring real.
        </p>
      </div>

      {/* Search & Filters Card */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] p-4 sm:p-5 space-y-4">
        {/* Search bar */}
        <div className="relative">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Buscar por título, archivo (ej. PedidoController) o tema..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#3B5BDB]/30 focus:border-[#3B5BDB]"
          />
        </div>

        {/* Filters row */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Topic pills */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#64748B] mr-1">
              <Filter className="w-3.5 h-3.5" />
              Temática:
            </span>
            {TOPICS.map((topic) => {
              const active = selectedTopic === topic;
              return (
                <button
                  key={topic}
                  type="button"
                  onClick={() => handleTopicChange(topic)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-[#3B5BDB] text-white'
                      : 'bg-[#F1F5F9] text-[#475569] hover:bg-[#E2E8F0]'
                  }`}
                >
                  {topic}
                </button>
              );
            })}
          </div>

          {/* Level pills */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-[#64748B] mr-1">Nivel:</span>
            {LEVELS.map((level) => {
              const active = selectedLevel === level;
              return (
                <button
                  key={level}
                  type="button"
                  onClick={() => handleLevelChange(level)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-[#7048E8] text-white'
                      : 'bg-[#F1F5F9] text-[#475569] hover:bg-[#E2E8F0]'
                  }`}
                >
                  {level}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Results count */}
      <div className="flex items-center justify-between text-xs sm:text-sm text-[#64748B]">
        <span>
          Mostrando <strong className="text-[#0F172A]">{paginated.length}</strong> de{' '}
          <strong className="text-[#0F172A]">{filtered.length}</strong> cápsulas
        </span>
        <span>
          Página {currentPage} de {totalPages}
        </span>
      </div>

      {/* Cards Grid */}
      {paginated.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-10 text-center space-y-2">
          <p className="text-base font-semibold text-[#0F172A]">
            No encontramos cápsulas con esos filtros
          </p>
          <p className="text-sm text-[#64748B]">
            Prueba limpiando el buscador o seleccionando «Todos» en temática y nivel.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {paginated.map((capsule) => {
            const isDone = capsule.status === 'Dominada';
            return (
              <article
                key={capsule.id}
                className="bg-white rounded-2xl border border-[#E2E8F0] p-5 flex flex-col justify-between gap-4 hover:border-[#3B5BDB]/50 hover:shadow-sm transition-all"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="px-2.5 py-0.5 rounded-md bg-[#EDF2FF] text-[#3B5BDB] text-xs font-semibold">
                        {capsule.language}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-md bg-[#F1F5F9] text-[#334155] text-xs font-medium">
                        {capsule.topic}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-md bg-[#F3F0FF] text-[#7048E8] text-xs font-medium">
                        {capsule.level}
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

                  <div>
                    <h2 className="text-base sm:text-lg font-bold text-[#0F172A] leading-snug">
                      {capsule.title}
                    </h2>
                    <p className="text-xs font-mono text-[#64748B] mt-1">{capsule.fileName}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-[#F1F5F9]">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B]">
                    <Clock className="w-3.5 h-3.5" />
                    {capsule.duration}
                  </span>

                  <button
                    type="button"
                    onClick={() => onOpenCapsule(capsule.id)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#3B5BDB] hover:bg-[#364FC7] text-white text-xs sm:text-sm font-semibold transition-colors"
                  >
                    <span>{isDone ? 'Repasar cápsula' : 'Iniciar reto'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-2">
          <button
            type="button"
            disabled={currentPage === 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-[#E2E8F0] bg-white text-xs sm:text-sm font-medium text-[#334155] hover:bg-[#F8FAFC] disabled:opacity-45 disabled:pointer-events-none"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Anterior</span>
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
            <button
              key={pageNum}
              type="button"
              onClick={() => setPage(pageNum)}
              className={`w-9 h-9 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
                pageNum === currentPage
                  ? 'bg-[#3B5BDB] text-white'
                  : 'bg-white border border-[#E2E8F0] text-[#475569] hover:bg-[#F8FAFC]'
              }`}
            >
              {pageNum}
            </button>
          ))}

          <button
            type="button"
            disabled={currentPage === totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-[#E2E8F0] bg-white text-xs sm:text-sm font-medium text-[#334155] hover:bg-[#F8FAFC] disabled:opacity-45 disabled:pointer-events-none"
          >
            <span>Siguiente</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};
