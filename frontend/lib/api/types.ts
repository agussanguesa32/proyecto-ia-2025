/**
 * Type definitions for the Travel Planner API
 */

export interface ItineraryRequest {
  origen: string;
  destino: string;
  fecha_ida: string;
  fecha_vuelta: string;
  num_personas: number;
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
}

export interface VuelosData {
  ida: VueloInfo;
  vuelta: VueloInfo;
  precio_total: number;
}

export interface ActividadInfo {
  hora: string;
  actividad: string;
  descripcion: string;
  precio_estimado: number;
  duracion: string;
}

export interface ComidaInfo {
  tipo: string;
  restaurante: string;
  precio_estimado: number;
  descripcion: string;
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
  };
  vuelos?: VuelosData;
  itinerario?: ItinerarioData;
}
