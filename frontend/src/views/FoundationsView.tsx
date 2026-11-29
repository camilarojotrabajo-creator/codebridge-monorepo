import React from 'react';
import {
  ArrowDown,
  ArrowRight,
  BookOpen,
  ChefHat,
  Sparkles,
  UserCheck,
  Utensils,
  Warehouse,
} from 'lucide-react';
import { CodeBlock } from '../components/CodeBlock';
import { MichiBubble } from '../components/MichiCode';
import { ViewId } from '../data/mockData';

interface FoundationsViewProps {
  onNavigate: (view: ViewId) => void;
  onOpenMvcPractice: () => void;
}

const MVC_EXAMPLE_LINES = [
  '@RestController',
  '@RequestMapping("/api/platos")',
  'public class MenuController { // El Mesero',
  '    private final CocinaService cocinaService; // Acceso a la Cocina',
  '',
  '    public MenuController(CocinaService cocinaService) {',
  '        this.cocinaService = cocinaService;',
  '    }',
  '',
  '    @GetMapping("/{id}")',
  '    public ResponseEntity<Plato> pedirPlato(@PathVariable Long id) {',
  '        Plato listo = cocinaService.prepararPlato(id);',
  '        return ResponseEntity.ok(listo); // Sirve la Vista al cliente',
  '    }',
  '}',
];

