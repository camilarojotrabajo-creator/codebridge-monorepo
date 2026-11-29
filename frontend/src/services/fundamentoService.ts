export interface FundamentoDTO {
  id: number;
  titulo: string;
  descripcion: string;
  contenidoHtml: string;
  categoria: string;
  publicado: boolean;
  fechaCreacion: string;
}

export interface FundamentoRequest {
  titulo: string;
  descripcion: string;
  contenidoHtml: string;
  categoria: string;
  publicado?: boolean;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
  first: boolean;
  last: boolean;
}

export interface ApiError {
  status: number;
  title: string;
  detail: string;
  errors?: Record<string, string>;
}

const API_BASE_URL = 'http://localhost:8081/api/fundamentos';

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    let errorData: ApiError = {
      status: response.status,
      title: 'Error en la solicitud',
      detail: 'Ocurrió un problema al comunicarse con el servidor.',
    };
    try {
      const problem = await response.json();
      errorData = {
        status: problem.status ?? response.status,
        title: problem.title ?? errorData.title,
        detail: problem.detail ?? errorData.detail,
        errors: problem.errors,
      };
    } catch {
      // Si la respuesta no trae cuerpo JSON, se conserva el mensaje por defecto
    }
    throw errorData;
  }

  if (response.status === 204) {
    return undefined as T;
  }
  return response.json();
}

export const fundamentoService = {
  // Lista fundamentos publicados con filtros y paginación (vista estudiante)
  async listarPublicados(params: {
    categoria?: string;
    busqueda?: string;
    page?: number;
    size?: number;
  } = {}): Promise<PageResponse<FundamentoDTO>> {
    const query = new URLSearchParams();
    if (params.categoria) query.append('categoria', params.categoria);
    if (params.busqueda) query.append('busqueda', params.busqueda);
    query.append('page', String(params.page ?? 0));
    query.append('size', String(params.size ?? 9));

    const res = await fetch(`${API_BASE_URL}?${query.toString()}`);
    return handleResponse<PageResponse<FundamentoDTO>>(res);
  },

  // Lista todos los fundamentos incluyendo borradores (panel docente)
  async listarTodos(params: {
    categoria?: string;
    busqueda?: string;
    page?: number;
    size?: number;
  } = {}): Promise<PageResponse<FundamentoDTO>> {
    const query = new URLSearchParams();
    if (params.categoria) query.append('categoria', params.categoria);
    if (params.busqueda) query.append('busqueda', params.busqueda);
    query.append('page', String(params.page ?? 0));
    query.append('size', String(params.size ?? 10));

    const res = await fetch(`${API_BASE_URL}/todos?${query.toString()}`);
    return handleResponse<PageResponse<FundamentoDTO>>(res);
  },

  // Obtiene un fundamento por ID
  async obtenerPorId(id: number): Promise<FundamentoDTO> {
    const res = await fetch(`${API_BASE_URL}/${id}`);
    return handleResponse<FundamentoDTO>(res);
  },

  // Crea un nuevo fundamento
  async crear(data: FundamentoRequest): Promise<FundamentoDTO> {
    const res = await fetch(API_BASE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return handleResponse<FundamentoDTO>(res);
  },

  // Actualiza un fundamento existente
  async actualizar(id: number, data: FundamentoRequest): Promise<FundamentoDTO> {
    const res = await fetch(`${API_BASE_URL}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return handleResponse<FundamentoDTO>(res);
  },

  // Publica o desactiva un fundamento
  async cambiarEstado(id: number): Promise<FundamentoDTO> {
    const res = await fetch(`${API_BASE_URL}/${id}/estado`, {
      method: 'PATCH',
    });
    return handleResponse<FundamentoDTO>(res);
  },

  // Elimina un fundamento
  async eliminar(id: number): Promise<void> {
    const res = await fetch(`${API_BASE_URL}/${id}`, {
      method: 'DELETE',
    });
    return handleResponse<void>(res);
  },
};