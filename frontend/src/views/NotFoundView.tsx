import React from 'react';
import { ArrowLeft, Compass } from 'lucide-react';
import { MichiCode } from '../components/MichiCode';

interface NotFoundViewProps {
  onGoHome: () => void;
}

export const NotFoundView: React.FC<NotFoundViewProps> = ({ onGoHome }) => {
  return (
    <div className="min-h-[65vh] flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-white rounded-2xl border border-[#E2E8F0] p-7 sm:p-8 text-center shadow-xs space-y-5">
        <div className="flex justify-center">
          <MichiCode mood="hint" size={104} />
        </div>

        <div className="space-y-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FEF2F2] text-[#EF4444] text-xs font-bold">
            <Compass className="w-3.5 h-3.5" />
            <span>Error 404 · Ruta no encontrada</span>
          </span>
          <h1 className="text-2xl font-bold text-[#0F172A]">
            Esta página no existe en CodeBridge
          </h1>
          <p className="text-sm text-[#475569] leading-relaxed">
            Parece que seguiste un enlace roto o escribiste una dirección que no corresponde a
            ninguna vista de la plataforma.
          </p>
        </div>

        <button
          type="button"
          onClick={onGoHome}
          className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#3B5BDB] hover:bg-[#364FC7] text-white text-sm font-semibold transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Volver al inicio</span>
        </button>
      </div>
    </div>
  );
};