export const FoundationsView: React.FC<FoundationsViewProps> = ({
  onNavigate,
  onOpenMvcPractice,
}) => {
  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Header & Breadcrumb */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F3F0FF] text-[#7048E8] text-xs font-semibold">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Biblioteca de Fundamentos · Lógica Aplicada</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
            Cómo funciona el patrón MVC
          </h1>
          <p className="text-sm sm:text-base text-[#475569] max-w-2xl leading-relaxed">
            Separar un programa en partes ordenadas evita que todo se mezcle en un solo archivo gigante.
            MVC significa <strong className="text-[#0F172A]">Modelo, Vista y Controlador</strong>: tres roles
            claros que trabajan en equipo.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenMvcPractice}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#3B5BDB] hover:bg-[#364FC7] text-white text-sm font-semibold transition-colors shrink-0"
        >
          <span>Practicar cápsula MVC</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* MichiCode reassurance */}
      <MichiBubble
        mood="hint"
        title="Consejo de MichiCode antes de leer código"
        message="No te abrumes con las anotaciones como @RestController. Piensa primero en quién recibe la petición, quién busca los datos y quién entrega la respuesta."
        variant="hint"
      />

      {/* Featured Violet Analogy Card */}
      <section className="rounded-2xl border border-[#7048E8]/25 bg-gradient-to-br from-[#F3F0FF] via-[#F8F5FF] to-white p-5 sm:p-7 shadow-xs">
        <div className="flex items-center gap-2 text-[#7048E8] text-xs font-bold uppercase tracking-wider mb-2">
          <Sparkles className="w-4 h-4" />
          <span>Analogía de la vida real</span>
        </div>
        <h2 className="text-xl sm:text-2xl font-bold text-[#0F172A] mb-2">
          Imagina que tu aplicación es un restaurante
        </h2>
        <p className="text-sm sm:text-base text-[#475569] mb-6 max-w-3xl leading-relaxed">
          Cuando vas a comer, tú no entras a la cocina ni buscas ingredientes en la bodega. Cada persona
          cumple una tarea específica para que el servicio sea rápido y sin errores:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Mesero -> Controlador */}
          <div className="bg-white rounded-xl border border-[#7048E8]/20 p-5 space-y-2.5">
            <div className="w-10 h-10 rounded-xl bg-[#EDF2FF] text-[#3B5BDB] flex items-center justify-center">
              <UserCheck className="w-5 h-5" />
            </div>
            <div className="text-xs font-bold uppercase tracking-wide text-[#3B5BDB]">
              Controlador (Controller)
            </div>
            <h3 className="text-base font-bold text-[#0F172A]">El Mesero</h3>
            <p className="text-sm text-[#475569] leading-relaxed">
              Recibe tu pedido (la petición web), verifica que esté claro y lo lleva a la cocina. Nunca
              cocina los datos por su cuenta.
            </p>
          </div>

          {/* Cocina y Bodega -> Modelo */}
          <div className="bg-white rounded-xl border border-[#7048E8]/20 p-5 space-y-2.5">
            <div className="w-10 h-10 rounded-xl bg-[#F3F0FF] text-[#7048E8] flex items-center justify-center">
              <ChefHat className="w-5 h-5" />
            </div>
            <div className="text-xs font-bold uppercase tracking-wide text-[#7048E8]">
              Modelo (Model + Datos)
            </div>
            <h3 className="text-base font-bold text-[#0F172A]">La Cocina y la Bodega</h3>
            <p className="text-sm text-[#475569] leading-relaxed">
              La <strong>bodega</strong> guarda los ingredientes (base de datos) y la <strong>cocina</strong>{' '}
              aplica la receta (lógica de negocio) para preparar la información.
            </p>
          </div>

          {/* Plato servido -> Vista */}
          <div className="bg-white rounded-xl border border-[#7048E8]/20 p-5 space-y-2.5">
            <div className="w-10 h-10 rounded-xl bg-[#ECFDF5] text-[#10B981] flex items-center justify-center">
              <Utensils className="w-5 h-5" />
            </div>
            <div className="text-xs font-bold uppercase tracking-wide text-[#10B981]">
              Vista (View / Respuesta)
            </div>
            <h3 className="text-base font-bold text-[#0F172A]">El Plato Servido</h3>
            <p className="text-sm text-[#475569] leading-relaxed">
              Es la presentación final que llega a tu mesa: una pantalla bonita o un mensaje JSON listo
              para leerse con claridad.
            </p>
          </div>
        </div>
      </section>

      {/* Simple Visual Schema */}
      <section className="bg-white rounded-2xl border border-[#E2E8F0] p-5 sm:p-7">
        <h2 className="text-lg font-bold text-[#0F172A] mb-1">
          Esquema visual del flujo MVC
        </h2>
        <p className="text-sm text-[#64748B] mb-6">
          Sigue las flechas de izquierda a derecha para ver cómo viaja una petición:
        </p>

        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
          {/* Step 1 */}
          <div className="flex-1 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 text-center">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
              1. Comensal
            </span>
            <p className="text-sm font-bold text-[#0F172A] mt-1">Usuario / Navegador</p>
            <p className="text-xs text-[#64748B] mt-1">Pide ver el menú (`/api/platos/4`)</p>
          </div>

          <div className="flex justify-center text-[#3B5BDB]">
            <ArrowRight className="w-5 h-5 hidden lg:block" />
            <ArrowDown className="w-5 h-5 lg:hidden" />
          </div>

          {/* Step 2 */}
          <div className="flex-1 rounded-xl border-2 border-[#3B5BDB]/30 bg-[#EDF2FF]/60 p-4 text-center">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#3B5BDB]">
              2. Mesero
            </span>
            <p className="text-sm font-bold text-[#0F172A] mt-1">Controlador</p>
            <p className="text-xs text-[#475569] mt-1">Recibe la orden y coordina</p>
          </div>

          <div className="flex justify-center text-[#7048E8]">
            <ArrowRight className="w-5 h-5 hidden lg:block" />
            <ArrowDown className="w-5 h-5 lg:hidden" />
          </div>

          {/* Step 3 */}
          <div className="flex-1 rounded-xl border-2 border-[#7048E8]/30 bg-[#F3F0FF]/70 p-4 text-center">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#7048E8]">
              3. Cocina & Bodega
            </span>
            <p className="text-sm font-bold text-[#0F172A] mt-1 flex items-center justify-center gap-1.5">
              <Warehouse className="w-4 h-4 text-[#7048E8]" />
              Modelo / Servicio
            </p>
            <p className="text-xs text-[#475569] mt-1">Consulta datos y aplica reglas</p>
          </div>

          <div className="flex justify-center text-[#10B981]">
            <ArrowRight className="w-5 h-5 hidden lg:block" />
            <ArrowDown className="w-5 h-5 lg:hidden" />
          </div>

          {/* Step 4 */}
          <div className="flex-1 rounded-xl border-2 border-[#10B981]/30 bg-[#ECFDF5]/70 p-4 text-center">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#10B981]">
              4. Plato servido
            </span>
            <p className="text-sm font-bold text-[#0F172A] mt-1">Vista / Respuesta</p>
            <p className="text-xs text-[#475569] mt-1">Entrega el resultado limpio</p>
          </div>
        </div>
      </section>

      {/* Clean Example Code Block */}
      <section className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-[#0F172A]">
              Ejemplo limpio en Java / Spring Boot
            </h2>
            <p className="text-sm text-[#64748B]">
              Observa cómo el Controlador solo delega en `cocinaService` y devuelve la respuesta.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('catalog')}
            className="text-sm font-semibold text-[#3B5BDB] hover:text-[#364FC7] self-start sm:self-auto"
          >
            Explorar cápsulas de depuración →
          </button>
        </div>

        <CodeBlock fileName="MenuController.java" lines={MVC_EXAMPLE_LINES} />
      </section>
    </div>
  );
};
