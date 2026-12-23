import { ApiError } from './fundamentoService';

export type BackendRol = 'ESTUDIANTE' | 'DOCENTE';

export interface UsuarioResponse {
  id: number;
  nombreCompleto: string;
  correo: string;
  rol: BackendRol;
  fechaRegistro: string;
  token?: string;
}

export interface RegistroRequest {
  nombreCompleto: string;
  correo: string;
  password: string;
  rol: BackendRol;
}

export interface LoginRequest {
  correo: string;
  password: string;
}

const AUTH_API_URL = 'http://localhost:8081/api/auth';
const TOKEN_KEY = 'codebridge_token';

function saveToken(data: UsuarioResponse) {
  if (data.token) {
    localStorage.setItem(TOKEN_KEY, data.token);
  }
}

async function handleAuthResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    let errorData: ApiError = {
      status: response.status,
      title: 'Error de autenticación',
      detail: 'Verifica tus datos e intenta nuevamente.',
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
      // Conserva el error por defecto
    }
    throw errorData;
  }
  return response.json();
}

export const authService = {
  async register(data: RegistroRequest): Promise<UsuarioResponse> {
    const res = await fetch(`${AUTH_API_URL}/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const result = await handleAuthResponse<UsuarioResponse>(res);
    saveToken(result);
    return result;
  },

  async login(data: LoginRequest): Promise<UsuarioResponse> {
    const res = await fetch(`${AUTH_API_URL}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const result = await handleAuthResponse<UsuarioResponse>(res);
    saveToken(result);
    return result;
  },

  logout() {
    localStorage.removeItem(TOKEN_KEY);
  },
};