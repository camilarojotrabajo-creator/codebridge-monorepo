import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Lightbulb,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { CodeBlock } from '../components/CodeBlock';
import { MichiBubble } from '../components/MichiCode';
import { Capsule, ViewId } from '../data/mockData';

interface TrainingViewProps {
  capsule: Capsule;
  onNavigate: (view: ViewId) => void;
  onMarkMastered: (capsuleId: string) => void;
}

export const TrainingView: React.FC<TrainingViewProps> = ({
  capsule,
  onNavigate,
  onMarkMastered,
}) => {
  const [selectedLine, setSelectedLine] = useState<number | null>(null);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [diagnosisState, setDiagnosisState] = useState<'idle' | 'correct' | 'incorrect'>('idle');

  useEffect(() => {
    setSelectedLine(null);
    setSelectedOptionId(null);
    setShowHint(false);
    setDiagnosisState('idle');
  }, [capsule.id]);

  const handleSelectLine = (lineNum: number) => {
    setSelectedLine(lineNum);
    setDiagnosisState('idle');
  };

  const handleSelectOption = (optId: string) => {
    setSelectedOptionId(optId);
    setDiagnosisState('idle');
  };

  const handleCheckDiagnosis = () => {
    if (!selectedLine || !selectedOptionId) return;
    const chosenOption = capsule.options.find((o) => o.id === selectedOptionId);
    const isLineCorrect = selectedLine === capsule.bugLine;
    const isOptionCorrect = Boolean(chosenOption?.isCorrect);

    if (isLineCorrect && isOptionCorrect) {
      setDiagnosisState('correct');
      onMarkMastered(capsule.id);
    } else {
      setDiagnosisState('incorrect');
    }
  };

  const handleReset = () => {
    setSelectedLine(null);
    setSelectedOptionId(null);
    setDiagnosisState('idle');
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Top Breadcrumb & Meta */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onNavigate('catalog')}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#475569] hover:text-[#3B5BDB] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Volver al catálogo</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <span className="px-2.5 py-1 rounded-lg bg-[#EDF2FF] text-[#3B5BDB] text-xs font-semibold">
            {capsule.language}
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-[#F1F5F9] text-[#334155] text-xs font-medium">
            {capsule.topic}
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-[#E2E8F0] text-xs text-[#64748B]">
            <Clock className="w-3.5 h-3.5" />
            {capsule.duration}
          </span>
        </div>
      </div>

      {/* Two-Column Interactive Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Problem + Hint + 12-line Code Block */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 space-y-4">
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#3B5BDB]">
                Paso 1 · Encuentra el fallo en el código
              </span>
              <h1 className="text-xl sm:text-2xl font-bold text-[#0F172A] leading-snug">
                {capsule.title}
              </h1>
              <p className="text-sm text-[#475569] leading-relaxed">
                {capsule.problemStatement}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="button"
                onClick={() => setShowHint((prev) => !prev)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#F3F0FF] hover:bg-[#E5DBFF] text-[#7048E8] text-xs sm:text-sm font-semibold border border-[#7048E8]/25 transition-colors"
              >
                <Lightbulb className="w-4 h-4" />
                <span>{showHint ? 'Ocultar pista conceptual' : 'Ver pista conceptual'}</span>
              </button>

              {selectedLine !== null && (
                <span className="text-xs font-medium text-[#3B5BDB] bg-[#EDF2FF] px-3 py-1.5 rounded-lg">
                  Línea seleccionada: <strong>#{selectedLine}</strong>
                </span>
              )}
            </div>

            {showHint && (
              <MichiBubble
                mood="hint"
                title="Pista conceptual de MichiCode"
                message={capsule.hint}
                variant="hint"
              />
            )}
          </div>

          {/* 12-line Interactive Java Code Block */}
          <CodeBlock
            fileName={capsule.fileName}
            lines={capsule.codeLines}
            interactive
            selectedLine={selectedLine}
            onSelectLine={handleSelectLine}
            diagnosisState={diagnosisState}
          />
        </div>

        {/* RIGHT COLUMN: 3 Multiple Choice Options + Check Button + MichiCode Feedback */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 space-y-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#7048E8]">
                Paso 2 · Elige cómo corregirlo
              </span>
              <h2 className="text-base sm:text-lg font-bold text-[#0F172A] mt-1">
                ¿Cuál es la solución correcta?
              </h2>
            </div>

            <div className="space-y-2.5" role="radiogroup" aria-label="Opciones de corrección">
              {capsule.options.map((option, idx) => {
                const letter = String.fromCharCode(65 + idx);
                const isSelected = selectedOptionId === option.id;

                let borderStyle = 'border-[#E2E8F0] hover:border-[#CBD5E1] bg-white';
                let badgeStyle = 'bg-[#F1F5F9] text-[#475569]';

                if (isSelected) {
                  if (diagnosisState === 'correct' && option.isCorrect) {
                    borderStyle = 'border-[#10B981] bg-[#ECFDF5]/60 ring-1 ring-[#10B981]';
                    badgeStyle = 'bg-[#10B981] text-white';
                  } else if (diagnosisState === 'incorrect') {
                    borderStyle = 'border-[#EF4444] bg-[#FEF2F2]/60 ring-1 ring-[#EF4444]';
                    badgeStyle = 'bg-[#EF4444] text-white';
                  } else {
                    borderStyle = 'border-[#3B5BDB] bg-[#EDF2FF]/50 ring-1 ring-[#3B5BDB]';
                    badgeStyle = 'bg-[#3B5BDB] text-white';
                  }
                }

                return (
                  <button
                    key={option.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => handleSelectOption(option.id)}
                    className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-start gap-3 ${borderStyle}`}
                  >
                    <span
                      className={`w-6 h-6 rounded-lg text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 ${badgeStyle}`}
                    >
                      {letter}
                    </span>
                    <span className="text-sm text-[#1E293B] leading-relaxed">
                      {option.label}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="space-y-1.5 pt-1">
              <div className="flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  onClick={handleCheckDiagnosis}
                  disabled={!selectedLine || !selectedOptionId}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#3B5BDB] hover:bg-[#364FC7] disabled:bg-[#94A3B8] text-white text-sm font-semibold transition-colors shadow-xs"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Comprobar diagnóstico</span>
                </button>

                {diagnosisState !== 'idle' && (
                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-xs sm:text-sm font-semibold text-[#475569]"
                    title="Intentar de nuevo"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Reiniciar</span>
                  </button>
                )}
              </div>

              {(!selectedLine || !selectedOptionId) && (
                <p className="text-xs text-[#64748B] text-center">
                  {!selectedLine && !selectedOptionId
                    ? 'Selecciona la línea con error (Paso 1) y la solución (Paso 2) para comprobar.'
                    : !selectedLine
                    ? 'Falta el Paso 1: haz clic en la línea de código con error.'
                    : 'Falta el Paso 2: elige la opción correcta.'}
                </p>
              )}
            </div>
          </div>

          {/* MichiCode Feedback Card */}
          {diagnosisState === 'correct' && (
            <MichiBubble
              mood="celebrating"
              title="¡Diagnóstico acertado! Bien hecho"
              message={capsule.explanation}
              variant="success"
              action={
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#065F46] bg-[#A7F3D0]/50 px-2.5 py-1 rounded-lg">
                    <Sparkles className="w-3.5 h-3.5" />
                    Cápsula dominada
                  </span>
                  <button
                    type="button"
                    onClick={() => onNavigate('catalog')}
                    className="text-xs font-semibold text-[#3B5BDB] hover:underline ml-auto"
                  >
                    Ir al siguiente reto →
                  </button>
                </div>
              }
            />
          )}

          {diagnosisState === 'incorrect' && (
            <MichiBubble
              mood="encouraging"
              title="¡Casi! Revisemos juntos un detalle"
              message={
                selectedLine !== capsule.bugLine
                  ? `La línea ${selectedLine} funciona bien. Vuelve a mirar el código cerca de la línea ${capsule.bugLine} o abre la pista conceptual.`
                  : '¡Acertaste la línea exacta del fallo! Ahora prueba otra de las 3 opciones de corrección.'
              }
              variant="error"
            />
          )}
        </div>
      </div>
    </div>
  );
};