import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowRight,
  BookOpen,
  ChefHat,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  Layers,
  Loader2,
  Search,
  Sparkles,
  UserCheck,
  Utensils,
  Warehouse,
  X,
} from 'lucide-react';
import { CodeBlock } from '../components/CodeBlock';
import { MichiBubble } from '../components/MichiCode';
import { ViewId } from '../data/mockData';
import {
  ApiError,
  FundamentoDTO,
  fundamentoService,
  PageResponse,
} from '../services/fundamentoService';

const EXCLUSIONES_KEY = 'codebridge_exclusiones_fundamentos';

interface FoundationsViewProps {
  onNavigate: (view: ViewId) => void;
  onOpenMvcPractice: () => void;
  userEmail?: string;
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

const CATEGORIAS = [
  'Todas',
  'Lógica Básica',
  'Control de Flujo',
  'Arquitectura',
  'Estructuras de Datos',
  'Base de Datos',
];

const ANALOGIAS_POR_TEMA: { match: string; titulo: string; texto: string }[] = [
  {
    match: 'ciclo',
    titulo: 'Como lavar los platos en fila',
    texto:
      'Un ciclo (for o while) es como lavar una pila de platos: repites exactamente los mismos pasos (enjabonar, enjuagar, escurrir) hasta que no quede ninguno. La condición de parada es clave para no quedarte lavando para siempre.',
  },
  {
    match: 'condicional',
    titulo: 'Como decidir si llevar paraguas',
    texto:
      'Un if / else es como mirar por la ventana antes de salir: si está nublado o llueve, llevas paraguas; si no, sales tranquilo. El programa solo toma un camino a la vez según si la condición se cumple.',
  },
  {
    match: 'variable',
    titulo: 'Como cajas con etiqueta en una mudanza',
    texto:
      'Una variable es una caja rotulada donde guardas un dato específico. El tipo de dato (String, int, boolean) es la regla de qué cabe adentro: en una caja de "tazas" no deberías meter zapatos.',
  },
  {
    match: 'mvc',
    titulo: 'Como un restaurante bien organizado',
    texto:
      'El Controller es el mesero que recibe tu pedido y te trae el plato; el Service es el chef que cocina siguiendo la receta; y el Repository es la bodega donde se guardan o buscan los ingredientes.',
  },
  {
    match: 'arquitectura',
    titulo: 'Como los planos de un edificio',
    texto:
      'Separar responsabilidades en capas evita que todo sea un caos. Así como en un edificio la electricidad, el agua y la estructura tienen sus propios planos, en código cada capa hace solo su trabajo.',
  },
  {
    match: 'base de datos',
    titulo: 'Como un archivador de fichas ordenadas',
    texto:
      'Una base de datos relacional es un mueble de carpetas con tablas bien etiquetadas. Cada fila es una ficha (por ejemplo, un estudiante) y el ID es su número único para no confundirla nunca con otra.',
  },
  {
    match: 'estructura',
    titulo: 'Como organizar la mochila o una fila de supermercado',
    texto:
      'Las estructuras de datos deciden cómo guardas y sacas tus cosas: una lista es como tus pendientes del día, una cola es la fila del súper (primero en llegar, primero en salir) y una pila es como apilar platos.',
  },
  {
    match: 'lógica básica',
    titulo: 'Como seguir una receta de cocina',
    texto:
      'Programar es dar instrucciones claras y en orden, igual que una receta. Si omites un paso o cambias el orden (como hornear antes de mezclar), el resultado cambia.',
  },
  {
    match: 'control de flujo',
    titulo: 'Como los semáforos y desvíos en la calle',
    texto:
      'El control de flujo decide qué camino toma tu programa en cada momento: avanzar, detenerse, tomar un desvío (if/else) o dar una vuelta a la manzana hasta encontrar estacionamiento (ciclos).',
  },
];

function obtenerAnalogiaMichi(titulo: string, categoria: string) {
  const textoBusqueda = `${titulo} ${categoria}`.toLowerCase();
  const encontrada = ANALOGIAS_POR_TEMA.find((item) =>
    textoBusqueda.includes(item.match)
  );
  if (encontrada) return encontrada;

  return {
    titulo: 'Conéctalo con tu día a día',
    texto: `Imagina que le explicas "${titulo}" a un amigo que nunca ha programado: ¿qué objeto o rutina cotidiana funciona parecido? Relacionarlo con algo real hace que la lógica se fije mucho mejor.`,
  };
}

export const FoundationsView: React.FC<FoundationsViewProps> = ({
  onNavigate,
  onOpenMvcPractice,
  userEmail,
}) => {
  const [pageData, setPageData] = useState<PageResponse<FundamentoDTO> | null>(null);
  const [busqueda, setBusqueda] = useState('');
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState('Todas');
  const [paginaActual, setPaginaActual] = useState(0);
  const [cargando, setCargando] = useState(true);
  const [errorApi, setErrorApi] = useState<string | null>(null);
  const [fundamentoActivo, setFundamentoActivo] = useState<FundamentoDTO | null>(null);

  useEffect(() => {
    let cancelado = false;

    const cargarFundamentos = async () => {
      setCargando(true);
      setErrorApi(null);
      try {
        const respuesta = await fundamentoService.listarPublicados({
          categoria: categoriaSeleccionada === 'Todas' ? undefined : categoriaSeleccionada,
          busqueda: busqueda.trim() || undefined,
          page: paginaActual,
          size: 6,
        });
        if (!cancelado) {
          setPageData(respuesta);
        }
      } catch (err) {
        if (!cancelado) {
          const apiErr = err as ApiError;
          setErrorApi(apiErr.detail || 'No se pudieron cargar los fundamentos desde el servidor.');
        }
      } finally {
        if (!cancelado) {
          setCargando(false);
        }
      }
    };

    const timer = setTimeout(cargarFundamentos, 250);
    return () => {
      cancelado = true;
      clearTimeout(timer);
    };
  }, [busqueda, categoriaSeleccionada, paginaActual]);

  const manejarCambioCategoria = (cat: string) => {
    setCategoriaSeleccionada(cat);
    setPaginaActual(0);
  };

  const manejarCambioBusqueda = (valor: string) => {
    setBusqueda(valor);
    setPaginaActual(0);
  };

  // Obtener el correo del estudiante (desde props o localStorage como respaldo)
    const correoEstudiante = (
    userEmail ||
    (() => {
      try {
        const raw =
          localStorage.getItem('codebridge_session') ||
          localStorage.getItem('codebridge_user');
        if (!raw) return '';
        const parsed = JSON.parse(raw) as {
          userEmail?: string;
          correo?: string;
          email?: string;
        };
        return parsed.userEmail ?? parsed.correo ?? parsed.email ?? '';
      } catch {
        return '';
      }
    })()
  )
    .trim()
    .toLowerCase();

  // Filtrar los fundamentos según si el estudiante está en la lista de asignados
  const fundamentosVisibles = (() => {
    if (!pageData) return [];
    let exclusiones: Record<string, string[]> = {};
    try {
      const raw = localStorage.getItem(EXCLUSIONES_KEY);
      exclusiones = raw ? (JSON.parse(raw) as Record<string, string[]>) : {};
    } catch {
      exclusiones = {};
    }

    return pageData.content.filter((item) => {
      const excluidos = exclusiones[String(item.id)] ?? [];
      return !excluidos.some(
        (correo) => correo.trim().toLowerCase() === correoEstudiante
      );
    });
  })();

  // Usa la analogía guardada en BD por el docente; si viene vacía, usa el diccionario de respaldo
  const analogiaActiva = fundamentoActivo
    ? fundamentoActivo.analogia?.trim()
      ? {
          titulo: 'Analogía de la vida cotidiana',
          texto: fundamentoActivo.analogia.trim(),
        }
      : obtenerAnalogiaMichi(fundamentoActivo.titulo, fundamentoActivo.categoria)
    : null;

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
            Fundamentos Conceptuales
          </h1>
          <p className="text-sm sm:text-base text-[#475569] max-w-2xl leading-relaxed">
            Explora las cápsulas teóricas publicadas por tu docente antes de pasar a la práctica de
            depuración, o repasa nuestra guía interactiva del patrón{' '}
            <strong className="text-[#0F172A]">Modelo-Vista-Controlador</strong>.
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

      {/* Biblioteca Dinámica conectada a PostgreSQL */}
      <section className="bg-white rounded-2xl border border-[#E2E8F0] p-5 sm:p-6 shadow-xs space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-[#0F172A] flex items-center gap-2">
              <Layers className="w-5 h-5 text-[#3B5BDB]" />
              <span>Cápsulas de estudio disponibles</span>
              {pageData && (
                <span className="ml-1 px-2.5 py-0.5 text-xs font-semibold rounded-full bg-[#EDF2FF] text-[#3B5BDB]">
                  {fundamentosVisibles.length}
                </span>
              )}
            </h2>
            <p className="text-xs sm:text-sm text-[#64748B] mt-0.5">
              Filtra por categoría o busca un concepto clave para estudiar su contenido completo.
            </p>
          </div>

          {/* Buscador */}
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={busqueda}
              onChange={(e) => manejarCambioBusqueda(e.target.value)}
              placeholder="Buscar por título o tema..."
              className="w-full pl-9 pr-4 py-2 text-sm rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#3B5BDB]/30 focus:border-[#3B5BDB] focus:bg-white transition-all"
            />
          </div>
        </div>

        {/* Filtros por categoría */}
        <div className="flex flex-wrap gap-2">
          {CATEGORIAS.map((cat) => {
            const activa = categoriaSeleccionada === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => manejarCambioCategoria(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                  activa
                    ? 'bg-[#3B5BDB] text-white shadow-xs'
                    : 'bg-[#F1F5F9] text-[#475569] hover:bg-[#E2E8F0]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Estados de carga, error o listado paginado */}
        {cargando ? (
          <div className="py-12 flex flex-col items-center justify-center text-[#64748B] gap-2">
            <Loader2 className="w-6 h-6 animate-spin text-[#3B5BDB]" />
            <span className="text-sm">Cargando fundamentos desde el servidor...</span>
          </div>
        ) : errorApi ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 flex items-start gap-3 text-red-800">
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-semibold">Error de conexión con la API</p>
              <p className="text-red-700 mt-0.5">{errorApi}</p>
            </div>
          </div>
        ) : !pageData || fundamentosVisibles.length === 0 ? (
          <div className="py-10 text-center rounded-xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-4">
            <p className="text-sm font-semibold text-[#334155]">
              No se encontraron fundamentos publicados con esos filtros
            </p>
            <p className="text-xs text-[#64748B] mt-1">
              Prueba limpiando el buscador o seleccionando la categoría "Todas".
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {fundamentosVisibles.map((item) => (
                <article
                  key={item.id}
                  className="group rounded-xl border border-[#E2E8F0] hover:border-[#3B5BDB]/50 bg-[#F8FAFC] hover:bg-white p-5 flex flex-col justify-between transition-all shadow-2xs hover:shadow-sm"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2.5 py-0.5 rounded-md bg-[#F3F0FF] text-[#7048E8] text-[11px] font-bold">
                        {item.categoria}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] text-[#64748B]">
                        <Clock className="w-3 h-3" />
                        {new Date(item.fechaCreacion).toLocaleDateString('es-CL')}
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-[#0F172A] group-hover:text-[#3B5BDB] transition-colors line-clamp-2">
                      {item.titulo}
                    </h3>

                    <p className="text-xs sm:text-sm text-[#475569] line-clamp-3 leading-relaxed">
                      {item.descripcion || 'Haz clic en estudiar lección para revisar el contenido detallado.'}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setFundamentoActivo(item)}
                    className="mt-4 w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-white group-hover:bg-[#3B5BDB] text-[#3B5BDB] group-hover:text-white border border-[#CBD5E1] group-hover:border-[#3B5BDB] text-xs font-semibold transition-colors"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Estudiar fundamento</span>
                  </button>
                </article>
              ))}
            </div>

            {/* Controles de paginación */}
            {pageData.totalPages > 1 && (
              <div className="pt-2 flex items-center justify-between border-t border-[#E2E8F0]">
                <span className="text-xs text-[#64748B]">
                  Página <strong>{pageData.number + 1}</strong> de{' '}
                  <strong>{pageData.totalPages}</strong>
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={pageData.first}
                    onClick={() => setPaginaActual((p) => Math.max(0, p - 1))}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#CBD5E1] text-xs font-semibold text-[#334155] disabled:opacity-40 hover:bg-[#F1F5F9]"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    Anterior
                  </button>
                  <button
                    type="button"
                    disabled={pageData.last}
                    onClick={() => setPaginaActual((p) => p + 1)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#CBD5E1] text-xs font-semibold text-[#334155] disabled:opacity-40 hover:bg-[#F1F5F9]"
                  >
                    Siguiente
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </section>

      {/* Modal de detalle del fundamento seleccionado + Analogía personalizada de MichiCode */}
      {fundamentoActivo && analogiaActiva && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setFundamentoActivo(null)}
        >
          <div
            className="bg-white rounded-2xl border border-[#E2E8F0] max-w-2xl w-full max-h-[85vh] flex flex-col shadow-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-start justify-between gap-4 bg-[#F8FAFC]">
              <div>
                <span className="px-2.5 py-0.5 rounded-md bg-[#F3F0FF] text-[#7048E8] text-xs font-bold">
                  {fundamentoActivo.categoria}
                </span>
                <h3 className="text-lg sm:text-xl font-bold text-[#0F172A] mt-1.5">
                  {fundamentoActivo.titulo}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setFundamentoActivo(null)}
                className="p-1.5 rounded-lg text-[#64748B] hover:text-[#0F172A] hover:bg-[#E2E8F0]"
                aria-label="Cerrar detalle"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4">
              {fundamentoActivo.descripcion && (
                <p className="text-sm text-[#475569] bg-[#F1F5F9] p-3.5 rounded-xl border border-[#E2E8F0]">
                  {fundamentoActivo.descripcion}
                </p>
              )}

              {/* Analogía de la vida real personalizada por fundamento */}
              <MichiBubble
                mood="hint"
                title={`Analogía de MichiCode · ${analogiaActiva.titulo}`}
                message={analogiaActiva.texto}
                variant="hint"
              />

              <div
                className="prose prose-sm max-w-none text-[#1E293B] [&_h3]:text-base [&_h3]:font-bold [&_h3]:text-[#0F172A] [&_h3]:mb-2 [&_p]:mb-3 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:mb-3 [&_pre]:bg-[#0F172A] [&_pre]:text-slate-100 [&_pre]:p-3.5 [&_pre]:rounded-xl [&_pre]:overflow-x-auto"
                dangerouslySetInnerHTML={{ __html: fundamentoActivo.contenidoHtml }}
              />
            </div>

            <div className="px-6 py-3.5 border-t border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setFundamentoActivo(null)}
                className="px-4 py-2 rounded-xl border border-[#CBD5E1] text-xs sm:text-sm font-semibold text-[#475569] hover:bg-white"
              >
                Volver al listado
              </button>
              <button
                type="button"
                onClick={() => {
                  setFundamentoActivo(null);
                  onNavigate('catalog');
                }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#3B5BDB] hover:bg-[#364FC7] text-white text-xs sm:text-sm font-semibold"
              >
                <span>Ir a ejercicios prácticos</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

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