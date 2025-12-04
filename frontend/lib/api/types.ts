/**
 * Type definitions for the Travel Planner API
 */

export type BudgetLevel = "economico" | "intermedio" | "costoso";

export interface ItineraryRequest {
  origen: string;
  destino: string;
  fecha_ida: string;
  fecha_vuelta: string;
  num_personas: number;
  budget_level: BudgetLevel;
  currency: 'USD' | 'ARS';
  preferencias?: string;
}

export interface VueloInfo {
  aerolinea: string;
  numero_vuelo: string;
  hora_salida: string;
  hora_llegada: string;
  duracion: string;
  escalas: number;
  precio: number;
  clase: string;
  url_reserva?: string;
}

export interface VuelosData {
  ida: VueloInfo;
  vuelta: VueloInfo;
  precio_total: number;
}

export interface AlojamientoInfo {
  nombre: string;
  tipo: string;
  estrellas?: number;
  ubicacion: string;
  precio_por_noche: number;
  noches: number;
  precio_total: number;
  descripcion: string;
  servicios: string[];
  url_reserva?: string;
  url_maps?: string;
}

export interface ActividadInfo {
  hora: string;
  actividad: string;
  descripcion: string;
  precio_estimado: number;
  duracion: string;
  url_info?: string;
  url_maps?: string;
  url_reserva?: string;
}

export interface ComidaInfo {
  tipo: string;
  restaurante: string;
  precio_estimado: number;
  descripcion: string;
  url_maps?: string;
  url_reserva?: string;
}

export interface DiaItinerario {
  dia: number;
  fecha: string;
  titulo: string;
  actividades: ActividadInfo[];
  comidas_recomendadas: ComidaInfo[];
  presupuesto_dia: number;
}

export interface Resumen {
  destino: string;
  duracion_dias: number;
  presupuesto_total_estimado: number;
}

export interface Recomendaciones {
  que_llevar: string[];
  clima: string;
  moneda_local: string;
  idioma: string;
  consejos_importantes: string[];
  apps_utiles: string[];
}

export interface PresupuestoDetallado {
  vuelos_total: number;
  alojamiento_estimado: number;
  actividades_total: number;
  comidas_total: number;
  transporte_local: number;
  total_por_persona: number;
  total_general: number;
}

export interface ItinerarioData {
  resumen: Resumen;
  alojamiento: AlojamientoInfo;
  itinerario_diario: DiaItinerario[];
  recomendaciones: Recomendaciones;
  presupuesto_detallado: PresupuestoDetallado;
}

export interface ItineraryResponse {
  success: boolean;
  message: string;
  data?: {
    origen: string;
    destino: string;
    fecha_ida: string;
    fecha_vuelta: string;
    num_personas: number;
    budget_level: BudgetLevel;
    currency: 'USD' | 'ARS';
  };
  vuelos?: VuelosData;
  itinerario?: ItinerarioData;
}

export interface JobStartResponse {
  job_id: string;
}

export interface JobProgressResponse {
  status: 'pending' | 'running' | 'completed' | 'failed';
  progress: number; // 0-100
  step: string;
  error?: string | null;
}

// ==================== Saved Itineraries Types ====================

export interface SaveItineraryRequest {
  itinerary_data: ItineraryResponse;
  title?: string;
}

export interface ItineraryPreview {
  destino?: string;
  fecha_ida?: string;
  fecha_vuelta?: string;
  num_personas?: number;
  budget_level?: string;
  presupuesto_total?: number;
}

export interface SavedItineraryMetadata {
  id: string;
  title: string;
  saved_at: string;
  preview: ItineraryPreview;
}

export interface SavedItineraryFull {
  id: string;
  title: string;
  saved_at: string;
  data: ItineraryResponse;
}

export interface SaveItineraryResponse {
  success: boolean;
  message: string;
  itinerary: SavedItineraryMetadata;
}

export interface ListItinerariesResponse {
  success: boolean;
  count: number;
  itineraries: SavedItineraryMetadata[];
}

export interface DeleteItineraryResponse {
  success: boolean;
  message: string;
}

export interface UpdateTitleRequest {
  title: string;
}
