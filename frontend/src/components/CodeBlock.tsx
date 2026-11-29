import React from 'react';
import { FileCode2, MousePointerClick } from 'lucide-react';

interface CodeBlockProps {
  fileName: string;
  lines: string[];
  interactive?: boolean;
  selectedLine?: number | null;
  onSelectLine?: (lineNumber: number) => void;
  diagnosisState?: 'idle' | 'correct' | 'incorrect';
}

const KEYWORDS = new Set([
  'public',
  'private',
  'class',
  'return',
  'if',
  'else',
  'for',
  'new',
  'import',
  'boolean',
  'int',
  'double',
  'void',
  'null',
  'true',
  'false',
  'this',
  'final',
]);

const TYPES = new Set([
  'String',
  'Long',
  'Integer',
  'List',
  'ResponseEntity',
  'Pedido',
  'Alumno',
  'Usuario',
  'UsuarioRepository',
  'UsuarioService',
  'PedidoController',
  'CursoController',
  'CalculadoraPrecio',
  'ValidadorAcceso',
  'ListaNotas',
  'CorreoValidator',
]);

function highlightJavaLine(line: string): React.ReactNode[] {
  const trimmed = line.trim();
  if (trimmed.startsWith('//')) {
    return [
      <span key="comment" className="text-[#94A3B8] italic">
        {line}
      </span>,
    ];
  }

  // Tokenize strings, annotations, words, and punctuation
  const tokenRegex = /(".*?"|@\w+|\b\w+\b|\s+|[^\s\w"@]+)/g;
  const parts = line.match(tokenRegex) ?? [line];

  return parts.map((part, idx) => {
    if (part.startsWith('"') && part.endsWith('"')) {
      return (
        <span key={idx} className="text-[#34D399]">
          {part}
        </span>
      );
    }
    if (part.startsWith('@')) {
      return (
        <span key={idx} className="text-[#FBBF24]">
          {part}
        </span>
      );
    }
    if (KEYWORDS.has(part)) {
      return (
        <span key={idx} className="text-[#C084FC] font-medium">
          {part}
        </span>
      );
    }
    if (TYPES.has(part)) {
      return (
        <span key={idx} className="text-[#38BDF8]">
          {part}
        </span>
      );
    }
    if (/^\d+(\.\d+)?$/.test(part)) {
      return (
        <span key={idx} className="text-[#FB923C]">
          {part}
        </span>
      );
    }
    return (
      <span key={idx} className="text-[#E2E8F0]">
        {part}
      </span>
    );
  });
}

export const CodeBlock: React.FC<CodeBlockProps> = ({
  fileName,
  lines,
  interactive = false,
  selectedLine = null,
  onSelectLine,
  diagnosisState = 'idle',
}) => {
  return (
    <div className="rounded-2xl overflow-hidden border border-[#334155] bg-[#1E293B] shadow-sm">
      {/* Header bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-[#0F172A]/70 border-b border-[#334155]">
        <div className="flex items-center gap-2 min-w-0">
          <FileCode2 className="w-4 h-4 text-[#94A3B8] shrink-0" />
          <span className="font-mono text-xs text-[#CBD5E1] truncate">{fileName}</span>
        </div>
        {interactive && (
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#94A3B8]">
            <MousePointerClick className="w-3.5 h-3.5 text-[#818CF8]" />
            <span>
              {selectedLine
                ? `Línea ${selectedLine} seleccionada`
                : 'Haz clic en la línea con el error'}
            </span>
          </div>
        )}
      </div>

      {/* Code lines */}
      <div className="py-3 overflow-x-auto font-mono text-[12.5px] sm:text-[13px] leading-6">
        {lines.map((line, index) => {
          const lineNumber = index + 1;
          const isSelected = interactive && selectedLine === lineNumber;

          let rowBg = interactive ? 'hover:bg-white/5 cursor-pointer' : '';
          let borderAccent = 'border-l-4 border-l-transparent';
          let lineNumColor = 'text-[#64748B]';

          if (isSelected) {
            if (diagnosisState === 'correct') {
              rowBg = 'bg-[#10B981]/20 cursor-pointer';
              borderAccent = 'border-l-4 border-l-[#10B981]';
              lineNumColor = 'text-[#34D399] font-semibold';
            } else if (diagnosisState === 'incorrect') {
              rowBg = 'bg-[#EF4444]/20 cursor-pointer';
              borderAccent = 'border-l-4 border-l-[#EF4444]';
              lineNumColor = 'text-[#FCA5A5] font-semibold';
            } else {
              rowBg = 'bg-[#3B5BDB]/30 cursor-pointer';
              borderAccent = 'border-l-4 border-l-[#60A5FA]';
              lineNumColor = 'text-[#93C5FD] font-semibold';
            }
          }

          return (
            <div
              key={lineNumber}
              onClick={interactive && onSelectLine ? () => onSelectLine(lineNumber) : undefined}
              role={interactive ? 'button' : undefined}
              tabIndex={interactive ? 0 : undefined}
              onKeyDown={
                interactive && onSelectLine
                  ? (e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectLine(lineNumber);
                      }
                    }
                  : undefined
              }
              aria-pressed={interactive ? isSelected : undefined}
              aria-label={interactive ? `Línea ${lineNumber}: ${line}` : undefined}
              className={`flex items-center px-3 sm:px-4 py-0.5 transition-colors select-none sm:select-text ${rowBg} ${borderAccent}`}
            >
              <span
                className={`w-7 sm:w-8 shrink-0 text-right pr-3 sm:pr-4 select-none tabular-nums ${lineNumColor}`}
              >
                {lineNumber}
              </span>
              <pre className="whitespace-pre font-mono flex-1 min-w-0">
                <code>{line.length > 0 ? highlightJavaLine(line) : ' '}</code>
              </pre>
              {isSelected && (
                <span
                  className={`ml-3 shrink-0 px-2 py-0.5 rounded-full text-[10px] font-sans font-semibold tracking-wide ${
                    diagnosisState === 'correct'
                      ? 'bg-[#10B981] text-white'
                      : diagnosisState === 'incorrect'
                        ? 'bg-[#EF4444] text-white'
                        : 'bg-[#3B5BDB] text-white'
                  }`}
                >
                  Línea {lineNumber}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
