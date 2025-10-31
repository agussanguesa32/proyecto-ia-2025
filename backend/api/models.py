"""
API request and response models.
"""
from pydantic import BaseModel, Field
from typing import List, Optional, Literal
from datetime import date


class ItineraryRequest(BaseModel):
    """Request model for itinerary generation."""
    origen: str = Field(..., description="Origin city", example="Buenos Aires, Argentina")
    destino: str = Field(..., description="Destination city", example="Miami, USA")
    fecha_ida: str = Field(..., description="Departure date (YYYY-MM-DD)", example="2025-12-01")
    fecha_vuelta: str = Field(..., description="Return date (YYYY-MM-DD)", example="2025-12-10")
    num_personas: int = Field(..., ge=1, description="Number of travelers", example=2)
    budget_level: Literal["economico", "intermedio", "costoso"] = Field(
        default="intermedio",
        description="Budget level for the trip"
    )
    currency: Literal["USD", "ARS"] = Field(default="USD", description="Currency for prices")


class VueloInfo(BaseModel):
    """Flight information model."""
    aerolinea: str
    numero_vuelo: str
    hora_salida: str
    hora_llegada: str
    duracion: str
    escalas: int
    precio: float
    clase: str
    url_reserva: Optional[str] = None


class VuelosData(BaseModel):
    """Flights data model."""
    ida: VueloInfo
    vuelta: VueloInfo
    precio_total: float


class AlojamientoInfo(BaseModel):
    """Accommodation information model."""
    nombre: str
    tipo: str
    estrellas: Optional[int] = None
    ubicacion: str
    precio_por_noche: float
    noches: int
    precio_total: float
    descripcion: str
    servicios: List[str]
    url_reserva: Optional[str] = None
    url_maps: Optional[str] = None


class ActividadInfo(BaseModel):
    """Activity information model."""
    hora: str
    actividad: str
    descripcion: str
    precio_estimado: float
    duracion: str
    url_info: Optional[str] = None
    url_maps: Optional[str] = None
    url_reserva: Optional[str] = None


class ComidaInfo(BaseModel):
    """Restaurant recommendation model."""
    tipo: str
    restaurante: str
    precio_estimado: float
    descripcion: str
    url_maps: Optional[str] = None
    url_reserva: Optional[str] = None


class DiaItinerario(BaseModel):
    """Daily itinerary model."""
    dia: int
    fecha: str
    titulo: str
    actividades: List[ActividadInfo]
    comidas_recomendadas: List[ComidaInfo]
    presupuesto_dia: float


class Resumen(BaseModel):
    """Trip summary model."""
    destino: str
    duracion_dias: int
    presupuesto_total_estimado: float


class Recomendaciones(BaseModel):
    """Recommendations model."""
    que_llevar: List[str]
    clima: str
    moneda_local: str
    idioma: str
    consejos_importantes: List[str]
    apps_utiles: List[str]


class PresupuestoDetallado(BaseModel):
    """Detailed budget model."""
    vuelos_total: float
    alojamiento_estimado: float
    actividades_total: float
    comidas_total: float
    transporte_local: float
    total_por_persona: float
    total_general: float


class ItinerarioData(BaseModel):
    """Complete itinerary data model."""
    resumen: Resumen
    alojamiento: AlojamientoInfo
    itinerario_diario: List[DiaItinerario]
    recomendaciones: Recomendaciones
    presupuesto_detallado: PresupuestoDetallado


class ItineraryResponse(BaseModel):
    """Response model for itinerary generation."""
    success: bool
    message: str
    data: Optional[dict] = None
    vuelos: Optional[VuelosData] = None
    itinerario: Optional[ItinerarioData] = None


class ErrorResponse(BaseModel):
    """Error response model."""
    success: bool = False
    message: str
    error: Optional[str] = None
