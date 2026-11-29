import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Eye,
  Filter,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { Capsule, PublishStatus, TopicName } from '../data/mockData';

interface TeacherCatalogViewProps {
  capsules: Capsule[];
  onCreateNew: () => void;
  onViewCapsule: (capsuleId: string) => void;
  onEditCapsule: (capsuleId: string) => void;
  onDeleteCapsule: (capsuleId: string) => void;
}

const TOPICS: (TopicName | 'Todos')[] = [
  'Todos',
  'Clases y Objetos',
  'Funciones',
  'Arquitectura MVC',
];

const STATUSES: (PublishStatus | 'Todos')[] = ['Todos', 'Publicada', 'Borrador'];
const ITEMS_PER_PAGE = 5;

export const TeacherCatalogView: React.FC<TeacherCatalogViewProps> = ({
  capsules,
  onCreateNew,
  onViewCapsule,
  onEditCapsule,
  onDeleteCapsule,
}) => {
  const [query, setQuery] = useState('');
  const [selectedTopic, setSelectedTopic] = useState<TopicName | 'Todos'>('Todos');
  const [selectedStatus, setSelectedStatus] = useState<PublishStatus | 'Todos'>('Todos');
  const [page, setPage] = useState(1);
  const [capsuleToDelete, setCapsuleToDelete] = useState<Capsule | null>(null);

  const filtered = useMemo(() => {
    return capsules.filter((cap) => {
      const matchesTopic = selectedTopic === 'Todos' || cap.topic === selectedTopic;
      const matchesStatus = selectedStatus === 'Todos' || cap.publishStatus === selectedStatus;
      const q = query.trim().toLowerCase();
      const matchesQuery =
        q === '' ||
        cap.title.toLowerCase().includes(q) ||
        cap.fileName.toLowerCase().includes(q) ||
        cap.topic.toLowerCase().includes(q);
      return matchesTopic && matchesStatus && matchesQuery;
    });
  }, [capsules, query, selectedTopic, selectedStatus]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const confirmDelete = () => {
    if (!capsuleToDelete) return;
    onDeleteCapsule(capsuleToDelete.id);
    setCapsuleToDelete(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
            Gestor de Cápsulas
          </h1>
          <p className="text-sm text-[#475569]">
            Administra, edita o publica los retos de depuración disponibles para tus estudiantes.
          </p>
        </div>

        <button
          type="button"
          onClick={onCreateNew}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#3B5BDB] hover:bg-[#364FC7] text-white text-sm font-semibold transition-colors shadow-xs shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Nueva cápsula</span>
        </button>
      </div>

      {/* Search & Filters */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] p-4 sm:p-5 space-y-4">
        <div className="relative">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Buscar cápsula por título o archivo..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#3B5BDB]/30 focus:border-[#3B5BDB]"
          />
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#64748B] mr-1">
              <Filter className="w-3.5 h-3.5" />
              Tema:
            </span>
            {TOPICS.map((topic) => (
              <button
                key={topic}
                type="button"
                onClick={() => {
                  setSelectedTopic(topic);
                  setPage(1);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  selectedTopic === topic
                    ? 'bg-[#3B5BDB] text-white'
                    : 'bg-[#F1F5F9] text-[#475569] hover:bg-[#E2E8F0]'
                }`}
              >
                {topic}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-[#64748B] mr-1">Estado:</span>
            {STATUSES.map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => {
                  setSelectedStatus(st);
                  setPage(1);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  selectedStatus === st
                    ? 'bg-[#7048E8] text-white'
                    : 'bg-[#F1F5F9] text-[#475569] hover:bg-[#E2E8F0]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Desktop Responsive Table (1280px) */}
      <div className="hidden md:block bg-white rounded-2xl border border-[#E2E8F0] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                <th className="py-3.5 px-5">Título del ejercicio</th>
                <th className="py-3.5 px-4">Tema</th>
                <th className="py-3.5 px-4">Nivel</th>
                <th className="py-3.5 px-4">Estado</th>
                <th className="py-3.5 px-5 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9] text-sm">
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-sm text-[#64748B]">
                    No hay cápsulas que coincidan con los filtros actuales.
                  </td>
                </tr>
              ) : (
                paginated.map((cap) => {
                  const isPublished = cap.publishStatus === 'Publicada';
                  return (
                    <tr key={cap.id} className="hover:bg-[#F8FAFC]/80 transition-colors">
                      <td className="py-4 px-5 max-w-md">
                        <p className="font-semibold text-[#0F172A] leading-snug">{cap.title}</p>
                        <p className="text-xs font-mono text-[#64748B] mt-0.5">{cap.fileName}</p>
                      </td>
                      <td className="py-4 px-4 text-xs font-medium text-[#334155]">
                        {cap.topic}
                      </td>
                      <td className="py-4 px-4">
                        <span className="px-2.5 py-0.5 rounded-md bg-[#F3F0FF] text-[#7048E8] text-xs font-medium">
                          {cap.level}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                            isPublished
                              ? 'bg-[#ECFDF5] text-[#10B981]'
                              : 'bg-[#F1F5F9] text-[#64748B]'
                          }`}
                        >
                          {cap.publishStatus}
                        </span>
                      </td>
                      <td className="py-4 px-5">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => onViewCapsule(cap.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[#3B5BDB] hover:bg-[#EDF2FF] transition-colors"
                            title="Ver detalle"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Ver detalle</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onEditCapsule(cap.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[#334155] hover:bg-[#F1F5F9] transition-colors"
                            title="Editar"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>Editar</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setCapsuleToDelete(cap)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[#EF4444] hover:bg-[#FEF2F2] transition-colors"
                            title="Eliminar"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Eliminar</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Cards View (360px) */}
      <div className="md:hidden space-y-3">
        {paginated.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 text-center text-sm text-[#64748B]">
            No hay cápsulas que coincidan con los filtros actuales.
          </div>
        ) : (
          paginated.map((cap) => {
            const isPublished = cap.publishStatus === 'Publicada';
            return (
              <article
                key={cap.id}
                className="bg-white rounded-2xl border border-[#E2E8F0] p-4 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                      isPublished
                        ? 'bg-[#ECFDF5] text-[#10B981]'
                        : 'bg-[#F1F5F9] text-[#64748B]'
                    }`}
                  >
                    {cap.publishStatus}
                  </span>
                  <span className="text-xs font-medium text-[#7048E8] bg-[#F3F0FF] px-2 py-0.5 rounded-md">
                    {cap.level}
                  </span>
                </div>

                <div>
                  <h2 className="text-sm font-bold text-[#0F172A] leading-snug">{cap.title}</h2>
                  <p className="text-xs text-[#64748B] mt-1">
                    {cap.topic} · <span className="font-mono">{cap.fileName}</span>
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#F1F5F9]">
                  <button
                    type="button"
                    onClick={() => onViewCapsule(cap.id)}
                    className="flex-1 inline-flex items-center justify-center gap-1 py-2 rounded-lg bg-[#EDF2FF] text-[#3B5BDB] text-xs font-semibold"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Ver</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onEditCapsule(cap.id)}
                    className="flex-1 inline-flex items-center justify-center gap-1 py-2 rounded-lg bg-[#F1F5F9] text-[#334155] text-xs font-semibold"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Editar</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setCapsuleToDelete(cap)}
                    className="flex-1 inline-flex items-center justify-center gap-1 py-2 rounded-lg bg-[#FEF2F2] text-[#EF4444] text-xs font-semibold"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Eliminar</span>
                  </button>
                </div>
              </article>
            );
          })
        )}
      </div>

      {/* Bottom Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between gap-2 pt-1">
          <span className="text-xs text-[#64748B]">
            Página {currentPage} de {totalPages}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-[#E2E8F0] bg-white text-xs font-medium text-[#334155] hover:bg-[#F8FAFC] disabled:opacity-45 disabled:pointer-events-none"
            >
              <ChevronLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Anterior</span>
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
              <button
                key={pageNum}
                type="button"
                onClick={() => setPage(pageNum)}
                className={`w-8 h-8 rounded-xl text-xs font-semibold transition-colors ${
                  pageNum === currentPage
                    ? 'bg-[#3B5BDB] text-white'
                    : 'bg-white border border-[#E2E8F0] text-[#475569]'
                }`}
              >
                {pageNum}
              </button>
            ))}
            <button
              type="button"
              disabled={currentPage === totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-[#E2E8F0] bg-white text-xs font-medium text-[#334155] hover:bg-[#F8FAFC] disabled:opacity-45 disabled:pointer-events-none"
            >
              <span className="hidden sm:inline">Siguiente</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {capsuleToDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/45 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-modal-title"
        >
          <div className="w-full max-w-[440px] bg-white rounded-2xl border border-[#E2E8F0] p-6 shadow-xl space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div className="w-11 h-11 rounded-xl bg-[#FEF2F2] text-[#EF4444] flex items-center justify-center shrink-0">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <button
                type="button"
                onClick={() => setCapsuleToDelete(null)}
                className="p-1.5 rounded-lg text-[#64748B] hover:bg-[#F1F5F9]"
                aria-label="Cerrar modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2">
              <h2 id="delete-modal-title" className="text-lg font-bold text-[#0F172A]">
                ¿Estás seguro de eliminar esta cápsula?
              </h2>
              <p className="text-sm text-[#475569] leading-relaxed">
                Esta acción quitará el ejercicio del catálogo del curso y no se puede deshacer:
              </p>
              <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] px-3.5 py-2.5 text-sm font-semibold text-[#0F172A]">
                «{capsuleToDelete.title}»
              </div>
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setCapsuleToDelete(null)}
                className="px-4 py-2.5 rounded-xl border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-sm font-semibold text-[#334155] transition-colors"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="px-4 py-2.5 rounded-xl bg-[#EF4444] hover:bg-[#DC2626] text-white text-sm font-semibold transition-colors shadow-xs"
              >
                Eliminar definitivamente
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
