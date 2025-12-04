/**
 * API client for the Travel Planner backend
 */

import type {
  ItineraryRequest,
  ItineraryResponse,
  JobStartResponse,
  JobProgressResponse,
  SaveItineraryRequest,
  SaveItineraryResponse,
  ListItinerariesResponse,
  SavedItineraryFull,
  DeleteItineraryResponse,
  UpdateTitleRequest
} from './types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export class ApiError extends Error {
  constructor(
    message: string,
    public statusCode?: number,
    public details?: any
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export async function generateItinerary(
  request: ItineraryRequest
): Promise<ItineraryResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/generate-itinerary`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new ApiError(
        data.detail || data.message || 'Error al generar el itinerario',
        response.status,
        data
      );
    }

    return data;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    if (error instanceof TypeError && error.message.includes('fetch')) {
      throw new ApiError(
        'No se pudo conectar con el servidor. Asegúrate de que el backend esté ejecutándose.',
        0
      );
    }

    throw new ApiError(
      error instanceof Error ? error.message : 'Error desconocido'
    );
  }
}

export async function healthCheck(): Promise<{ status: string }> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/health`);
    return await response.json();
  } catch {
    throw new ApiError('No se pudo conectar con el servidor');
  }
}

export async function startItineraryJob(request: ItineraryRequest): Promise<JobStartResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/generate-itinerary-async`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
    });
    const data = await response.json();
    if (!response.ok) {
      throw new ApiError(data.detail || 'No se pudo iniciar el job', response.status, data);
    }
    return data as JobStartResponse;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(error instanceof Error ? error.message : 'Error desconocido al iniciar job');
  }
}

export async function getJobProgress(jobId: string): Promise<JobProgressResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/progress/${jobId}`);
    const data = await response.json();
    if (!response.ok) {
      throw new ApiError(data.detail || 'No se pudo obtener el progreso', response.status, data);
    }
    return data as JobProgressResponse;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(error instanceof Error ? error.message : 'Error desconocido al consultar progreso');
  }
}

export async function getJobResult(jobId: string): Promise<ItineraryResponse | JobProgressResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/result/${jobId}`);
    const data = await response.json();
    if (!response.ok) {
      throw new ApiError(data.detail || 'No se pudo obtener el resultado', response.status, data);
    }
    return data;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(error instanceof Error ? error.message : 'Error desconocido al consultar resultado');
  }
}

// ==================== Saved Itineraries Functions ====================

export async function saveItinerary(
  itineraryData: ItineraryResponse,
  title?: string
): Promise<SaveItineraryResponse> {
  try {
    const request: SaveItineraryRequest = {
      itinerary_data: itineraryData,
      title
    };

    const response = await fetch(`${API_BASE_URL}/api/itineraries/save`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new ApiError(
        data.detail || data.message || 'Error al guardar el itinerario',
        response.status,
        data
      );
    }

    return data;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(
      error instanceof Error ? error.message : 'Error desconocido al guardar itinerario'
    );
  }
}

export async function listItineraries(limit?: number): Promise<ListItinerariesResponse> {
  try {
    const url = limit
      ? `${API_BASE_URL}/api/itineraries?limit=${limit}`
      : `${API_BASE_URL}/api/itineraries`;

    const response = await fetch(url);
    const data = await response.json();

    if (!response.ok) {
      throw new ApiError(
        data.detail || 'Error al obtener itinerarios',
        response.status,
        data
      );
    }

    return data;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(
      error instanceof Error ? error.message : 'Error desconocido al obtener itinerarios'
    );
  }
}

export async function getItineraryById(id: string): Promise<SavedItineraryFull> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/itineraries/${id}`);
    const data = await response.json();

    if (!response.ok) {
      throw new ApiError(
        data.detail || 'Itinerario no encontrado',
        response.status,
        data
      );
    }

    return data;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(
      error instanceof Error ? error.message : 'Error desconocido al obtener itinerario'
    );
  }
}

export async function deleteItinerary(id: string): Promise<DeleteItineraryResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/itineraries/${id}`, {
      method: 'DELETE',
    });

    const data = await response.json();

    if (!response.ok) {
      throw new ApiError(
        data.detail || 'Error al eliminar itinerario',
        response.status,
        data
      );
    }

    return data;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(
      error instanceof Error ? error.message : 'Error desconocido al eliminar itinerario'
    );
  }
}

export async function updateItineraryTitle(
  id: string,
  title: string
): Promise<{ success: boolean; message: string }> {
  try {
    const request: UpdateTitleRequest = { title };

    const response = await fetch(`${API_BASE_URL}/api/itineraries/${id}/title`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new ApiError(
        data.detail || 'Error al actualizar título',
        response.status,
        data
      );
    }

    return data;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(
      error instanceof Error ? error.message : 'Error desconocido al actualizar título'
    );
  }
}
