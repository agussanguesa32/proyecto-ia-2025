/**
 * API client for the Travel Planner backend
 */

import type { ItineraryRequest, ItineraryResponse, JobStartResponse, JobProgressResponse } from './types';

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
