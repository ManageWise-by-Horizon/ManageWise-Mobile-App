// Configuración de la API
import { Platform } from 'react-native';
import Constants from 'expo-constants';
import { logger } from '../utils/logger';

// Resolve API base URL for different environments (Android emulator vs iOS/web/physical device)
const defaultHost = (() => {
  // If an explicit env var is set (for advanced setups), prefer it
  const envUrl = (Constants?.manifest?.extra as any)?.API_BASE_URL || process.env.REACT_NATIVE_API_BASE_URL || process.env.API_BASE_URL;
  if (envUrl) return envUrl;

  // Android emulator (default Android emulator provided by AVD) should use 10.0.2.2 to reach host machine
  if (Platform.OS === 'android') return 'http://10.0.2.2:3001';

  // iOS simulator and web can use localhost
  return 'http://localhost:3001';
})();

export const API_BASE_URL = defaultHost;

// Helper para crear URLs de API
export function createApiUrl(endpoint: string): string {
  if (!API_BASE_URL) {
    throw new Error('API_BASE_URL no está configurada');
  }
  return `${API_BASE_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;
}

// Helper para manejar errores de API
export async function apiRequest(url: string, options?: RequestInit): Promise<Response> {
  const method = options?.method || 'GET';
  
  try {
    logger.apiRequest(method, url, options?.body);
    
    const response = await fetch(url, options);
    
    logger.apiResponse(method, url, response.status);
    
    // Si no es exitosa, lanzar error con mensaje descriptivo
    if (!response.ok) {
      const contentType = response.headers.get('content-type');
      let errorMessage = `HTTP ${response.status}: ${response.statusText}`;
      
      // Intentar obtener mensaje de error del servidor
      try {
        if (contentType?.includes('application/json')) {
          const errorData = await response.json();
          errorMessage = errorData.message || errorMessage;
        } else {
          const errorText = await response.text();
          errorMessage = errorText || errorMessage;
        }
      } catch {
        // Si falla al parsear el error, usar mensaje por defecto
      }
      
      throw new Error(errorMessage);
    }
    
    return response;
  } catch (error) {
    logger.apiError(method, url, error as Error);
    throw error;
  }
}

// Helper para hacer requests JSON con validación automática
export async function apiRequestJson<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await apiRequest(url, options);
  
  // Validar que la respuesta sea JSON
  const contentType = response.headers.get('content-type');
  if (!contentType?.includes('application/json')) {
    throw new Error(`Expected JSON response but got ${contentType || 'unknown content-type'}`);
  }
  
  return response.json();
}
