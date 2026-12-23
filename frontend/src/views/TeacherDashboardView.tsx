import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Eye,
  EyeOff,
  Layers,
  Loader2,
  Plus,
  Search,
  Sparkles,
  Trash2,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import { MichiCode } from '../components/MichiCode';
import { Capsule, ViewId } from '../data/mockData';
import {
  ApiError,
  FundamentoDTO,
  FundamentoRequest,
  fundamentoService,
  PageResponse,
} from '../services/fundamentoService';

interface TeacherDashboardViewProps {
  capsules: Capsule[];
  userEmail?: string;
  onNavigate: (view: ViewId) => void;
  onCreateNew: () => void;
  onEditCapsule: (capsuleId: string) => void;
}

interface EstudianteDTO {
  id: number;
  nombreCompleto: string;
  correo: string;
}

const CATEGORIAS_FUNDAMENTO = [
  'Lógica Básica',
  'Control de Flujo',
  'Arquitectura',
  'Estructuras de Datos',
  'Base de Datos',
];

const EXCLUSIONES_KEY = 'codebridge_exclusiones_fundamentos';

export const TeacherDashboardView: React.FC<TeacherDashboardViewProps> = ({
  capsules,
  userEmail,
  onNavigate,
  onCreateNew,
  onEditCapsule,
}) => {
  const activeCapsules = capsules.filter((c) => c.publishStatus === 'Publicada');
  const draftCount = capsules.length - activeCapsules.length;

  const topErrorCapsule = [...capsules].sort(
    (a, b) => (b.errorRate ?? 0) - (a.errorRate ?? 0)
  )[0];

  // Estado CRUD de Fundamentos (conectado a PostgreSQL)
  const [fundamentosPage, setFundamentosPage] = useState<PageResponse<FundamentoDTO> | null>(null);
  const [busqueda, setBusqueda] = useState('');
  const [categoriaFiltro, setCategoriaFiltro] = useState('Todas');
  const [pagina, setPagina] = useState(0);
  const [cargando, setCargando] = useState(true);

  // Notificaciones flash / toast tras cada acción
  const [notificacion, setNotificacion] = useState<{
    tipo: 'exito' | 'error';
    mensaje: string;
  } | null>(null);

  // Estado del formulario modal (Crear / Editar fundamento)
  const [modalFormAbierto, setModalFormAbierto] = useState(false);
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [formTitulo, setFormTitulo] = useState('');
  const [formDescripcion, setFormDescripcion] = useState('');
  const [formAnalogia, setFormAnalogia] = useState('');
  const [formContenidoHtml, setFormContenidoHtml] = useState('');
  const [formCategoria, setFormCategoria] = useState('Lógica Básica');
  const [formPublicado, setFormPublicado] = useState(true);
  const [erroresCampo, setErroresCampo] = useState<Record<string, string>>({});
  const [errorGeneralForm, setErrorGeneralForm] = useState<string | null>(null);
  const [guardandoForm, setGuardandoForm] = useState(false);

  // Estado de confirmación antes de eliminar
  const [fundamentoAEliminar, setFundamentoAEliminar] = useState<FundamentoDTO | null>(null);
  const [eliminando, setEliminando] = useState(false);

  // Estado para controlar exclusiones por estudiante (visible para todos por defecto)
  const [fundamentoAAsignar, setFundamentoAAsignar] = useState<FundamentoDTO | null>(null);
  const [estudiantes, setEstudiantes] = useState<EstudianteDTO[]>([]);
  const [cargandoEstudiantes, setCargandoEstudiantes] = useState(false);
  const [exclusiones, setExclusiones] = useState<Record<string, string[]>>(() => {
    try {
      const raw = localStorage.getItem(EXCLUSIONES_KEY);
      return raw ? (JSON.parse(raw) as Record<string, string[]>) : {};
    } catch {
      return {};
    }
  });

  const mostrarNotificacion = (tipo: 'exito' | 'error', mensaje: string) => {
    setNotificacion({ tipo, mensaje });
    setTimeout(() => {
      setNotificacion((actual) => (actual?.mensaje === mensaje ? null : actual));
    }, 4500);
  };

  const cargarFundamentos = useCallback(async () => {
    setCargando(true);
    try {
      const data = await fundamentoService.listarTodos({
        categoria: categoriaFiltro === 'Todas' ? undefined : categoriaFiltro,
        busqueda: busqueda.trim() || undefined,
        page: pagina,
        size: 5,
      });
      setFundamentosPage(data);
    } catch (err) {
      const apiErr = err as ApiError;
      mostrarNotificacion('error', apiErr.detail || 'Error al cargar fundamentos desde la API.');
    } finally {
      setCargando(false);
    }
  }, [busqueda, categoriaFiltro, pagina]);

  useEffect(() => {
    const timer = setTimeout(() => {
      cargarFundamentos();
    }, 250);
    return () => clearTimeout(timer);
  }, [cargarFundamentos]);

  const abrirModalCrear = () => {
    setEditandoId(null);
    setFormTitulo('');
    setFormDescripcion('');
    setFormAnalogia('');
    setFormContenidoHtml('<h3>Concepto clave</h3>\n<p>Escribe aquí la explicación teórica...</p>');
    setFormCategoria('Lógica Básica');
    setFormPublicado(true);
    setErroresCampo({});
    setErrorGeneralForm(null);
    setModalFormAbierto(true);
  };

  const abrirModalEditar = (item: FundamentoDTO) => {
    setEditandoId(item.id);
    setFormTitulo(item.titulo);
    setFormDescripcion(item.descripcion ?? '');
    setFormAnalogia(item.analogia ?? '');
    setFormContenidoHtml(item.contenidoHtml);
    setFormCategoria(item.categoria);
    setFormPublicado(item.publicado);
    setErroresCampo({});
    setErrorGeneralForm(null);
    setModalFormAbierto(true);
  };

  const abrirModalAsignar = async (item: FundamentoDTO) => {
    setFundamentoAAsignar(item);
    setCargandoEstudiantes(true);
    try {
      const token = localStorage.getItem('codebridge_token');
      const res = await fetch('http://localhost:8081/api/usuarios/estudiantes', {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) {
        throw new Error('No se pudo obtener la lista de estudiantes.');
      }
      const data = (await res.json()) as EstudianteDTO[];
      setEstudiantes(data);
    } catch {
      mostrarNotificacion('error', 'No se pudo cargar la lista de estudiantes desde el backend.');
    } finally {
      setCargandoEstudiantes(false);
    }
  };

  const toggleVisibilidadEstudiante = (fundamentoId: number, correo: string) => {
    const key = String(fundamentoId);
    const actualesExcluidos = exclusiones[key] ?? [];
    const estaExcluido = actualesExcluidos.includes(correo);

    const nuevosExcluidos = estaExcluido
      ? actualesExcluidos.filter((c) => c !== correo)
      : [...actualesExcluidos, correo];

    const actualizado = { ...exclusiones, [key]: nuevosExcluidos };
    setExclusiones(actualizado);
    localStorage.setItem(EXCLUSIONES_KEY, JSON.stringify(actualizado));
  };

  const manejarGuardarFundamento = async (e: React.FormEvent) => {
    e.preventDefault();
    setErroresCampo({});
    setErrorGeneralForm(null);

    const erroresLocales: Record<string, string> = {};
    if (!formTitulo.trim()) erroresLocales.titulo = 'El título es obligatorio';
    if (!formContenidoHtml.trim()) erroresLocales.contenidoHtml = 'El contenido HTML es obligatorio';
    if (!formCategoria.trim()) erroresLocales.categoria = 'La categoría es obligatoria';
    if (formAnalogia.trim().length > 600) {
      erroresLocales.analogia = 'La analogía no puede superar los 600 caracteres';
    }

    if (Object.keys(erroresLocales).length > 0) {
      setErroresCampo(erroresLocales);
      return;
    }

    setGuardandoForm(true);
    const payload: FundamentoRequest = {
      titulo: formTitulo.trim(),
      descripcion: formDescripcion.trim(),
      analogia: formAnalogia.trim() || undefined,
      contenidoHtml: formContenidoHtml,
      categoria: formCategoria,
      publicado: formPublicado,
    };

    try {
      if (editandoId !== null) {
        await fundamentoService.actualizar(editandoId, payload);
        mostrarNotificacion('exito', 'Fundamento actualizado correctamente en PostgreSQL.');
      } else {
        await fundamentoService.crear(payload);
        mostrarNotificacion('exito', 'Nuevo fundamento creado y guardado en PostgreSQL.');
      }
      setModalFormAbierto(false);
      await cargarFundamentos();
    } catch (err) {
      const apiErr = err as ApiError;
      if (apiErr.errors) {
        setErroresCampo(apiErr.errors);
      }
      setErrorGeneralForm(apiErr.detail || 'No se pudo guardar el fundamento.');
    } finally {
      setGuardandoForm(false);
    }
  };

  const manejarCambiarEstado = async (item: FundamentoDTO) => {
    try {
      const actualizado = await fundamentoService.cambiarEstado(item.id);
      mostrarNotificacion(
        'exito',
        actualizado.publicado
          ? `"${actualizado.titulo}" ahora es visible para los estudiantes.`
          : `"${actualizado.titulo}" pasó a estado Borrador (oculto para estudiantes).`
      );
      await cargarFundamentos();
    } catch (err) {
      const apiErr = err as ApiError;
      mostrarNotificacion('error', apiErr.detail || 'No se pudo cambiar el estado.');
    }
  };

  const confirmarEliminacion = async () => {
    if (!fundamentoAEliminar) return;
    setEliminando(true);
    try {
      await fundamentoService.eliminar(fundamentoAEliminar.id);
      mostrarNotificacion('exito', `Fundamento "${fundamentoAEliminar.titulo}" eliminado.`);
      setFundamentoAEliminar(null);
      await cargarFundamentos();
    } catch (err) {
      const apiErr = err as ApiError;
      mostrarNotificacion('error', apiErr.detail || 'No se pudo eliminar el fundamento.');
    } finally {
      setEliminando(false);
    }
  };

  const isLegacyTeacher =
    (userEmail ?? '').toLowerCase().includes('docente_claudio') ||
    (userEmail ?? '').toLowerCase().includes('carlos');

  const fundamentosVisibles = fundamentosPage
    ? fundamentosPage.content.filter((item) => {
        if (isLegacyTeacher) return true;
        return (
          (item.creadoPor ?? '').toLowerCase() ===
          (userEmail ?? '').trim().toLowerCase()
        );
      })
    : [];

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Banner de notificación tras cada acción */}
      {notificacion && (
        <div
          role="status"
          className={`rounded-xl border px-4 py-3 flex items-center justify-between gap-3 text-sm font-medium shadow-xs ${
            notificacion.tipo === 'exito'
              ? 'bg-[#ECFDF5] border-[#10B981]/40 text-[#065F46]'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          <div className="flex items-center gap-2.5">
            {notificacion.tipo === 'exito' ? (
              <CheckCircle2 className="w-5 h-5 text-[#10B981] shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
            )}
            <span>{notificacion.mensaje}</span>
          </div>
          <button
            type="button"
            onClick={() => setNotificacion(null)}
            className="p-1 rounded-lg hover:bg-black/5"
            aria-label="Cerrar notificación"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Welcome & Shortcuts Header */}
      <section className="bg-white rounded-2xl border border-[#E2E8F0] p-5 sm:p-7 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 flex-1">
            <div className="shrink-0">
              <MichiCode mood="greeting" size={92} />
            </div>

            <div className="space-y-2 flex-1">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F3F0FF] text-[#7048E8] text-xs font-semibold">
                Panel Docente · Cohorte Java & Spring
              </span>
              <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-[#0F172A]">
                Resumen pedagógico del curso
              </h1>
              <p className="text-sm text-[#475569] leading-relaxed max-w-2xl">
                Administra los fundamentos teóricos en base de datos, monitorea dónde tropiezan tus
                estudiantes y publica cápsulas breves guiadas por MichiCode.
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0">
            <button
              type="button"
              onClick={abrirModalCrear}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#3B5BDB] hover:bg-[#364FC7] text-white text-sm font-semibold transition-colors shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>Nuevo fundamento (BD)</span>
            </button>
            <button
              type="button"
              onClick={onCreateNew}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#F8FAFC] hover:bg-[#F1F5F9] text-[#334155] text-sm font-semibold border border-[#E2E8F0] transition-colors"
            >
              <Layers className="w-4 h-4 text-[#7048E8]" />
              <span>Nueva cápsula práctica</span>
            </button>
          </div>
        </div>
      </section>

      {/* CRUD Completo de Fundamentos Conceptuales (PostgreSQL) */}
      <section className="bg-white rounded-2xl border border-[#E2E8F0] p-5 sm:p-6 shadow-xs space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-[#0F172A] flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-[#3B5BDB]" />
              <span>Gestión de Fundamentos Conceptuales</span>
              <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-[#EDF2FF] text-[#3B5BDB]">
                {fundamentosVisibles.length} visibles
              </span>
            </h2>
            <p className="text-xs sm:text-sm text-[#64748B] mt-0.5">
              Crea, edita, publica/desactiva o elimina lecciones teóricas conectadas a Spring Boot.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <select
              value={categoriaFiltro}
              onChange={(e) => {
                setCategoriaFiltro(e.target.value);
                setPagina(0);
              }}
              aria-label="Filtrar fundamentos por categoría"
              className="px-3 py-2 text-xs sm:text-sm rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#3B5BDB]/30"
            >
              <option value="Todas">Todas las categorías</option>
              {CATEGORIAS_FUNDAMENTO.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={busqueda}
                onChange={(e) => {
                  setBusqueda(e.target.value);
                  setPagina(0);
                }}
                placeholder="Buscar fundamento..."
                className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#3B5BDB]/30 focus:bg-white"
              />
            </div>
          </div>
        </div>

        {cargando ? (
          <div className="py-10 flex flex-col items-center justify-center text-[#64748B] gap-2">
            <Loader2 className="w-6 h-6 animate-spin text-[#3B5BDB]" />
            <span className="text-sm">Sincronizando con PostgreSQL...</span>
          </div>
        ) : fundamentosVisibles.length === 0 ? (
          <div className="py-10 text-center rounded-xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-4">
            <p className="text-sm font-semibold text-[#334155]">
              Aún no tienes fundamentos creados en tu cuenta
            </p>
            <button
              type="button"
              onClick={abrirModalCrear}
              className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#3B5BDB] text-white text-xs font-semibold hover:bg-[#364FC7]"
            >
              <Plus className="w-3.5 h-3.5" />
              Crear primer fundamento
            </button>
          </div>
        ) : (
          <>
            <div className="divide-y divide-[#E2E8F0] border border-[#E2E8F0] rounded-xl overflow-hidden">
              {fundamentosVisibles.map((item) => {
                const ocultosCount = (exclusiones[String(item.id)] ?? []).length;
                return (
                  <div
                    key={item.id}
                    className="p-4 bg-white hover:bg-[#F8FAFC] flex flex-col lg:flex-row lg:items-center justify-between gap-4 transition-colors"
                  >
                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                            item.publicado
                              ? 'bg-[#ECFDF5] text-[#10B981]'
                              : 'bg-amber-50 text-amber-700 border border-amber-200'
                          }`}
                        >
                          {item.publicado ? 'Publicado' : 'Borrador (Oculto)'}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-[#F3F0FF] text-[#7048E8] text-[11px] font-semibold">
                          {item.categoria}
                        </span>
                        <span className="text-[11px] text-[#94A3B8]">ID #{item.id}</span>
                        {item.analogia && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#EDF2FF] text-[#3B5BDB] text-[11px] font-semibold">
                            <Sparkles className="w-3 h-3" />
                            Con analogía
                          </span>
                        )}
                      </div>

                      <h3 className="text-sm sm:text-base font-bold text-[#0F172A] truncate">
                        {item.titulo}
                      </h3>
                      {item.descripcion && (
                        <p className="text-xs text-[#64748B] line-clamp-1">{item.descripcion}</p>
                      )}

                      <p className="text-[11px] text-[#64748B] pt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <span>
                          Creado por:{' '}
                          <strong className="text-[#334155]">{item.creadoPor || 'sistema'}</strong>
                        </span>
                        <span>·</span>
                        <span>
                          Última edición:{' '}
                          <strong className="text-[#334155]">
                            {item.modificadoPor || 'sistema'}
                          </strong>
                          {item.fechaActualizacion
                            ? ` (${new Date(item.fechaActualizacion).toLocaleString('es-CL')})`
                            : ''}
                        </span>
                        {typeof item.version === 'number' && (
                          <>
                            <span>·</span>
                            <span className="font-mono text-[#7048E8]">v{item.version}</span>
                          </>
                        )}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => manejarCambiarEstado(item)}
                        title={item.publicado ? 'Ocultar a estudiantes' : 'Publicar para estudiantes'}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E2E8F0] bg-white hover:bg-[#F1F5F9] text-xs font-semibold text-[#334155]"
                      >
                        {item.publicado ? (
                          <>
                            <EyeOff className="w-3.5 h-3.5 text-amber-600" />
                            <span>Desactivar</span>
                          </>
                        ) : (
                          <>
                            <Eye className="w-3.5 h-3.5 text-[#10B981]" />
                            <span>Publicar</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => abrirModalAsignar(item)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#3B5BDB]/30 bg-[#EDF2FF]/60 hover:bg-[#EDF2FF] text-xs font-semibold text-[#3B5BDB]"
                      >
                        <Users className="w-3.5 h-3.5" />
                        <span>
                          {ocultosCount === 0
                            ? 'Todos los alumnos'
                            : `${ocultosCount} oculto(s)`}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => abrirModalEditar(item)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#CBD5E1] bg-white hover:bg-[#EDF2FF] hover:text-[#3B5BDB] text-xs font-semibold text-[#334155]"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Editar</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setFundamentoAEliminar(item)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-200 bg-red-50/60 hover:bg-red-100 text-xs font-semibold text-red-700"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Eliminar</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {fundamentosPage && fundamentosPage.totalPages > 1 && (
              <div className="flex items-center justify-between pt-1">
                <span className="text-xs text-[#64748B]">
                  Página <strong>{fundamentosPage.number + 1}</strong> de{' '}
                  <strong>{fundamentosPage.totalPages}</strong>
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={fundamentosPage.first}
                    onClick={() => setPagina((p) => Math.max(0, p - 1))}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#CBD5E1] text-xs font-semibold text-[#334155] disabled:opacity-40 hover:bg-[#F1F5F9]"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    Anterior
                  </button>
                  <button
                    type="button"
                    disabled={fundamentosPage.last}
                    onClick={() => setPagina((p) => p + 1)}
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

      {/* Quick Course Metrics */}
      <section aria-label="Métricas rápidas del curso" className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#64748B] uppercase tracking-wider">
              Cápsulas activas
            </span>
            <div className="w-9 h-9 rounded-xl bg-[#EDF2FF] text-[#3B5BDB] flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
          <div>
            <p className="text-3xl font-bold text-[#0F172A] tabular-nums">
              {activeCapsules.length}
            </p>
            <p className="text-xs text-[#64748B] mt-1">
              {draftCount} en borrador · {capsules.length} totales
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#64748B] uppercase tracking-wider">
              Tasa de acierto promedio
            </span>
            <div className="w-9 h-9 rounded-xl bg-[#ECFDF5] text-[#10B981] flex items-center justify-center">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div>
            <p className="text-3xl font-bold text-[#10B981] tabular-nums">78%</p>
            <p className="text-xs text-[#64748B] mt-1">
              +6% respecto a la semana pasada
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#64748B] uppercase tracking-wider">
              Cápsula con más errores
            </span>
            <div className="w-9 h-9 rounded-xl bg-[#FEF2F2] text-[#EF4444] flex items-center justify-center">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
          <div>
            <p className="text-sm font-bold text-[#0F172A] leading-snug line-clamp-2">
              {topErrorCapsule?.title ?? 'Sin datos'}
            </p>
            <p className="text-xs text-[#EF4444] font-semibold mt-1.5">
              {topErrorCapsule?.errorRate ?? 42}% de intentos fallidos en 1.er diagnóstico
            </p>
          </div>
        </div>
      </section>

      {/* Recent Capsules Quick Access */}
      <section className="bg-white rounded-2xl border border-[#E2E8F0] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-[#0F172A]">Últimas cápsulas de depuración</h2>
            <p className="text-xs sm:text-sm text-[#64748B]">
              Edita rápidamente o revisa su estado de publicación.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('teacher-catalog')}
            className="inline-flex items-center gap-1 text-sm font-semibold text-[#3B5BDB] hover:text-[#364FC7]"
          >
            <span>Ver todas</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {capsules.length === 0 ? (
          <p className="text-xs sm:text-sm text-[#64748B] bg-[#F8FAFC] border border-dashed border-[#CBD5E1] rounded-xl p-4 text-center">
            Aún no tienes cápsulas creadas. Haz clic en «Nueva cápsula práctica» para empezar.
          </p>
        ) : (
          <div className="divide-y divide-[#F1F5F9]">
            {capsules.slice(0, 4).map((cap) => {
              const isPublished = cap.publishStatus === 'Publicada';
              return (
                <div
                  key={cap.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                          isPublished
                            ? 'bg-[#ECFDF5] text-[#10B981]'
                            : 'bg-[#F1F5F9] text-[#64748B]'
                        }`}
                      >
                        {cap.publishStatus}
                      </span>
                      <span className="text-xs text-[#64748B]">{cap.topic}</span>
                      <span className="text-xs text-[#94A3B8]">·</span>
                      <span className="text-xs text-[#64748B]">{cap.level}</span>
                    </div>
                    <p className="text-sm font-semibold text-[#0F172A] truncate">{cap.title}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onEditCapsule(cap.id)}
                    className="self-start sm:self-center px-3.5 py-1.5 rounded-lg border border-[#E2E8F0] hover:bg-[#F8FAFC] text-xs font-semibold text-[#334155] shrink-0"
                  >
                    Editar
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Modal Crear / Editar Fundamento */}
      {modalFormAbierto && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => !guardandoForm && setModalFormAbierto(false)}
        >
          <form
            onSubmit={manejarGuardarFundamento}
            onClick={(e) => e.stopPropagation()}
            noValidate
            className="bg-white rounded-2xl border border-[#E2E8F0] max-w-xl w-full max-h-[90vh] flex flex-col shadow-xl overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-center justify-between bg-[#F8FAFC]">
              <h3 className="text-lg font-bold text-[#0F172A]">
                {editandoId !== null ? 'Editar Fundamento' : 'Crear Nuevo Fundamento'}
              </h3>
              <button
                type="button"
                onClick={() => setModalFormAbierto(false)}
                className="p-1.5 rounded-lg text-[#64748B] hover:bg-[#E2E8F0]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4">
              {errorGeneralForm && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs sm:text-sm text-red-800 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <span>{errorGeneralForm}</span>
                </div>
              )}

              <div className="space-y-1">
                <label htmlFor="fund-titulo" className="block text-xs font-semibold text-[#334155]">
                  Título del fundamento *
                </label>
                <input
                  id="fund-titulo"
                  type="text"
                  value={formTitulo}
                  onChange={(e) => setFormTitulo(e.target.value)}
                  placeholder="Ej. Ciclos repetitivos (for y while)"
                  className={`w-full px-3.5 py-2 rounded-xl border text-sm ${
                    erroresCampo.titulo
                      ? 'border-red-400 bg-red-50/40'
                      : 'border-[#CBD5E1] bg-[#F8FAFC]'
                  }`}
                />
                {erroresCampo.titulo && (
                  <p className="text-xs font-medium text-red-600">{erroresCampo.titulo}</p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label htmlFor="fund-cat" className="block text-xs font-semibold text-[#334155]">
                    Categoría *
                  </label>
                  <select
                    id="fund-cat"
                    value={formCategoria}
                    onChange={(e) => setFormCategoria(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] text-sm"
                  >
                    {CATEGORIAS_FUNDAMENTO.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                  {erroresCampo.categoria && (
                    <p className="text-xs font-medium text-red-600">{erroresCampo.categoria}</p>
                  )}
                </div>

                <div className="space-y-1">
                  <span className="block text-xs font-semibold text-[#334155]">
                    Visibilidad inicial
                  </span>
                  <button
                    type="button"
                    onClick={() => setFormPublicado((prev) => !prev)}
                    className={`w-full px-3 py-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 ${
                      formPublicado
                        ? 'border-[#10B981] bg-[#ECFDF5] text-[#065F46]'
                        : 'border-amber-300 bg-amber-50 text-amber-800'
                    }`}
                  >
                    {formPublicado ? (
                      <>
                        <Eye className="w-4 h-4" />
                        <span>Publicado (visible)</span>
                      </>
                    ) : (
                      <>
                        <EyeOff className="w-4 h-4" />
                        <span>Borrador (oculto)</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <label htmlFor="fund-desc" className="block text-xs font-semibold text-[#334155]">
                  Resumen breve (opcional)
                </label>
                <input
                  id="fund-desc"
                  type="text"
                  value={formDescripcion}
                  onChange={(e) => setFormDescripcion(e.target.value)}
                  placeholder="Breve descripción que verá el estudiante en la tarjeta..."
                  className={`w-full px-3.5 py-2 rounded-xl border text-sm ${
                    erroresCampo.descripcion
                      ? 'border-red-400 bg-red-50/40'
                      : 'border-[#CBD5E1] bg-[#F8FAFC]'
                  }`}
                />
                {erroresCampo.descripcion && (
                  <p className="text-xs font-medium text-red-600">{erroresCampo.descripcion}</p>
                )}
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="fund-analogia"
                  className="flex items-center gap-1.5 text-xs font-semibold text-[#334155]"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#7048E8]" />
                  <span>Analogía de la vida cotidiana (MichiCode · opcional)</span>
                </label>
                <textarea
                  id="fund-analogia"
                  rows={2}
                  maxLength={600}
                  value={formAnalogia}
                  onChange={(e) => setFormAnalogia(e.target.value)}
                  placeholder="Ej. Un ciclo for es como lavar una pila de platos: repites los mismos pasos hasta que no quede ninguno..."
                  className={`w-full px-3.5 py-2 rounded-xl border text-sm leading-relaxed ${
                    erroresCampo.analogia
                      ? 'border-red-400 bg-red-50/40'
                      : 'border-[#CBD5E1] bg-[#F8FAFC]'
                  }`}
                />
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] text-[#64748B]">
                    Si lo dejas vacío, MichiCode usará una analogía automática según la categoría.
                  </span>
                  <span className="text-[11px] text-[#94A3B8] shrink-0">
                    {formAnalogia.length}/600
                  </span>
                </div>
                {erroresCampo.analogia && (
                  <p className="text-xs font-medium text-red-600">{erroresCampo.analogia}</p>
                )}
              </div>

              <div className="space-y-1">
                <label htmlFor="fund-html" className="block text-xs font-semibold text-[#334155]">
                  Contenido teórico (HTML o texto) *
                </label>
                <textarea
                  id="fund-html"
                  rows={6}
                  value={formContenidoHtml}
                  onChange={(e) => setFormContenidoHtml(e.target.value)}
                  className={`w-full px-3.5 py-2.5 rounded-xl border font-mono text-xs leading-relaxed ${
                    erroresCampo.contenidoHtml
                      ? 'border-red-400 bg-red-50/40'
                      : 'border-[#CBD5E1] bg-[#F8FAFC]'
                  }`}
                />
                {erroresCampo.contenidoHtml && (
                  <p className="text-xs font-medium text-red-600">{erroresCampo.contenidoHtml}</p>
                )}
              </div>
            </div>

            <div className="px-6 py-3.5 border-t border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-end gap-3">
              <button
                type="button"
                disabled={guardandoForm}
                onClick={() => setModalFormAbierto(false)}
                className="px-4 py-2 rounded-xl border border-[#CBD5E1] text-xs sm:text-sm font-semibold text-[#475569] hover:bg-white"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={guardandoForm}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-[#3B5BDB] hover:bg-[#364FC7] text-white text-xs sm:text-sm font-semibold disabled:opacity-50"
              >
                {guardandoForm && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{editandoId !== null ? 'Guardar cambios' : 'Crear fundamento'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal de confirmación antes de eliminar */}
      {fundamentoAEliminar && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => !eliminando && setFundamentoAEliminar(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl border border-[#E2E8F0] max-w-md w-full p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-100 text-red-600 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#0F172A]">¿Eliminar fundamento?</h3>
                <p className="text-xs sm:text-sm text-[#475569] mt-1">
                  Estás a punto de eliminar permanentemente{' '}
                  <strong className="text-[#0F172A]">"{fundamentoAEliminar.titulo}"</strong>.
                  Esta acción no se puede deshacer.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={eliminando}
                onClick={() => setFundamentoAEliminar(null)}
                className="px-4 py-2 rounded-xl border border-[#CBD5E1] text-xs sm:text-sm font-semibold text-[#475569] hover:bg-[#F8FAFC]"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={eliminando}
                onClick={confirmarEliminacion}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs sm:text-sm font-semibold disabled:opacity-50"
              >
                {eliminando && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Sí, eliminar</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Visibilidad por Estudiante (Lista de Exclusión) */}
      {fundamentoAAsignar && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setFundamentoAAsignar(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl border border-[#E2E8F0] max-w-md w-full p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-[#0F172A]">
                  Visibilidad por estudiante
                </h3>
                <p className="text-xs text-[#64748B] mt-0.5 line-clamp-1">
                  {fundamentoAAsignar.titulo}
                </p>
                <p className="text-[11px] text-[#64748B] mt-1">
                  Visible para todos por defecto. Desmarca a quienes no deban verlo.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setFundamentoAAsignar(null)}
                className="p-1 rounded-lg text-[#64748B] hover:bg-[#F1F5F9]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {cargandoEstudiantes ? (
              <div className="py-6 flex items-center justify-center gap-2 text-sm text-[#64748B]">
                <Loader2 className="w-5 h-5 animate-spin text-[#3B5BDB]" />
                <span>Cargando estudiantes...</span>
              </div>
            ) : estudiantes.length === 0 ? (
              <p className="text-xs sm:text-sm text-[#64748B] bg-[#F8FAFC] border border-dashed border-[#CBD5E1] rounded-xl p-4 text-center">
                No hay estudiantes registrados todavía.
              </p>
            ) : (
              <ul className="max-h-64 overflow-y-auto divide-y divide-[#F1F5F9] border border-[#E2E8F0] rounded-xl">
                {estudiantes.map((est) => {
                  const key = String(fundamentoAAsignar.id);
                  const estaExcluido = (exclusiones[key] ?? []).includes(est.correo);
                  return (
                    <li key={est.id}>
                      <label className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-[#F8FAFC] cursor-pointer">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#0F172A] truncate">
                            {est.nombreCompleto}
                          </p>
                          <p className="text-xs text-[#64748B] truncate">
                            {est.correo}
                          </p>
                        </div>
                        <input
                          type="checkbox"
                          checked={!estaExcluido}
                          onChange={() =>
                            toggleVisibilidadEstudiante(
                              fundamentoAAsignar.id,
                              est.correo
                            )
                          }
                          className="w-4 h-4 rounded border-[#CBD5E1] text-[#3B5BDB] focus:ring-[#3B5BDB]"
                        />
                      </label>
                    </li>
                  );
                })}
              </ul>
            )}

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => {
                  setFundamentoAAsignar(null);
                  mostrarNotificacion('exito', 'Visibilidad por estudiante actualizada.');
                }}
                className="px-4 py-2 rounded-xl bg-[#3B5BDB] hover:bg-[#364FC7] text-white text-xs sm:text-sm font-semibold"
              >
                Listo
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};