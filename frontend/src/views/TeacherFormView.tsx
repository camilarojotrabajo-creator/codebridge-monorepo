import React, { useState } from 'react';
import { ArrowLeft, Check, Code2, Save } from 'lucide-react';
import { MichiCode } from '../components/MichiCode';
import {
  Capsule,
  LevelName,
  PublishStatus,
  TopicName,
} from '../data/mockData';

interface TeacherFormViewProps {
  initialCapsule?: Capsule | null;
  onSave: (capsule: Capsule) => void;
  onCancel: () => void;
}

const DEFAULT_CODE = `@RestController
@RequestMapping("/api/cursos")
public class CursoController {
    @GetMapping("/{id}")
    public ResponseEntity<String> verCurso(@PathVariable Long id) {
        Curso curso = cursoService.buscar(id);
        return ResponseEntity.ok(curso.getTitulo());
    }
    // Verifica si curso es null antes de leer su título
    public boolean disponible() {
        return true;
    }
}`;

export const TeacherFormView: React.FC<TeacherFormViewProps> = ({
  initialCapsule,
  onSave,
  onCancel,
}) => {
  const isEditing = Boolean(initialCapsule);

  const [title, setTitle] = useState(
    initialCapsule?.title ?? ''
  );
  const [topic, setTopic] = useState<TopicName>(
    initialCapsule?.topic ?? 'Arquitectura MVC'
  );
  const [level, setLevel] = useState<LevelName>(
    initialCapsule?.level ?? 'Básico'
  );
  const [publishStatus, setPublishStatus] = useState<PublishStatus>(
    initialCapsule?.publishStatus ?? 'Borrador'
  );
  const [fileName, setFileName] = useState(
    initialCapsule?.fileName ?? 'CursoController.java'
  );
  const [codeText, setCodeText] = useState(
    initialCapsule ? initialCapsule.codeLines.join('\n') : DEFAULT_CODE
  );
  const [bugLine, setBugLine] = useState<number>(
    initialCapsule?.bugLine ?? 7
  );

  const [opt1, setOpt1] = useState(
    initialCapsule?.options[0]?.label ?? ''
  );
  const [opt2, setOpt2] = useState(
    initialCapsule?.options[1]?.label ?? ''
  );
  const [opt3, setOpt3] = useState(
    initialCapsule?.options[2]?.label ?? ''
  );
  const [correctIndex, setCorrectIndex] = useState<number>(() => {
    if (!initialCapsule) return 1;
    const idx = initialCapsule.options.findIndex((o) => o.isCorrect);
    return idx >= 0 ? idx : 0;
  });

  const [explanation, setExplanation] = useState(
    initialCapsule?.explanation ?? ''
  );

  const lines = codeText.split('\n');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim() || 'Nueva cápsula de depuración Java';
    const cleanLines = lines.slice(0, 12);
    const clampedBugLine = Math.min(Math.max(1, bugLine), Math.max(1, cleanLines.length));

    const saved: Capsule = {
      id: initialCapsule?.id ?? `cap-${Date.now()}`,
      title: cleanTitle,
      topic,
      level,
      language: 'Java / Spring',
      duration: level === 'Básico' ? '3 min' : '4 min',
      status: initialCapsule?.status ?? 'Pendiente',
      publishStatus,
      errorRate: initialCapsule?.errorRate ?? 0,
      fileName: fileName.trim() || 'Ejercicio.java',
      problemStatement:
        initialCapsule?.problemStatement ??
        'Analiza el fragmento de código y haz clic en la línea exacta donde ocurre el error lógico o de ejecución.',
      hint:
        initialCapsule?.hint ??
        'Observa con calma qué ocurre en la línea señalada antes de devolver el resultado.',
      codeLines: cleanLines,
      bugLine: clampedBugLine,
      options: [
        {
          id: 'opt-a',
          label: opt1.trim() || 'Primera alternativa de corrección.',
          isCorrect: correctIndex === 0,
        },
        {
          id: 'opt-b',
          label: opt2.trim() || 'Segunda alternativa de corrección.',
          isCorrect: correctIndex === 1,
        },
        {
          id: 'opt-c',
          label: opt3.trim() || 'Tercera alternativa de corrección.',
          isCorrect: correctIndex === 2,
        },
      ],
      explanation:
        explanation.trim() ||
        '¡Excelente trabajo! Revisar cada línea con calma te ayuda a prevenir errores antes de ejecutar el código.',
    };

    onSave(saved);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#475569] hover:text-[#3B5BDB] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Volver al gestor</span>
          </button>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
            {isEditing ? 'Editar Cápsula de Depuración' : 'Crear Nueva Cápsula'}
          </h1>
        </div>

        {/* Publish Status Toggle Switch */}
        <div className="flex items-center gap-3 bg-white border border-[#E2E8F0] rounded-xl px-4 py-2.5 self-start sm:self-auto">
          <span className="text-xs font-semibold text-[#64748B]">Estado:</span>
          <button
            type="button"
            role="switch"
            aria-checked={publishStatus === 'Publicada'}
            onClick={() =>
              setPublishStatus((prev) => (prev === 'Publicada' ? 'Borrador' : 'Publicada'))
            }
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
              publishStatus === 'Publicada' ? 'bg-[#10B981]' : 'bg-[#CBD5E1]'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                publishStatus === 'Publicada' ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
          <span
            className={`text-xs font-bold ${
              publishStatus === 'Publicada' ? 'text-[#10B981]' : 'text-[#64748B]'
            }`}
          >
            {publishStatus}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Metadata + Code Editor */}
        <div className="lg:col-span-7 space-y-5">
          {/* Basic Info Card */}
          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="cap-title" className="block text-xs font-semibold text-[#334155]">
                Título del ejercicio
              </label>
              <input
                id="cap-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ej. NullPointerException al consultar pedido en el Controlador"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#3B5BDB]/25 focus:border-[#3B5BDB]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="cap-topic" className="block text-xs font-semibold text-[#334155]">
                  Tema conceptual
                </label>
                <select
                  id="cap-topic"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value as TopicName)}
                  className="w-full px-3 py-2.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#3B5BDB]/25"
                >
                  <option value="Clases y Objetos">Clases y Objetos</option>
                  <option value="Funciones">Funciones</option>
                  <option value="Arquitectura MVC">Arquitectura MVC</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="cap-level" className="block text-xs font-semibold text-[#334155]">
                  Nivel de dificultad
                </label>
                <select
                  id="cap-level"
                  value={level}
                  onChange={(e) => setLevel(e.target.value as LevelName)}
                  className="w-full px-3 py-2.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#3B5BDB]/25"
                >
                  <option value="Básico">Básico</option>
                  <option value="Intermedio">Intermedio</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="cap-bugline" className="block text-xs font-semibold text-[#334155]">
                  Línea exacta del error
                </label>
                <input
                  id="cap-bugline"
                  type="number"
                  min={1}
                  max={Math.max(12, lines.length)}
                  value={bugLine}
                  onChange={(e) => setBugLine(Number(e.target.value))}
                  className="w-full px-3 py-2.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-sm font-semibold text-[#3B5BDB] focus:outline-none focus:ring-2 focus:ring-[#3B5BDB]/25"
                />
              </div>
            </div>
          </div>

          {/* Dark Code Editor */}
          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="cap-code"
                className="inline-flex items-center gap-2 text-xs font-semibold text-[#334155]"
              >
                <Code2 className="w-4 h-4 text-[#3B5BDB]" />
                <span>Fragmento de código Java (máx. 12 líneas recomendadas)</span>
              </label>
              <input
                type="text"
                value={fileName}
                onChange={(e) => setFileName(e.target.value)}
                aria-label="Nombre del archivo Java"
                className="px-2.5 py-1 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] font-mono text-xs text-[#475569] w-44"
              />
            </div>

            <textarea
              id="cap-code"
              rows={12}
              value={codeText}
              onChange={(e) => setCodeText(e.target.value)}
              spellCheck={false}
              className="w-full rounded-xl bg-[#1E293B] text-[#E2E8F0] font-mono text-[13px] leading-6 p-4 border border-[#334155] focus:outline-none focus:ring-2 focus:ring-[#3B5BDB]/40 resize-y"
            />
            <p className="text-xs text-[#64748B]">
              Líneas actuales: <strong>{lines.length}</strong> · Línea marcada con error:{' '}
              <strong className="text-[#3B5BDB]">#{bugLine}</strong>
            </p>
          </div>
        </div>

        {/* Right Column: 3 Alternatives + MichiCode Pedagogical Explanation */}
        <div className="lg:col-span-5 space-y-5">
          {/* 3 Solution Alternatives */}
          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 space-y-4">
            <div>
              <h2 className="text-base font-bold text-[#0F172A]">
                Alternativas de solución (3 opciones)
              </h2>
              <p className="text-xs text-[#64748B] mt-0.5">
                Marca el círculo de la respuesta correcta.
              </p>
            </div>

            {[
              { idx: 0, value: opt1, setter: setOpt1, letter: 'A' },
              { idx: 1, value: opt2, setter: setOpt2, letter: 'B' },
              { idx: 2, value: opt3, setter: setOpt3, letter: 'C' },
            ].map(({ idx, value, setter, letter }) => {
              const isCorrect = correctIndex === idx;
              return (
                <div
                  key={letter}
                  className={`rounded-xl border p-3 transition-colors space-y-2 ${
                    isCorrect
                      ? 'border-[#10B981] bg-[#ECFDF5]/40'
                      : 'border-[#E2E8F0] bg-[#F8FAFC]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#334155]">Opción {letter}</span>
                    <button
                      type="button"
                      onClick={() => setCorrectIndex(idx)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                        isCorrect
                          ? 'bg-[#10B981] text-white'
                          : 'bg-white border border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A]'
                      }`}
                    >
                      <Check className="w-3 h-3" />
                      <span>{isCorrect ? 'Correcta' : 'Marcar correcta'}</span>
                    </button>
                  </div>
                  <input
                    type="text"
                    value={value}
                    onChange={(e) => setter(e.target.value)}
                    placeholder={`Escribe la alternativa ${letter}...`}
                    className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0] bg-white text-xs sm:text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#3B5BDB]/25"
                  />
                </div>
              );
            })}
          </div>

          {/* MichiCode Pedagogical Explanation */}
          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 space-y-3">
            <div className="flex items-center gap-3">
              <MichiCode mood="celebrating" size={56} />
              <div>
                <h2 className="text-sm font-bold text-[#0F172A]">
                  Explicación pedagógica de MichiCode
                </h2>
                <p className="text-xs text-[#64748B]">
                  Se mostrará al estudiante cuando acierte el diagnóstico.
                </p>
              </div>
            </div>

            <textarea
              rows={4}
              value={explanation}
              onChange={(e) => setExplanation(e.target.value)}
              placeholder="Explica en lenguaje cercano por qué fallaba el código y cómo se soluciona..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#7048E8]/25 focus:border-[#7048E8]"
            />
          </div>

          {/* Save & Cancel */}
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 px-4 py-3 rounded-xl border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-sm font-semibold text-[#334155] transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#3B5BDB] hover:bg-[#364FC7] text-white text-sm font-semibold transition-colors shadow-xs"
            >
              <Save className="w-4 h-4" />
              <span>{isEditing ? 'Guardar cambios' : 'Guardar cápsula'}</span>
            </button>
          </div>
        </div>
      </div>
    </form>
  );
};
