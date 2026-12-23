import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  NotebookPen,
  Pencil,
  Plus,
  Sparkles,
  Target,
  Trash2,
  X,
} from 'lucide-react';
import { MichiCode } from '../components/MichiCode';
import {
  Capsule,
  TOPIC_PROGRESS,
  TopicName,
  ViewId,
} from '../data/mockData';

interface DashboardViewProps {
  capsules: Capsule[];
  userName?: string;
  userEmail?: string;
  onNavigate: (view: ViewId) => void;
  onOpenCapsule: (capsuleId: string) => void;
  onFilterTopic: (topic: TopicName) => void;
}

interface PersonalNote {
  id: string;
  text: string;
  createdAt: string;
  updatedAt?: string;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  capsules,
  userName,
  userEmail,
  onNavigate,
  onOpenCapsule,
  onFilterTopic,
}) => {
  const primerNombre = userName?.trim()
    ? userName.trim().split(' ')[0]
    : 'Estudiante';

  const isLegacyDemoStudent =
    (userEmail ?? '').toLowerCase().includes('alumno_prueba') ||
    (userEmail ?? '').toLowerCase().includes('sofia');

  const pendingCount = capsules.filter((c) => c.status !== 'Dominada').length;
  const masteredCount = capsules.filter((c) => c.status === 'Dominada').length;
  const recommended = capsules.slice(0, 4);

  // Notas personales aisladas por usuario en localStorage
  const notesStorageKey = `codebridge_notas_${(
    userEmail ||
    userName ||
    'estudiante'
  )
    .trim()
    .toLowerCase()}`;

  const [notes, setNotes] = useState<PersonalNote[]>(() => {
    try {
      const raw = localStorage.getItem(notesStorageKey);
      return raw ? (JSON.parse(raw) as PersonalNote[]) : [];
    } catch {
      return [];
    }
  });
  const [newNoteText, setNewNoteText] = useState('');
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [editingNoteText, setEditingNoteText] = useState('');
  const [noteToDelete, setNoteToDelete] = useState<PersonalNote | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(notesStorageKey);
      setNotes(raw ? (JSON.parse(raw) as PersonalNote[]) : []);
    } catch {
      setNotes([]);
    }
    setEditingNoteId(null);
    setEditingNoteText('');
    setNoteToDelete(null);
  }, [notesStorageKey]);

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newNoteText.trim();
    if (!cleaned) return;
    const note: PersonalNote = {
      id: `${Date.now()}`,
      text: cleaned,
      createdAt: new Date().toLocaleDateString('es-CL', {
        day: '2-digit',
        month: 'short',
      }),
    };
    const updated = [note, ...notes];
    setNotes(updated);
    localStorage.setItem(notesStorageKey, JSON.stringify(updated));
    setNewNoteText('');
  };

  const handleStartEditNote = (note: PersonalNote) => {
    setEditingNoteId(note.id);
    setEditingNoteText(note.text);
  };

  const handleCancelEditNote = () => {
    setEditingNoteId(null);
    setEditingNoteText('');
  };

  const handleSaveEditNote = (id: string) => {
    const cleaned = editingNoteText.trim();
    if (!cleaned) return;
    const updated = notes.map((n) =>
      n.id === id
        ? {
            ...n,
            text: cleaned,
            updatedAt: new Date().toLocaleDateString('es-CL', {
              day: '2-digit',
              month: 'short',
            }),
          }
        : n
    );
    setNotes(updated);
    localStorage.setItem(notesStorageKey, JSON.stringify(updated));
    setEditingNoteId(null);
    setEditingNoteText('');
  };

  const handleConfirmDeleteNote = () => {
    if (!noteToDelete) return;
    const updated = notes.filter((n) => n.id !== noteToDelete.id);
    setNotes(updated);
    localStorage.setItem(notesStorageKey, JSON.stringify(updated));
    if (editingNoteId === noteToDelete.id) {
      handleCancelEditNote();
    }
    setNoteToDelete(null);
  };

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
                <span>
                  Meta del día: {pendingCount}{' '}
                  {pendingCount === 1
                    ? 'cápsula pendiente'
                    : 'cápsulas pendientes'}
                </span>
              </div>

              <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-[#0F172A]">
                ¡Hola, {primerNombre}! Paso a paso se domina la lógica
              </h1>

              {/* MichiCode Speech Bubble */}
              <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl px-4 py-3 text-sm text-[#334155] leading-relaxed">
                <span className="font-semibold text-[#3B5BDB]">
                  MichiCode dice:
                </span>{' '}
                «Hoy tenemos retos cortos de 3 minutos. No necesitas memorizar
                todo: observa qué hace cada línea con calma y detecta el
                detalle.»
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0">
            <button
              type="button"
              onClick={() =>
                onOpenCapsule(capsules[0]?.id ?? 'cap-mvc-null')
              }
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
              {pendingCount} cápsulas pendientes en tu ruta · {masteredCount}{' '}
              {masteredCount === 1 ? 'dominada' : 'dominadas'} en total
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {TOPIC_PROGRESS.map((topic) => {
            const topicCapsules = capsules.filter((c) => c.topic === topic.name);
            const total = isLegacyDemoStudent
              ? topic.total
              : topicCapsules.length;
            const completed = isLegacyDemoStudent
              ? topic.completed
              : topicCapsules.filter((c) => c.status === 'Dominada').length;
            const pct = total > 0 ? Math.round((completed / total) * 100) : 0;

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
                    style={{
                      backgroundColor: topic.bgTint,
                      color: topic.accentColor,
                    }}
                  >
                    {completed}/{total} cápsulas
                  </span>
                  <span className="text-sm font-bold text-[#0F172A] tabular-nums">
                    {pct}%
                  </span>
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
                    style={{
                      width: `${pct}%`,
                      backgroundColor: topic.accentColor,
                    }}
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
            <h2
              id="recommended-heading"
              className="text-lg font-bold text-[#0F172A]"
            >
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

      {/* Mis Notas Personales */}
      <section
        aria-labelledby="personal-notes-heading"
        className="bg-white rounded-2xl border border-[#E2E8F0] p-5 sm:p-6 shadow-xs space-y-4"
      >
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-[#EDF2FF] text-[#3B5BDB] flex items-center justify-center">
            <NotebookPen className="w-4 h-4" />
          </div>
          <div>
            <h2
              id="personal-notes-heading"
              className="text-base sm:text-lg font-bold text-[#0F172A]"
            >
              Mis notas personales
            </h2>
            <p className="text-xs text-[#64748B]">
              Tus apuntes privados de estudio. Solo tú puedes verlos.
            </p>
          </div>
        </div>

        <form
          onSubmit={handleAddNote}
          className="flex flex-col sm:flex-row gap-2.5"
        >
          <input
            type="text"
            value={newNoteText}
            onChange={(e) => setNewNoteText(e.target.value)}
            placeholder="Escribe una idea, duda o recordatorio de Java / Spring Boot..."
            className="flex-1 px-4 py-2.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#3B5BDB]/25 focus:border-[#3B5BDB]"
          />
          <button
            type="submit"
            disabled={!newNoteText.trim()}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#3B5BDB] hover:bg-[#364FC7] disabled:bg-[#94A3B8] text-white text-sm font-semibold transition-colors shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Agregar nota</span>
          </button>
        </form>

        {notes.length === 0 ? (
          <p className="text-xs sm:text-sm text-[#64748B] bg-[#F8FAFC] border border-dashed border-[#CBD5E1] rounded-xl p-4 text-center">
            Aún no tienes notas guardadas. Agrega tu primer apunte arriba.
          </p>
        ) : (
          <ul className="space-y-2">
            {notes.map((note) => {
              const isEditing = editingNoteId === note.id;
              return (
                <li
                  key={note.id}
                  className="flex items-start justify-between gap-3 p-3.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]"
                >
                  {isEditing ? (
                    <div className="flex-1 space-y-2">
                      <textarea
                        rows={2}
                        value={editingNoteText}
                        onChange={(e) => setEditingNoteText(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Escape') handleCancelEditNote();
                        }}
                        autoFocus
                        className="w-full px-3 py-2 rounded-lg border border-[#3B5BDB] bg-white text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#3B5BDB]/25 resize-y"
                      />
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleSaveEditNote(note.id)}
                          disabled={!editingNoteText.trim()}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#3B5BDB] hover:bg-[#364FC7] disabled:bg-[#94A3B8] text-white text-xs font-semibold transition-colors"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Guardar</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleCancelEditNote}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#CBD5E1] bg-white hover:bg-[#F1F5F9] text-[#475569] text-xs font-semibold transition-colors"
                        >
                          <X className="w-3.5 h-3.5" />
                          <span>Cancelar</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="space-y-0.5 flex-1">
                        <p className="text-sm text-[#0F172A] whitespace-pre-wrap">
                          {note.text}
                        </p>
                        <span className="text-[11px] text-[#64748B]">
                          {note.updatedAt
                            ? `Editada el ${note.updatedAt}`
                            : note.createdAt}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleStartEditNote(note)}
                          className="p-1.5 rounded-lg text-[#64748B] hover:text-[#3B5BDB] hover:bg-[#EDF2FF] transition-colors"
                          title="Editar nota"
                          aria-label="Editar nota"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setNoteToDelete(note)}
                          className="p-1.5 rounded-lg text-[#64748B] hover:text-red-600 hover:bg-red-50 transition-colors"
                          title="Eliminar nota"
                          aria-label="Eliminar nota"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Modal de confirmación antes de eliminar nota */}
      {noteToDelete && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setNoteToDelete(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-note-modal-title"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl border border-[#E2E8F0] max-w-sm w-full p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-100 text-red-600 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3
                  id="delete-note-modal-title"
                  className="text-base font-bold text-[#0F172A]"
                >
                  ¿Eliminar esta nota?
                </h3>
                <p className="text-xs sm:text-sm text-[#475569] mt-1">
                  Esta acción no se puede deshacer.
                </p>
                <p className="text-xs text-[#64748B] mt-2 p-2.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] line-clamp-2 italic">
                  “{noteToDelete.text}”
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setNoteToDelete(null)}
                className="px-4 py-2 rounded-xl border border-[#CBD5E1] text-xs sm:text-sm font-semibold text-[#475569] hover:bg-[#F8FAFC]"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteNote}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs sm:text-sm font-semibold transition-colors"
              >
                Sí, eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};