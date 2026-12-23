export interface FundamentoDTO {
  id: number;
  titulo: string;
  descripcion: string;
  contenidoHtml: string;
  categoria: string;
  publicado: boolean;
  analogia?: string;
  fechaCreacion: string;
  fechaActualizacion?: string;
  creadoPor?: string;
  modificadoPor?: string;
  version?: number;
}

export interface FundamentoRequest {
  titulo: string;
  descripcion: string;
  contenidoHtml: string;
  categoria: string;
  publicado?: boolean;
  analogia?: string;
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

function getAuthHeaders(includeJson = false): HeadersInit {
  const token =
    localStorage.getItem('codebridge_token') ||
    localStorage.getItem('token') ||
    localStorage.getItem('jwt');

  const headers: Record<string, string> = {};
  if (includeJson) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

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

    const res = await fetch(`${API_BASE_URL}?${query.toString()}`, {
      headers: getAuthHeaders(false),
    });
    return handleResponse<PageResponse<FundamentoDTO>>(res);
  },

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

    const res = await fetch(`${API_BASE_URL}/todos?${query.toString()}`, {
      headers: getAuthHeaders(false),
    });
    return handleResponse<PageResponse<FundamentoDTO>>(res);
  },

  async obtenerPorId(id: number): Promise<FundamentoDTO> {
    const res = await fetch(`${API_BASE_URL}/${id}`, {
      headers: getAuthHeaders(false),
    });
    return handleResponse<FundamentoDTO>(res);
  },

  async crear(data: FundamentoRequest): Promise<FundamentoDTO> {
    const res = await fetch(API_BASE_URL, {
      method: 'POST',
      headers: getAuthHeaders(true),
      body: JSON.stringify(data),
    });
    return handleResponse<FundamentoDTO>(res);
  },

  async actualizar(id: number, data: FundamentoRequest): Promise<FundamentoDTO> {
    const res = await fetch(`${API_BASE_URL}/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(true),
      body: JSON.stringify(data),
    });
    return handleResponse<FundamentoDTO>(res);
  },

  async cambiarEstado(id: number): Promise<FundamentoDTO> {
    const res = await fetch(`${API_BASE_URL}/${id}/estado`, {
      method: 'PATCH',
      headers: getAuthHeaders(false),
    });
    return handleResponse<FundamentoDTO>(res);
  },

  async eliminar(id: number): Promise<void> {
    const res = await fetch(`${API_BASE_URL}/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(false),
    });
    return handleResponse<void>(res);
  },

  async restaurar(id: number): Promise<FundamentoDTO> {
    const res = await fetch(`${API_BASE_URL}/${id}/restaurar`, {
      method: 'PATCH',
      headers: getAuthHeaders(false),
    });
    return handleResponse<FundamentoDTO>(res);
  },
};